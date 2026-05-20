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
  INVOICE_INN_SUGGESTIONS_LIST_CLASS,
  INVOICE_MODAL_WIDTH_PX,
  INVOICE_SAVED_ORGANIZATIONS_LIST_CLASS,
} from '../model/invoiceModalUi';
import { useInvoiceForm } from '../model/useInvoiceForm';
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
            <ul className={INVOICE_SAVED_ORGANIZATIONS_LIST_CLASS}>
              {savedRows.map((row) => (
                <SavedLegalEntityRow key={row.id} row={row} onPick={handlePickSaved} />
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-gray-700">ИНН</span>
            <input
              value={inn}
              onChange={handleInnChange}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              inputMode="numeric"
              autoComplete="off"
            />
          </label>

          {suggestions.length > 0 ? (
            <ul className={INVOICE_INN_SUGGESTIONS_LIST_CLASS}>
              {suggestions.map((row) => (
                <LegalEntitySuggestionRow key={row.id} row={row} onPick={handlePickSuggestion} />
              ))}
            </ul>
          ) : null}

          <label className="block space-y-1">
            <span className="text-xs font-medium text-gray-700">Название организации</span>
            <input
              value={companyName}
              onChange={handleCompanyNameChange}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-gray-700">КПП</span>
            <input
              value={kpp}
              onChange={handleKppChange}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-gray-700">Почтовый адрес</span>
            <textarea
              value={postalAddress}
              onChange={handlePostalAddressChange}
              rows={INVOICE_ADDRESS_FIELD_ROW_COUNT}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </label>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-800">
            <input
              type="checkbox"
              checked={sameAsPostal}
              onChange={handleSameAsPostalChange}
              className="border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            Юр. адрес совпадает с почтовым
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-gray-700">Юридический адрес</span>
            <textarea
              value={legalAddress}
              onChange={handleLegalAddressFieldChange}
              disabled={sameAsPostal}
              rows={INVOICE_ADDRESS_FIELD_ROW_COUNT}
              className={clsx('w-full rounded-md border border-gray-300 px-3 py-2 text-sm', {
                'cursor-not-allowed bg-gray-100 text-gray-500': sameAsPostal,
              })}
            />
          </label>
        </div>

        {submitError !== null ? <p className="text-sm text-danger-700">{submitError}</p> : null}

        <ButtonList className="pt-2">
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
    </Modal>,
    document.body,
  );
};
