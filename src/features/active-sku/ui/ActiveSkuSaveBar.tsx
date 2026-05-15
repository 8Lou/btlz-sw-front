import { useEffect, useRef, useState } from 'react';
import type {
  WbCardsFilterBulkSkippedReason,
  WbCardsFilterTrackedCabinetSummary,
  WbCardsFilterTrackedSkippedItem,
  WbCardsFilterTrackedSummary,
} from '@/api';
import { Button } from '@/shared/ui/button';
import type { ActiveSkuSaveResult } from '../model/useActiveSku';

const SKIPPED_REASON_LABEL: Record<WbCardsFilterBulkSkippedReason, string> = {
  SKU_NOT_FOUND: 'SKU не найден',
};

interface Props {
  dirtyCount: number;
  onSave: () => Promise<ActiveSkuSaveResult | null>;
  onCancel: () => void;
}

type SkippedSummaryReason = Pick<WbCardsFilterTrackedSkippedItem, 'reason'> & {
  count: number;
};

interface SkippedSummaryCabinet {
  sid: WbCardsFilterTrackedSkippedItem['sid'];
  cabinetName: WbCardsFilterTrackedCabinetSummary['name'];
}

type SkippedSummary = SkippedSummaryCabinet & {
  reasons: SkippedSummaryReason[];
};

function summarizeSkipped(
  skipped: WbCardsFilterTrackedSkippedItem[],
  cabinets: WbCardsFilterTrackedSummary['cabinets'],
): SkippedSummary[] {
  if (skipped.length === 0) return [];

  const cabinetNameBySid = new Map(cabinets.map((c) => [c.sid, c.name]));
  const grouped = new Map<string, Map<WbCardsFilterBulkSkippedReason, number>>();

  for (const item of skipped) {
    const reasons = grouped.get(item.sid) ?? new Map<WbCardsFilterBulkSkippedReason, number>();

    reasons.set(item.reason, (reasons.get(item.reason) ?? 0) + 1);
    grouped.set(item.sid, reasons);
  }

  return Array.from(grouped.entries()).map(([sid, reasonsMap]) => ({
    sid,
    cabinetName: cabinetNameBySid.get(sid) ?? sid,
    reasons: Array.from(reasonsMap.entries()).map(([reason, count]) => ({ reason, count })),
  }));
}

export const ActiveSkuSaveBar = ({ dirtyCount, onSave, onCancel }: Props) => {
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [skippedSummary, setSkippedSummary] = useState<SkippedSummary[]>([]);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    },
    [],
  );

  const handleSave = async () => {
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }

    setIsSaving(true);
    setFeedback(null);
    setSkippedSummary([]);

    try {
      const result = await onSave();

      if (!result) return;

      const summary = summarizeSkipped(result.skipped, result.cabinets);

      setSkippedSummary(summary);

      if (summary.length === 0) {
        setFeedback(`Сохранено: ${result.applied}`);
        feedbackTimerRef.current = setTimeout(() => {
          setFeedback(null);
          feedbackTimerRef.current = null;
        }, 4000);

        return;
      }

      setFeedback(`Сохранено: ${result.applied}, пропущено: ${result.skipped.length}`);
    } catch {
      setFeedback(null);
    } finally {
      setIsSaving(false);
    }
  };

  if (dirtyCount === 0 && !feedback && skippedSummary.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 bg-white border border-gray-400 rounded-lg shadow-lg px-4 py-3 max-w-2xl">
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-800">
          {dirtyCount > 0 ? `Несохранённых изменений: ${dirtyCount}` : (feedback ?? '')}
        </span>
        {dirtyCount > 0 && (
          <>
            <Button
              size="sm"
              variant="outline"
              onClick={onCancel}
              disabled={isSaving}
            >
              Отменить
            </Button>
            <Button
              size="sm"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? 'Сохраняем...' : 'Сохранить'}
            </Button>
          </>
        )}
      </div>

      {skippedSummary.length > 0 && (
        <div className="text-sm bg-warning-light text-warning-900 border border-gray-300 rounded-md px-3 py-2">
          <div className="font-medium mb-1">Часть изменений не применилась:</div>
          <ul className="list-disc list-inside space-y-0.5">
            {skippedSummary.map((group) => (
              <li key={group.sid}>
                Кабинет «{group.cabinetName}»:{' '}
                {group.reasons
                  .map((reason) => `${reason.count} SKU — ${SKIPPED_REASON_LABEL[reason.reason]}`)
                  .join('; ')}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
