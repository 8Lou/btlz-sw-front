import { type ChangeEvent, useEffect, useState } from 'react';

import { searchByInn, type LegalEntity } from '@/entities/legal-entity';

const INN_SEARCH_DEBOUNCE_MS = 500;
const INN_TRIGGER_LENGTHS = [10, 12] as const;
const INN_MAX_LENGTH = 12;

const toInnDigits = (value: string) => value.replace(/\D/g, '').slice(0, INN_MAX_LENGTH);

export function useInvoiceForm(isOpen: boolean) {
  const [companyName, setCompanyName] = useState('');
  const [inn, setInn] = useState('');
  const [kpp, setKpp] = useState('');
  const [postalAddress, setPostalAddress] = useState('');
  const [legalAddress, setLegalAddress] = useState('');
  const [sameAsPostal, setSameAsPostal] = useState(false);
  const [suggestions, setSuggestions] = useState<LegalEntity[]>([]);
  const [reuseLegalEntityId, setReuseLegalEntityId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setCompanyName('');
    setInn('');
    setKpp('');
    setPostalAddress('');
    setLegalAddress('');
    setSameAsPostal(false);
    setSuggestions([]);
    setReuseLegalEntityId(null);
    setSubmitError(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const digits = inn;
    const shouldSearch = (INN_TRIGGER_LENGTHS as readonly number[]).includes(digits.length);

    if (!shouldSearch) {
      setSuggestions([]);

      return;
    }

    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const rows = await searchByInn(digits);

          setSuggestions(rows);
        } catch {
          setSuggestions([]);
        }
      })();
    }, INN_SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [inn, isOpen]);

  const clearReuseShortcut = () => {
    setReuseLegalEntityId(null);
  };

  const handlePostalChange = (value: string) => {
    clearReuseShortcut();
    setPostalAddress(value);

    if (sameAsPostal) setLegalAddress(value);
  };

  const handleLegalChange = (value: string) => {
    clearReuseShortcut();
    setLegalAddress(value);
  };

  const handleToggleSameAsPostal = (checked: boolean) => {
    clearReuseShortcut();
    setSameAsPostal(checked);

    if (checked) setLegalAddress(postalAddress);
  };

  const handleInnChange = (event: ChangeEvent<HTMLInputElement>) => {
    clearReuseShortcut();
    setInn(toInnDigits(event.target.value));
  };

  const handleCompanyNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    clearReuseShortcut();
    setCompanyName(event.target.value);
  };

  const handleKppChange = (event: ChangeEvent<HTMLInputElement>) => {
    clearReuseShortcut();
    setKpp(event.target.value);
  };

  const handlePostalAddressChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    handlePostalChange(event.target.value);
  };

  const handleSameAsPostalChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleToggleSameAsPostal(event.target.checked);
  };

  const handleLegalAddressFieldChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    handleLegalChange(event.target.value);
  };

  const handleApplyLegalEntity = (row: LegalEntity) => {
    setCompanyName(row.company_name);
    setInn(toInnDigits(row.inn));
    setKpp(row.kpp ?? '');
    setPostalAddress(row.postal_address);
    setLegalAddress(row.legal_address);
    setSameAsPostal(row.postal_address.trim() === row.legal_address.trim());
  };

  const handlePickSaved = (row: LegalEntity) => {
    handleApplyLegalEntity(row);
    setReuseLegalEntityId(row.id);
  };

  const handlePickSuggestion = (row: LegalEntity) => {
    handleApplyLegalEntity(row);
    setReuseLegalEntityId(null);
    setSuggestions([]);
  };

  const formReady =
    companyName.trim() !== '' &&
    inn.trim() !== '' &&
    postalAddress.trim() !== '' &&
    legalAddress.trim() !== '';

  return {
    companyName,
    inn,
    kpp,
    postalAddress,
    legalAddress,
    sameAsPostal,
    suggestions,
    reuseLegalEntityId,
    submitError,
    setSubmitError,
    formReady,
    handleInnChange,
    handleCompanyNameChange,
    handleKppChange,
    handlePostalAddressChange,
    handleSameAsPostalChange,
    handleLegalAddressFieldChange,
    handlePickSaved,
    handlePickSuggestion,
  };
}
