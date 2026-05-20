'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDocuments } from '@/entities/billing-document';
import { useWorkspaceCabinets } from '@/entities/cabinet';
import type { DurationDays } from '@/entities/tariff';
import { BillingDocumentsWidget } from '@/widgets/billing-documents';
import { TransactionHistoryWidget } from '@/widgets/transaction-history';
import { useTariffPageState } from '../model/useTariffPageState';
import { CabinetCard } from './CabinetCard';
import { CabinetTabs } from './CabinetTabs';
import { DurationTabs } from './DurationTabs';
import { EditModeToggle } from './EditModeToggle';
import { ExtraUsersPicker } from './ExtraUsersPicker';
import { ModulesPicker } from './ModulesPicker';
import { SkuPacksPicker } from './SkuPacksPicker';
import { NoSubscriptionBanner } from './NoSubscriptionBanner';
import { SubscriptionWarningBanner } from './SubscriptionWarningBanner';
import { SummaryPanel } from './SummaryPanel';
import { TariffSelector } from './TariffSelector';
import { TabsNav, type TariffPageSubtab } from './TabsNav';
import { SUBSCRIPTION_PAYWALL_REASON } from '@/shared/config/subscriptionPaywall';

const isTariffPageSubtab = (v: string | null): v is TariffPageSubtab =>
  v === 'tariff' || v === 'history' || v === 'documents';

const normalizeSubtab = (raw: string | null): TariffPageSubtab =>
  isTariffPageSubtab(raw) ? raw : 'tariff';

interface Props {
  workspaceId?: string;
}

export const TariffPageWidget = ({ workspaceId }: Props) => {
  const searchParams = useSearchParams();
  const subtab = useMemo(() => normalizeSubtab(searchParams.get('subtab')), [searchParams]);
  const showNoSubscriptionBanner = searchParams.get('reason') === SUBSCRIPTION_PAYWALL_REASON;
  const { data: cabinets, isPending, isError, refetch } = useWorkspaceCabinets();
  const { state, dispatch, activeCabinet, draft, editIntent } = useTariffPageState(cabinets);
  const [promoInput, setPromoInput] = useState('');
  const prevModeRef = useRef(state.mode);

  useEffect(() => {
    if (prevModeRef.current === 'view' && state.mode === 'edit') {
      setPromoInput('');
    }

    prevModeRef.current = state.mode;
  }, [state.mode]);

  const handleCabinetChange = (sid: string) => {
    dispatch({ type: 'SET_ACTIVE_CABINET', sid });
  };

  const handleRetry = () => {
    void refetch();
  };

  const handleDurationChange = (durationDays: DurationDays) => {
    dispatch({ type: 'SET_DURATION', durationDays });
  };

  const billingDocumentsPresenceQuery = useDocuments({
    period: 'all',
    legal_entity_id: 'all',
    limit: 1,
  });
  const showDocumentsTab = (billingDocumentsPresenceQuery.data?.length ?? 0) > 0;

  return (
    <div className="py-2">
      <TabsNav
        workspaceId={workspaceId}
        activeSubtab={subtab}
        showDocumentsTab={showDocumentsTab}
      />
      {showNoSubscriptionBanner && <NoSubscriptionBanner />}
      {subtab === 'tariff' ? (
        <>
          {isPending && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 px-6 py-10 text-center text-sm text-gray-600">
              Загрузка…
            </div>
          )}
          {isError && (
            <div className="rounded-lg border border-danger-200 bg-danger-50 px-6 py-10 text-center text-sm text-danger-700">
              Не удалось загрузить кабинеты.{' '}
              <button
                type="button"
                onClick={handleRetry}
                className="underline decoration-danger-600 hover:text-danger-800"
              >
                Повторить
              </button>
            </div>
          )}
          {!isPending && !isError && cabinets && cabinets.length > 0 && activeCabinet && (
            <>
              <SubscriptionWarningBanner cabinet={activeCabinet} />
              <CabinetTabs
                cabinets={cabinets}
                activeSid={state.activeCabinetSid}
                onChange={handleCabinetChange}
              />
              {state.mode === 'view' ? (
                <CabinetCard mode={state.mode} cabinet={activeCabinet} />
              ) : (
                draft && (
                  <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
                    <div className="space-y-4">
                      <TariffSelector
                        cabinet={activeCabinet}
                        draft={draft}
                        editIntent={editIntent}
                        dispatch={dispatch}
                      />
                      <DurationTabs
                        tariff={draft.tariff}
                        value={draft.durationDays}
                        onChange={handleDurationChange}
                      />
                      <ModulesPicker
                        draft={draft}
                        cabinet={activeCabinet}
                        editIntent={editIntent}
                        dispatch={dispatch}
                      />
                      <SkuPacksPicker
                        draft={draft}
                        cabinet={activeCabinet}
                        editIntent={editIntent}
                        dispatch={dispatch}
                      />
                      <ExtraUsersPicker
                        draft={draft}
                        cabinet={activeCabinet}
                        editIntent={editIntent}
                        dispatch={dispatch}
                      />
                    </div>
                    <SummaryPanel
                      draft={draft}
                      cabinet={activeCabinet}
                      allCabinets={cabinets}
                      editIntent={editIntent}
                      workspaceId={workspaceId}
                      appliedPromo={state.appliedPromo}
                      promoInput={promoInput}
                      onPromoInputChange={setPromoInput}
                      onPromoApply={(promo) => {
                        dispatch({ type: 'SET_APPLIED_PROMO', promo });
                        setPromoInput(promo.code);
                      }}
                      onPromoClear={() => {
                        dispatch({ type: 'CLEAR_PROMO' });
                        setPromoInput('');
                      }}
                    />
                  </div>
                )
              )}
              <EditModeToggle mode={state.mode} activeCabinet={activeCabinet} dispatch={dispatch} />
            </>
          )}
          {!isPending && !isError && cabinets?.length === 0 && (
            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50/80 px-6 py-10 text-center text-sm text-gray-600">
              Нет кабинетов для отображения
            </div>
          )}
        </>
      ) : subtab === 'history' ? (
        <TransactionHistoryWidget />
      ) : (
        <BillingDocumentsWidget />
      )}
    </div>
  );
};
