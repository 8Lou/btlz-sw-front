'use client';

import {
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { useParams } from 'next/navigation';
import LayoutTablePage from '@/shared/ui/layouts/LayoutTablePage';
import InvalidWorkspaceId from '@/shared/ui/layouts/InvalidWorkspaceId';
import { Spinner } from '@/shared/ui/spinner';
import { useAuthRedirect } from '@/hooks/useAuthRedirect';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { useActionPlan } from './model/useActionPlan';
import { useManualOverrides } from './model/useManualOverrides';
import { useTaskFirstSeen } from './model/useTaskFirstSeen';
import { useTaskComments } from './model/useTaskComments';
import {
  isSignificantSku,
  type AbcCategory,
  type ActionPlanStatus,
} from './model/action-plan.types';
import { collapseLogByAction } from './model/collapseLogByAction';
import { ActionPlanSummary } from './ui/ActionPlanSummary';
import { FocusGroupTabs, categoryToTab, type FocusTab } from './ui/FocusGroupTabs';
import { TaskFilterBar } from './ui/TaskFilterBar';
import { TaskTable } from './ui/TaskTable';

const PAGE_TITLE = 'План действий';

const SUMMARY_HEIGHT = 48;
const FILTER_HEIGHT = 56;
const STICKY_TOP_FOR_THEAD = SUMMARY_HEIGHT + FILTER_HEIGHT;

export default function PlanningActionsPage() {
  const { isAuth, isLoading } = useAuthRedirect();
  const { id } = useParams();
  const workspaceId = useWorkspaceId();

  const { overrides } = useManualOverrides(workspaceId);
  const { rows, requestStatus, setStatus, statusSince } = useActionPlan(workspaceId, overrides);
  const taskIds = useMemo(() => rows.map((r) => r.id), [rows]);
  const { firstSeen } = useTaskFirstSeen(workspaceId, taskIds);
  const { comments, addComment, updateComment, removeComment } = useTaskComments(
    workspaceId,
    taskIds,
  );

  const [focusGroup, setFocusGroup] = useState<FocusTab>('all');
  const [criticalOnly, setCriticalOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'active' | 'log'>('active');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [selectedActionIds, setSelectedActionIds] = useState<string[]>([]);
  const [selectedNmIds, setSelectedNmIds] = useState<number[]>([]);
  const [selectedAbc, setSelectedAbc] = useState<AbcCategory[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<ActionPlanStatus[]>([]);
  const [skuQuery, setSkuQuery] = useState('');
  // Раскрытые группы лога (план §10). По умолчанию все свёрнуты.
  const [expandedLogGroups, setExpandedLogGroups] = useState<ReadonlySet<string>>(
    () => new Set<string>(),
  );
  const toggleLogGroup = useCallback((key: string) => {
    setExpandedLogGroups((prev) => {
      const next = new Set(prev);

      if (next.has(key)) next.delete(key);
      else next.add(key);

      return next;
    });
  }, []);

  // Базовая сортировка: всегда по потенциалу прибыли в день desc.
  const sortedRows = useMemo(
    () => [...rows].sort((a, b) => (b.profitPotential ?? 0) - (a.profitPotential ?? 0)),
    [rows],
  );

  // Строки, видимые в текущем режиме (активные или лог) — без остальных
  // фильтров. Используются для подсчётов в табах и наборов опций фильтров.
  const viewScopedRows = useMemo(
    () =>
      sortedRows.filter((r) =>
        viewMode === 'log'
          ? r.status === 'done' || r.status === 'deleted'
          : r.status !== 'done' && r.status !== 'deleted',
      ),
    [sortedRows, viewMode],
  );

  const filteredRows = useMemo(() => {
    const actSet = new Set(selectedActionIds);
    const nmSet = new Set(selectedNmIds);
    const abcSet = new Set(selectedAbc);
    const statusSet = new Set(selectedStatuses);
    const q = skuQuery.trim().toLowerCase();
    // Парсим границы дат. Включительно по обе стороны (день).
    const fromTs = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : null;
    const toTs = dateTo ? new Date(`${dateTo}T23:59:59`).getTime() : null;

    return sortedRows.filter((r) => {
      // Лог действий: показываем только сделанные + удалённые.
      // Активный план: скрываем их.
      if (viewMode === 'log') {
        if (r.status !== 'done' && r.status !== 'deleted') return false;
      } else {
        if (r.status === 'deleted' || r.status === 'done') return false;
      }

      // Фильтр по дате: в логе — дата выполнения/удаления (statusSince),
      // в активном — дата появления задачи (firstSeen).
      if (fromTs != null || toTs != null) {
        const iso = viewMode === 'log' ? statusSince[r.id] : firstSeen[r.id];

        if (!iso) return false;

        const ts = new Date(iso).getTime();

        if (Number.isNaN(ts)) return false;

        if (fromTs != null && ts < fromTs) return false;

        if (toTs != null && ts > toTs) return false;
      }

      // «Критичные» — подфильтр: комбинируется с любой категорией.
      if (criticalOnly && !isSignificantSku(r)) return false;

      if (focusGroup !== 'all') {
        if (categoryToTab(r.category) !== focusGroup) return false;
      }

      if (actSet.size && !actSet.has(r.actionId)) return false;

      if (nmSet.size && !nmSet.has(r.nmId)) return false;

      if (abcSet.size && !abcSet.has(r.abcCategory)) return false;

      if (statusSet.size && !statusSet.has(r.status)) return false;

      if (q) {
        const hay = `${r.nmId} ${r.vendorCode ?? ''} ${r.productTitle ?? ''}`.toLowerCase();

        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [
    sortedRows,
    focusGroup,
    criticalOnly,
    viewMode,
    dateFrom,
    dateTo,
    firstSeen,
    statusSince,
    selectedActionIds,
    selectedNmIds,
    selectedAbc,
    selectedStatuses,
    skuQuery,
  ]);

  // В режиме лога сворачиваем задачи одного действия по одной карточке
  // (план §10): для (nmId, actionId, clusterScope) с >1 закрытыми циклами
  // показываем одну сводную строку с бэйджем «N циклов», остальные
  // разворачиваются по клику.
  const displayRows = useMemo(() => {
    if (viewMode !== 'log') return filteredRows;

    return collapseLogByAction(filteredRows, expandedLogGroups, statusSince);
  }, [filteredRows, viewMode, expandedLogGroups, statusSince]);

  const handleDateFromChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setDateFrom(e.target.value);
  }, []);
  const handleDateToChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setDateTo(e.target.value);
  }, []);
  // Открываем системный календарь сразу по клику в поле (не позволяя печатать вручную).
  const handleOpenDatePicker = useCallback((e: MouseEvent<HTMLInputElement>) => {
    const el = e.currentTarget as HTMLInputElement & { showPicker?: () => void };

    el.showPicker?.();
  }, []);
  const handleDateKeyDown = useCallback((e: KeyboardEvent<HTMLInputElement>) => {
    e.preventDefault();
  }, []);
  const handleResetDates = useCallback(() => {
    setDateFrom('');
    setDateTo('');
  }, []);
  const handleToggleViewMode = useCallback(() => {
    setViewMode((m) => (m === 'active' ? 'log' : 'active'));
  }, []);
  const handleSkuQueryChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setSkuQuery(e.target.value);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!isAuth) return null;

  if (!id || isNaN(Number(id))) {
    return <InvalidWorkspaceId title={PAGE_TITLE} />;
  }

  const showEmptyState = requestStatus === 'success' && displayRows.length === 0;

  return (
    <LayoutTablePage>
      <LayoutTablePage.Header>{PAGE_TITLE}</LayoutTablePage.Header>
      <div className="flex-1 min-h-0 flex flex-col overflow-auto pb-4">
        <div className="border border-gray-600 rounded-[10px] bg-white">
          <div
            className="sticky top-0 z-30 bg-white border-b border-gray-300 rounded-t-[10px] flex items-center"
            style={{ height: SUMMARY_HEIGHT }}
          >
            <div className="flex-1 min-w-0">
              <ActionPlanSummary tasks={filteredRows} />
            </div>
            <div className="flex items-center gap-2 px-4">
              <div className="flex items-center gap-1 text-[12px] text-gray-700">
                <span>с</span>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={handleDateFromChange}
                  onClick={handleOpenDatePicker}
                  onKeyDown={handleDateKeyDown}
                  className="h-7 rounded border border-gray-300 px-1.5 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary-300 cursor-pointer"
                />
                <span>по</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={handleDateToChange}
                  onClick={handleOpenDatePicker}
                  onKeyDown={handleDateKeyDown}
                  className="h-7 rounded border border-gray-300 px-1.5 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary-300 cursor-pointer"
                />
                {(dateFrom || dateTo) && (
                  <button
                    type="button"
                    onClick={handleResetDates}
                    className="ml-1 text-[11px] text-gray-500 hover:text-gray-800 cursor-pointer"
                  >
                    сброс
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={handleToggleViewMode}
                className={`rounded-full px-3 py-1 text-[12px] font-medium border transition-colors cursor-pointer ${
                  viewMode === 'log'
                    ? 'bg-gray-800 border-gray-800 text-white'
                    : 'bg-white border-gray-300 text-gray-800 hover:bg-gray-50'
                }`}
              >
                {viewMode === 'log' ? '← Активные' : 'Лог действий →'}
              </button>
            </div>
          </div>
          <div
            className="sticky z-20 bg-white border-b border-gray-200 px-4 py-2 flex flex-wrap items-center gap-3"
            style={{ top: SUMMARY_HEIGHT, minHeight: FILTER_HEIGHT }}
          >
            <input
              type="text"
              value={skuQuery}
              onChange={handleSkuQueryChange}
              placeholder="Поиск товара (nm, артикул, название)"
              className="h-8 w-72 rounded border border-gray-300 px-2.5 text-[13px] focus:outline-none focus:ring-1 focus:ring-primary-300"
            />
            <TaskFilterBar
              allRows={viewScopedRows}
              selectedActionIds={selectedActionIds}
              selectedNmIds={selectedNmIds}
              selectedAbc={selectedAbc}
              selectedStatuses={selectedStatuses}
              onStatusesChange={setSelectedStatuses}
              onActionIdsChange={setSelectedActionIds}
              onNmIdsChange={setSelectedNmIds}
              onAbcChange={setSelectedAbc}
            />
            <div className="ml-auto">
              <FocusGroupTabs
                rows={viewScopedRows}
                value={focusGroup}
                onChange={setFocusGroup}
                criticalOnly={criticalOnly}
                onCriticalToggle={setCriticalOnly}
              />
            </div>
          </div>
          {showEmptyState ? (
            <div className="px-4 py-8 text-center text-sm text-gray-700">
              Нет задач под выбранные фильтры
            </div>
          ) : (
            <TaskTable
              rows={displayRows}
              setStatus={setStatus}
              firstSeen={firstSeen}
              statusSince={statusSince}
              comments={comments}
              expandedLogGroups={expandedLogGroups}
              onToggleLogGroup={toggleLogGroup}
              onAddComment={addComment}
              onUpdateComment={updateComment}
              onRemoveComment={removeComment}
              stickyHeader
              stickyTop={STICKY_TOP_FOR_THEAD}
            />
          )}
        </div>
      </div>
    </LayoutTablePage>
  );
}
