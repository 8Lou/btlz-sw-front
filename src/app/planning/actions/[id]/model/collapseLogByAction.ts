// Сворачивает лог закрытых задач по (nmId, actionId, clusterScope), чтобы
// одна и та же задача с несколькими циклами/закрытиями занимала в UI одну
//
// Группа — последовательность закрытых задач одного действия по одной
// карточке. Внутри группы строки сортируются по statusSince DESC (свежее
// сверху). Header = самая свежая запись, обогащённая `_logGroup`.
import type { ActionPlanRow } from './action-plan.types';

// (nmId, actionId, clusterScope) — естественный ключ задачи. cycle в
// ключ НЕ входит: каждый цикл = отдельная задача-под-этим-ключом, именно
// их мы и сворачиваем в одну сводную строку.
function groupKey(r: ActionPlanRow): string {
  return `${r.nmId}:${r.actionId}:${r.clusterScope ?? ''}`;
}

export function collapseLogByAction(
  rows: ActionPlanRow[],
  expanded: ReadonlySet<string>,
  statusSince: Record<string, string>,
): ActionPlanRow[] {
  if (rows.length === 0) return rows;

  // 1. Группируем, сохраняя порядок первого вхождения.
  const buckets = new Map<string, ActionPlanRow[]>();

  for (const r of rows) {
    const key = groupKey(r);
    const list = buckets.get(key);

    if (list) list.push(r);
    else buckets.set(key, [r]);
  }

  // 2. Внутри группы — DESC по statusSince (новее сверху).
  for (const list of buckets.values()) {
    list.sort((a, b) => {
      const ta = new Date(statusSince[a.id] ?? 0).getTime();
      const tb = new Date(statusSince[b.id] ?? 0).getTime();

      return tb - ta;
    });
  }

  // 3. Собираем плоский результат.
  // - 1 запись → как есть (без _logGroup).
  // - 2+ записей:
  //     header = самая свежая, с _logGroup={key, size: N}.
  //     при expanded — после header добавляем остальные записи (без _logGroup).
  const out: ActionPlanRow[] = [];

  for (const [key, list] of buckets) {
    if (list.length === 1) {
      out.push(list[0]);
      continue;
    }

    const [head, ...rest] = list;

    out.push({ ...head, _logGroup: { key, role: 'header', size: list.length } });

    if (expanded.has(key)) {
      for (const r of rest) {
        out.push({ ...r, _logGroup: { key, role: 'child' } });
      }
    }
  }

  return out;
}
