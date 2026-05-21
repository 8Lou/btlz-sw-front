'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDocuments } from '@/entities/billing-document';
import { useWorkspaceCabinets } from '@/entities/cabinet';
import type { PromoCode } from '@/entities/billing-promo';
import type { DurationDays } from '@/entities/tariff';
import { BillingDocumentsWidget } from '@/widgets/billing-documents';
import { TransactionHistoryWidget } from '@/widgets/transaction-history';
import { SUBSCRIPTION_PAYWALL_REASON } from '@/shared/config/subscriptionPaywall';
import { useTariffPageState } from '../model/useTariffPageState';
import { alignDurationForTariff } from '../lib/draftFromCabinet';
import { CabinetCard } from './CabinetCard';
import { CabinetTabs } from './CabinetTabs';
import { DurationTabs } from './DurationTabs';
import { EditModeToggle } from './EditModeToggle';
import { NoSubscriptionBanner } from './NoSubscriptionBanner';
import { SubscriptionWarningBanner } from './SubscriptionWarningBanner';
import { SummaryPanel } from './SummaryPanel';
import { TabsNav, type TariffPageSubtab } from './TabsNav';
import { TariffEditCard } from './TariffEditCard';
import { TrialCard } from './TrialCard';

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

  const handlePromoApply = (promo: PromoCode) => {
    dispatch({ type: 'SET_APPLIED_PROMO', promo });
    setPromoInput(promo.code);
  };

  const handlePromoClear = () => {
    dispatch({ type: 'CLEAR_PROMO' });
    setPromoInput('');
  };

  const billingDocumentsPresenceQuery = useDocuments({
    period: 'all',
    legal_entity_id: 'all',
    limit: 1,
  });
  const showDocumentsTab = (billingDocumentsPresenceQuery.data?.length ?? 0) > 0;

  const durationTariff = useMemo(() => {
    if (!activeCabinet) return 'pro' as const;

    if (state.mode === 'edit' && draft) return draft.tariff;

    const sub = activeCabinet.activeSubscription;

    if (sub?.status === 'active') return sub.tariff;

    return 'pro' as const;
  }, [activeCabinet, draft, state.mode]);

  const durationValue = useMemo((): DurationDays => {
    if (!activeCabinet) return 30;

    if (state.mode === 'edit' && draft) return draft.durationDays;

    const sub = activeCabinet.activeSubscription;

    if (sub?.status === 'active') return alignDurationForTariff(sub.tariff, sub.durationDays);

    return 30;
  }, [activeCabinet, draft, state.mode]);

  const showTrialCard = !activeCabinet?.activeSubscription;

  const isViewMode = state.mode === 'view';

  return (
    <div>
      <TabsNav
        workspaceId={workspaceId}
        activeSubtab={subtab}
        showDocumentsTab={showDocumentsTab}
      />
      {showNoSubscriptionBanner && <NoSubscriptionBanner />}
      {subtab === 'tariff' ? (
        <div id="tariffs-cabinets" className="px-6 py-5">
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
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
              <div className="min-w-0 space-y-0">
                <SubscriptionWarningBanner cabinet={activeCabinet} />
                <div className="mb-4 w-full">
                  <CabinetTabs
                    cabinets={cabinets}
                    activeSid={state.activeCabinetSid}
                    onChange={handleCabinetChange}
                  />
                </div>
                {showTrialCard ? <TrialCard /> : null}
                <div className="mb-5 w-full">
                  <DurationTabs
                    tariff={durationTariff}
                    value={durationValue}
                    onChange={handleDurationChange}
                    readOnly={isViewMode}
                  />
                </div>
                {isViewMode ? (
                  <CabinetCard mode={state.mode} cabinet={activeCabinet} />
                ) : (
                  draft && (
                    <TariffEditCard
                      cabinet={activeCabinet}
                      allCabinets={cabinets}
                      draft={draft}
                      editIntent={editIntent}
                      dispatch={dispatch}
                    />
                  )
                )}
                <EditModeToggle
                  mode={state.mode}
                  activeCabinet={activeCabinet}
                  dispatch={dispatch}
                />
              </div>
              <SummaryPanel
                draft={draft ?? undefined}
                cabinet={activeCabinet}
                allCabinets={cabinets}
                editIntent={editIntent}
                isViewMode={isViewMode}
                workspaceId={workspaceId}
                appliedPromo={state.appliedPromo}
                promoInput={promoInput}
                onPromoInputChange={setPromoInput}
                onPromoApply={handlePromoApply}
                onPromoClear={handlePromoClear}
              />
            </div>
          )}
          {!isPending && !isError && cabinets?.length === 0 && (
            <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50/80 px-6 py-10 text-center text-sm text-gray-600">
              Нет кабинетов для отображения
            </div>
          )}
        </div>
      ) : subtab === 'history' ? (
        <div className="px-6 py-5">
          <TransactionHistoryWidget />
        </div>
      ) : (
        <div className="px-6 py-5">
          <BillingDocumentsWidget />
        </div>
      )}
    </div>
  );
};
