'use client';

import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';

import { useCreateOrder } from '@/entities/billing-order';
import type { BillingCabinet } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import {
  useCreateLegalEntity,
  useLegalEntitiesList,
  type CreateLegalEntityPayload,
} from '@/entities/legal-entity';
import type { CabinetConfig } from '@/entities/tariff';
import { BillingApiError } from '@/shared/api/billing';
import { Button } from '@/shared/ui/button';
import { ButtonList } from '@/shared/ui/button-list';
import Modal from '@/shared/ui/modal/Modal';
import { routes } from '@/routes/routes';

import {
  INVOICE_ADDRESS_FIELD_ROW_COUNT,
  INVOICE_FIELD_INPUT_CLASS,
  INVOICE_FOOTER_CLASS,
  INVOICE_FORM_STACK_CLASS,
  INVOICE_INN_SUGGESTIONS_LIST_CLASS,
  INVOICE_MODAL_BODY_CLASS,
  INVOICE_MODAL_WIDTH_PX,
  INVOICE_SAME_ADDRESS_LABEL_CLASS,
  INVOICE_SAVED_ORGANIZATIONS_HEADING_CLASS,
  INVOICE_SAVED_ORGANIZATIONS_LIST_CLASS,
  INVOICE_SAVED_ORGANIZATIONS_SECTION_CLASS,
} from '../model/invoiceModalUi';
import { useInvoiceForm } from '../model/useInvoiceForm';
import { InvoiceFormField } from './InvoiceFormField';
import { LegalEntitySuggestionRow } from './LegalEntitySuggestionRow';
import { SavedLegalEntityRow } from './SavedLegalEntityRow';

interface Props {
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
}: Props) => {
  const router = useRouter();
  const createLegalEntityMutation = useCreateLegalEntity();
  const createOrderMutation = useCreateOrder();
  const savedQuery = useLegalEntitiesList(isOpen);

  const {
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
  } = useInvoiceForm(isOpen);

  const busy = createLegalEntityMutation.isPending || createOrderMutation.isPending;

  const attemptClose = () => {
    if (busy) return;

    onClose();
  };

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
      const message = err instanceof BillingApiError ? err.message : 'Не удалось оформить счёт';

      setSubmitError(message);
    }
  };

  const handleSubmitClick = () => {
    void handleSubmit();
  };

  const savedRows = savedQuery.data ?? [];

  const disabledFieldClass = clsx(INVOICE_FIELD_INPUT_CLASS, {
    'cursor-not-allowed bg-gray-100 text-gray-500': sameAsPostal,
  });

  if (typeof window === 'undefined') return null;

  return createPortal(
    <Modal
      isOpen={isOpen}
      onClose={attemptClose}
      title="Оплата по счёту"
      size="lg"
      customWidth={INVOICE_MODAL_WIDTH_PX}
      xVisible
      closeOnOverlayClick={!busy}
    >
      <div className={INVOICE_MODAL_BODY_CLASS}>
        <section className={INVOICE_SAVED_ORGANIZATIONS_SECTION_CLASS}>
          <p className={INVOICE_SAVED_ORGANIZATIONS_HEADING_CLASS}>Сохранённые организации</p>
          {savedQuery.isPending ? (
            <p className="text-sm text-gray-500">Загрузка…</p>
          ) : savedRows.length === 0 ? (
            <p className="text-sm text-gray-500">Пока нет сохранённых</p>
          ) : (
            <ul className={INVOICE_SAVED_ORGANIZATIONS_LIST_CLASS}>
              {savedRows.map((row) => (
                <SavedLegalEntityRow key={row.id} row={row} onPick={handlePickSaved} />
              ))}
            </ul>
          )}
        </section>

        <div className={INVOICE_FORM_STACK_CLASS}>
          <InvoiceFormField label="ИНН">
            <input
              value={inn}
              onChange={handleInnChange}
              className={INVOICE_FIELD_INPUT_CLASS}
              inputMode="numeric"
              autoComplete="off"
              placeholder="000000000000"
            />
          </InvoiceFormField>

          {suggestions.length > 0 ? (
            <ul className={INVOICE_INN_SUGGESTIONS_LIST_CLASS}>
              {suggestions.map((row) => (
                <LegalEntitySuggestionRow key={row.id} row={row} onPick={handlePickSuggestion} />
              ))}
            </ul>
          ) : null}

          <InvoiceFormField label="Название организации">
            <input
              value={companyName}
              onChange={handleCompanyNameChange}
              className={INVOICE_FIELD_INPUT_CLASS}
              placeholder="ООО «Название» или ИП Фамилия Имя Отчество"
            />
          </InvoiceFormField>

          <InvoiceFormField label="КПП">
            <input
              value={kpp}
              onChange={handleKppChange}
              className={INVOICE_FIELD_INPUT_CLASS}
              inputMode="numeric"
              placeholder="000000000"
            />
          </InvoiceFormField>

          <InvoiceFormField label="Почтовый адрес">
            <textarea
              value={postalAddress}
              onChange={handlePostalAddressChange}
              rows={INVOICE_ADDRESS_FIELD_ROW_COUNT}
              className={INVOICE_FIELD_INPUT_CLASS}
              placeholder="Индекс, город, улица, дом"
            />
          </InvoiceFormField>

          <label className={INVOICE_SAME_ADDRESS_LABEL_CLASS}>
            <input
              type="checkbox"
              checked={sameAsPostal}
              onChange={handleSameAsPostalChange}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            Юр. адрес совпадает с почтовым
          </label>

          <InvoiceFormField label="Юридический адрес">
            <textarea
              value={legalAddress}
              onChange={handleLegalAddressFieldChange}
              disabled={sameAsPostal}
              rows={INVOICE_ADDRESS_FIELD_ROW_COUNT}
              className={disabledFieldClass}
              placeholder="Индекс, город, улица, дом"
            />
          </InvoiceFormField>
        </div>

        <div className={INVOICE_FOOTER_CLASS}>
          {submitError !== null ? <p className="text-sm text-danger-700">{submitError}</p> : null}

          <ButtonList>
            <Button variant="outline" disabled={busy} onClick={attemptClose}>
              Отмена
            </Button>
            <Button
              variant="primary"
              className="font-semibold"
              disabled={!formReady || busy}
              loading={busy}
              onClick={handleSubmitClick}
            >
              Сохранить и продолжить
            </Button>
          </ButtonList>
        </div>
      </div>
    </Modal>,
    document.body,
  );
};
