'use client';

import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useCreateOrder } from '@/entities/billing-order';
import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import {
  searchByInn,
  useCreateLegalEntity,
  useLegalEntitiesList,
  type CreateLegalEntityPayload,
  type LegalEntity,
} from '@/entities/legal-entity';
import type { CabinetConfig } from '@/entities/tariff';
import { BillingApiError } from '@/shared/api/billing';
import Modal from '@/shared/ui/modal/Modal';
import { routes } from '@/routes/routes';

const INN_SEARCH_DEBOUNCE_MS = 500;
const INN_TRIGGER_LENGTHS = [10, 12] as const;

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  draft: CabinetConfig;
  cabinet: BillingCabinet;
  appliedPromo: PromoCode | null;
  workspaceId?: string;
}

export const InvoiceModal = ({
  isOpen,
  onClose,
  draft,
  cabinet,
  appliedPromo,
  workspaceId,
}: InvoiceModalProps) => {
  const router = useRouter();
  const createLegalEntityMutation = useCreateLegalEntity();
  const createOrderMutation = useCreateOrder();
  const savedQuery = useLegalEntitiesList(isOpen);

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

    const digits = inn.replace(/\D/g, '');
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

  const handleApplyLegalEntity = (row: LegalEntity) => {
    setCompanyName(row.company_name);
    setInn(row.inn);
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

  const formReady =
    companyName.trim() !== '' &&
    inn.trim() !== '' &&
    postalAddress.trim() !== '' &&
    legalAddress.trim() !== '';

  const busy = createLegalEntityMutation.isPending || createOrderMutation.isPending;

  const handleSubmit = async () => {
    if (!formReady || busy) return;

    setSubmitError(null);

    try {
      let legalEntityId = reuseLegalEntityId;

      if (!legalEntityId) {
        const payload: CreateLegalEntityPayload = {
          company_name: companyName.trim(),
          inn: inn.trim(),
          ...(kpp.trim() !== '' ? { kpp: kpp.trim() } : {}),
          postal_address: postalAddress.trim(),
          legal_address: legalAddress.trim(),
        };

        const row = await createLegalEntityMutation.mutateAsync(payload);
        legalEntityId = row.id;
      }

      const order = await createOrderMutation.mutateAsync({
        cabinet_id: cabinet.id,
        tariff_key: draft.tariff,
        duration_days: draft.durationDays,
        modules: draft.modules,
        sku_packs: draft.skuPacks,
        extra_users: draft.extraUsers,
        payment_method: 'invoice',
        legal_entity_id: legalEntityId,
        ...(appliedPromo !== null ? { promo_code: appliedPromo.code } : {}),
      });

      onClose();
      router.push(routes.PROFILE_TARIFF_SUCCESS(order.id, workspaceId));
    } catch (err) {
      const message =
        err instanceof BillingApiError ? err.message : 'Не удалось оформить счёт';
      setSubmitError(message);
    }
  };

  const savedRows = savedQuery.data ?? [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Оплата по счёту"
      size="lg"
      customWidth={560}
      xVisible
      closeOnOverlayClick
    >
      <div className="space-y-4 px-1 pb-2 pt-1">
        <section className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Сохранённые организации
          </p>
          {savedQuery.isPending ? (
            <p className="text-sm text-gray-500">Загрузка…</p>
          ) : savedRows.length === 0 ? (
            <p className="text-sm text-gray-500">Пока нет сохранённых</p>
          ) : (
            <ul className="max-h-32 space-y-1 overflow-y-auto rounded-md border border-gray-200 bg-gray-50 p-2">
              {savedRows.map((row) => (
                <li key={row.id}>
                  <button
                    type="button"
                    onClick={() => handlePickSaved(row)}
                    className="w-full rounded px-2 py-1.5 text-left text-sm text-gray-800 hover:bg-white"
                  >
                    <span className="font-medium">{row.company_name}</span>
                    <span className="mt-0.5 block text-xs text-gray-500">ИНН {row.inn}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-gray-700">ИНН</span>
            <input
              value={inn}
              onChange={(e) => {
                clearReuseShortcut();
                setInn(e.target.value);
              }}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              inputMode="numeric"
              autoComplete="off"
            />
          </label>

          {suggestions.length > 0 ? (
            <ul className="max-h-28 overflow-y-auto rounded-md border border-primary-200 bg-primary-50/60">
              {suggestions.map((row) => (
                <li key={row.id}>
                  <button
                    type="button"
                    onClick={() => handlePickSuggestion(row)}
                    className="w-full px-3 py-2 text-left text-sm text-gray-900 hover:bg-white/80"
                  >
                    {row.company_name}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          <label className="block space-y-1">
            <span className="text-xs font-medium text-gray-700">Название организации</span>
            <input
              value={companyName}
              onChange={(e) => {
                clearReuseShortcut();
                setCompanyName(e.target.value);
              }}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-gray-700">КПП</span>
            <input
              value={kpp}
              onChange={(e) => {
                clearReuseShortcut();
                setKpp(e.target.value);
              }}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-gray-700">Почтовый адрес</span>
            <textarea
              value={postalAddress}
              onChange={(e) => handlePostalChange(e.target.value)}
              rows={2}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-800">
            <input
              type="checkbox"
              checked={sameAsPostal}
              onChange={(e) => handleToggleSameAsPostal(e.target.checked)}
              className="border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            Юр. адрес совпадает с почтовым
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-gray-700">Юридический адрес</span>
            <textarea
              value={legalAddress}
              onChange={(e) => handleLegalChange(e.target.value)}
              disabled={sameAsPostal}
              rows={2}
              className={clsx(
                'w-full rounded-md border border-gray-300 px-3 py-2 text-sm',
                { 'cursor-not-allowed bg-gray-100 text-gray-500': sameAsPostal },
              )}
            />
          </label>
        </div>

        {submitError !== null ? (
          <p className="text-sm text-danger-700">{submitError}</p>
        ) : null}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
          >
            Отмена
          </button>
          <button
            type="button"
            disabled={!formReady || busy}
            onClick={() => void handleSubmit()}
            className={clsx(
              'rounded-lg px-4 py-2 text-sm font-semibold text-white',
              'bg-primary-500',
              { 'cursor-not-allowed opacity-60': !formReady || busy },
              { 'hover:bg-primary-600': formReady && !busy },
            )}
          >
            {busy ? 'Отправляем…' : 'Сохранить и продолжить'}
          </button>
        </div>
      </div>
    </Modal>
  );
};
