'use client';

import React, { useEffect, useRef, useState } from 'react';
import { format } from 'date-fns';
import clsx from 'clsx';
import styles from './TasksSection.module.scss';
import { ApiTaskItem } from '@/app/rnp/types';
import { TruncatedTextWithTooltip } from '@/shared/ui/tooltip';
import { DayPicker } from '@/shared/ui/date-picker';
import { Select } from '@/shared/ui/select/Select';
import { getUsers } from '@/api/workspaces.api';
import {
  createRnpActionPlanTask,
  deleteRnpActionPlanTask,
  updateRnpActionPlanTask,
} from '@/api/wb-rnp.api';
import { useRnpFiltersStore } from '@/app/rnp/model/rnpFiltersStore';
import Popover from '@/shared/ui/popover/PopoverWithTriggerRoot';

interface TasksSectionProps {
  tasks?: ApiTaskItem[];
  nmId?: number;
}

interface TaskLocalState {
  date: Date | null;
  staff: string;
}

interface LocalTask {
  text: string;
  date: Date | null;
  staff: string;
}

const DAY_PICKER_CLASS =
  '!h-8 !text-[12px] !px-[10px] !py-[9px] !border-[var(--color-gray-300)] !rounded-[6px] !w-full';

const EMPTY_NEW_TASK: LocalTask = { text: '', date: null, staff: '' };

const toDateStr = (d: Date | null) => (d ? format(d, 'yyyy-MM-dd') : undefined);
const getApiTaskKey = (task: ApiTaskItem, index: number) =>
  task.id !== undefined ? `id:${String(task.id)}` : `idx:${index}`;

export const TasksSection: React.FC<TasksSectionProps> = ({ tasks, nmId }) => {
  const items = tasks && tasks.length > 0 ? tasks : [];
  const workspaceId = useRnpFiltersStore((s) => s.workspaceId);

  const [taskStates, setTaskStates] = useState<TaskLocalState[]>([]);
  const [hiddenApiRows, setHiddenApiRows] = useState<Set<string>>(new Set());
  const [newTask, setNewTask] = useState<LocalTask>(EMPTY_NEW_TASK);
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [staffOptions, setStaffOptions] = useState<string[]>([]);
  const [openPopoverKey, setOpenPopoverKey] = useState<string | null>(null);
  const newTaskInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const nextItems = tasks ?? [];

    setTaskStates(
      nextItems.map((t) => ({
        date: t.date_from ? new Date(t.date_from) : null,
        staff: t.staff || '',
      })),
    );
  }, [tasks]);

  useEffect(() => {
    if (!workspaceId) return;

    type ApiUser = { id: number | string; name: string; email: string };
    type GetUsersResponse = { data: ApiUser[]; message: string; success?: boolean };
    getUsers<GetUsersResponse>(String(workspaceId))
      .then((res) => setStaffOptions((res.data || []).map((u) => u.name)))
      .catch(() => {});
  }, [workspaceId]);

  const updateDate = (index: number, date: Date | null) => {
    setTaskStates((prev) => prev.map((s, i) => (i === index ? { ...s, date } : s)));
    const task = items[index];

    if (task?.id) {
      updateRnpActionPlanTask(task.id, { date_from: toDateStr(date) }).catch(() => {});
    }
  };

  const updateStaff = (index: number, staff: string) => {
    setTaskStates((prev) => prev.map((s, i) => (i === index ? { ...s, staff } : s)));
    const task = items[index];

    if (task?.id) {
      updateRnpActionPlanTask(task.id, { staff }).catch(() => {});
    }
  };

  const handleNewTaskKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'Enter' || !newTask.text.trim() || isCreatingTask || !workspaceId || !nmId)
      return;

    setIsCreatingTask(true);
    createRnpActionPlanTask({
      workspaceId,
      nmId,
      hypothesis: newTask.text.trim(),
      date_from: toDateStr(newTask.date),
      staff: newTask.staff || undefined,
    })
      .then(() => {
        setNewTask(EMPTY_NEW_TASK);
        setTimeout(() => newTaskInputRef.current?.focus(), 0);
      })
      .catch(() => {})
      .finally(() => setIsCreatingTask(false));
  };

  const removeRow = (task: ApiTaskItem, taskKey: string, callApi: boolean) => {
    setOpenPopoverKey(null);
    setHiddenApiRows((prev) => new Set(prev).add(taskKey));

    if (callApi && task.id) {
      deleteRnpActionPlanTask(task.id).catch(() => {});
    }
  };

  const visibleItems = items.filter(
    (task, index) => !hiddenApiRows.has(getApiTaskKey(task, index)),
  );
  const visibleStates = taskStates.filter(
    (_state, index) => !hiddenApiRows.has(getApiTaskKey(items[index], index)),
  );
  const visibleKeys = items
    .map((task, index) => index)
    .filter((index) => !hiddenApiRows.has(getApiTaskKey(items[index], index)));
  const totalCount = visibleItems.length;

  const CheckCell = ({ rowKey, task }: { rowKey: string; task: ApiTaskItem }) => {
    const isOpen = openPopoverKey === rowKey;
    const popoverContent = (
      <div className={styles.popoverContent}>
        {/* TODO(backend): для "Выполнено" нужен отдельный API/статус completed, сейчас это только локальное скрытие строки в UI. */}
        <button className={styles.popoverDone} onClick={() => removeRow(task, rowKey, false)}>
          Выполнено
        </button>
        {/* TODO(dev): на dev-окружении добавить стабильные тестовые "опасности" (warnings/severity), чтобы значения не пропадали после обновления данных. */}
        <button className={styles.popoverDelete} onClick={() => removeRow(task, rowKey, true)}>
          Удалить
        </button>
      </div>
    );

    return (
      <div className={styles.taskCheck}>
        <Popover
          content={popoverContent}
          trigger="click"
          visible={isOpen}
          placement="bottom"
          clickOutSideClb={() => setOpenPopoverKey(null)}
        >
          <button
            className={styles.checkButton}
            title="Отметить выполненным"
            onClick={() => setOpenPopoverKey(isOpen ? null : rowKey)}
          >
            <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M4 7l2 2 4-4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </Popover>
      </div>
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerCell} />
        <div className={clsx(styles.headerCell, styles.taskPlanHeader)}>
          План действий ({totalCount})
        </div>
        <div className={styles.headerCell}>Дата с</div>
        <div className={styles.headerCell}>Ответственный</div>
      </div>
      <div className={styles.taskList}>
        {visibleItems.map((task, rowIndex) => {
          const origIndex = visibleKeys[rowIndex];
          const state = visibleStates[rowIndex] ?? { date: null, staff: '' };
          const rowKey = getApiTaskKey(task, origIndex);

          return (
            <div key={rowKey} className={styles.taskRow}>
              <CheckCell rowKey={rowKey} task={task} />
              <div className={styles.taskTitle}>
                <TruncatedTextWithTooltip text={task.hypothesis} position="bottom" />
              </div>
              <div className={styles.taskDate}>
                <DayPicker
                  date={state.date}
                  onDateChange={(d) => updateDate(origIndex, d)}
                  label=""
                  showIcon={false}
                  className={DAY_PICKER_CLASS}
                />
              </div>
              <div className={styles.taskStaff}>
                <Select
                  options={staffOptions}
                  value={state.staff}
                  onChange={(v) => updateStaff(origIndex, v)}
                  placeholder="Сотрудник"
                  size="sm"
                />
              </div>
            </div>
          );
        })}

        <div className={styles.newTaskRow}>
          <div className={styles.taskCheck} />
          <div className={styles.taskTitle}>
            <input
              ref={newTaskInputRef}
              className={styles.newTaskInput}
              placeholder="Новая задача..."
              value={newTask.text}
              disabled={isCreatingTask}
              onChange={(e) => setNewTask((p) => ({ ...p, text: e.target.value }))}
              onKeyDown={handleNewTaskKeyDown}
            />
          </div>
          <div className={styles.taskDate}>
            <DayPicker
              date={newTask.date}
              onDateChange={(d) => setNewTask((p) => ({ ...p, date: d }))}
              label=""
              showIcon={false}
              disabled={isCreatingTask}
              className={DAY_PICKER_CLASS}
            />
          </div>
          <div className={styles.taskStaff}>
            <Select
              options={staffOptions}
              value={newTask.staff}
              onChange={(v) => setNewTask((p) => ({ ...p, staff: v }))}
              disabled={isCreatingTask}
              placeholder="Сотрудник"
              size="sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
