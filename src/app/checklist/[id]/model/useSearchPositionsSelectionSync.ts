'use client';

import type { ChecklistDay } from '@/app/checklist/[id]/model/checklist.types';
export function useSearchPositionsSelectionSync(
  _workspaceId: number | undefined,
  _selectedNmId: number | undefined,
  _responseNmId: number | undefined,
  _days: ChecklistDay[] | undefined,
): void {
  // TODO(checklist/search-positions): серверная сборка падала из-за отсутствия модуля;
  // это временная заглушка, нужно вернуть синхронизацию выбора по workspaceId/nmId.
  // Важно: заглушка изолирована и не меняет состояние, чтобы не ломать новую логику.
}
