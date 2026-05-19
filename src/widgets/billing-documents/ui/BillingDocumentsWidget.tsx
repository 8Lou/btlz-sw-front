'use client';

import type { ChangeEvent } from 'react';
import { useMemo, useState } from 'react';

import type { BillingDocument, DocumentsPeriodFilter } from '@/entities/billing-document';
import { useDocuments } from '@/entities/billing-document';
import type { LegalEntity } from '@/entities/legal-entity';
import { useLegalEntitiesList } from '@/entities/legal-entity';
import { DownloadDocumentPdfButton } from '@/features/order-actions/ui/DownloadDocumentPdfButton';
import { formatCurrencyRub, formatDateRu } from '@/utils/format';

const PERIOD_ALL: DocumentsPeriodFilter = 'all';

const PERIOD_OPTIONS: { value: DocumentsPeriodFilter; label: string }[] = [
  { value: PERIOD_ALL, label: 'Все даты' },
  { value: '30', label: '30 дней' },
  { value: '90', label: '90 дней' },
];

const LEGAL_ALL = 'all' as const;

const formatEntityShort = (entities: LegalEntity[] | undefined, id: string): string => {
  if (!entities) return id;

  const row = entities.find((e) => e.id === id);

  return row?.company_name ?? id;
};

const formatPeriodRange = (doc: BillingDocument): string =>
  `${formatDateRu(doc.period_from)} — ${formatDateRu(doc.period_to)}`;

export const BillingDocumentsWidget = () => {
  const [period, setPeriod] = useState<DocumentsPeriodFilter>(PERIOD_ALL);
  const [legalEntityId, setLegalEntityId] = useState<string | typeof LEGAL_ALL>(LEGAL_ALL);
  const filters = useMemo(
    () => ({
      period,
      legal_entity_id: legalEntityId,
    }),
    [legalEntityId, period],
  );

  const { data, isPending, isError } = useDocuments(filters);
  const { data: legalEntities } = useLegalEntitiesList();

  const handlePeriodChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setPeriod(event.target.value as DocumentsPeriodFilter);
  };

  const handleLegalEntityChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const v = event.target.value;

    setLegalEntityId(v === LEGAL_ALL ? LEGAL_ALL : v);
  };

  if (isError) {
    return <p className="text-sm text-danger-700">Не удалось загрузить документы.</p>;
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold text-gray-900">Документы (УПД)</h2>
      <div className="mt-4 flex flex-wrap gap-4">
        <label className="flex flex-col gap-1 text-sm text-gray-700">
          <span>Период</span>
          <select
            value={period}
            onChange={handlePeriodChange}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm"
          >
            {PERIOD_OPTIONS.map((row) => (
              <option key={row.value} value={row.value}>
                {row.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-gray-700">
          <span>Юрлицо</span>
          <select
            value={legalEntityId}
            onChange={handleLegalEntityChange}
            className="min-w-[12rem] rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm"
          >
            <option value={LEGAL_ALL}>Все</option>
            {legalEntities?.map((e) => (
              <option key={e.id} value={e.id}>
                {e.company_name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-6 overflow-x-auto">
        {isPending || data === undefined ? (
          <p className="text-sm text-gray-600">Загрузка…</p>
        ) : data.length === 0 ? (
          <p className="text-sm text-gray-600">Документов по выбранным фильтрам нет.</p>
        ) : (
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm text-gray-800">
            <thead>
              <tr className="divide-x divide-gray-200 bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-600">
                <th className="whitespace-nowrap px-3 py-2">Номер</th>
                <th className="whitespace-nowrap px-3 py-2">Период</th>
                <th className="whitespace-nowrap px-3 py-2">Сумма</th>
                <th className="whitespace-nowrap px-3 py-2">НДС</th>
                <th className="whitespace-nowrap px-3 py-2">Юрлицо</th>
                <th className="whitespace-nowrap px-3 py-2">PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {data.map((row) => (
                <tr key={row.id} className="divide-x divide-gray-100">
                  <td className="whitespace-nowrap px-3 py-2">{row.number}</td>
                  <td className="whitespace-nowrap px-3 py-2">{formatPeriodRange(row)}</td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                    {formatCurrencyRub(row.amount_rub)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                    {formatCurrencyRub(row.vat_rub)}
                  </td>
                  <td className="min-w-[10rem] px-3 py-2">
                    {formatEntityShort(legalEntities, row.legal_entity_id)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <DownloadDocumentPdfButton documentId={row.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
