import type { RowData, Cell, Table, Row } from '@tanstack/react-table';
import type { CSSProperties } from 'react';
import type { MonthlyPlanningTotals } from '@/app/planning/month/[id]/model/MonthlyPlanningTotals';

declare module '@tanstack/table-core' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface TableMeta<TData extends RowData> {
    totals?: MonthlyPlanningTotals;
    onTagsChange?: () => void;
    /** Превью (картинка и подпись) для ячейки заголовка, например закреплённой колонки (сейчас есть в checklist). */
    headerThumbnail?: { imageUrl?: string; alt: string };
    ctrRsAutoBadge?: string;
    ctrAutoBadge?: string;
    ctrSearchAutoBadge?: string;
    ctrManualBadge?: string;
    ctrRsManualBadge?: string;
    ctrSearchManualBadge?: string;
    maxCpcBadge?: string;
    summary?: TData;
  }
  interface ColumnMeta<TData extends RowData, TValue> {
    /** Текст заголовка колонки. Нужен, если header это шаблон. */
    isSectionBar?: boolean;
    headerText?: string;
    thClassName?: string;
    thStyles?: ((table: Table<TData>) => CSSProperties) | CSSProperties;
    tdClassName?: string | ((data: TData) => string);
    tdStyles?: (data: TData, table: Table<TData>, row: Row<TData>) => CSSProperties;
    /**
     * Подсказка для заголовка колонки. Если `tooltipText` равен `true`, то будет отображаться только индикатор подсказки - если необходима создать собственное оформление подсказки.
     * TODO: Исправить именнование, так как в tooltipText семантически ожидается string
     */
    tooltipText?: string | boolean | ReactElement;
    tooltipTextInteractable?: boolean;
    isSeparator?: boolean;
    isEditable?: boolean;
    fieldName?: string;
    /** Парсер строки в значение. Используется для вставки (Ctrl+V) в редактируемые ячейки. */
    parseValue?: (text: string) => number | null;
    getExportValue?: (cell: Cell<TData, TValue>) => string;
    disableCellSelection?: boolean;
    /** Не начинать выделение ячейки мышью вся ячейка кликабельна только для контрола */
    disableMouseCellSelection?: boolean;
    blockId?: string;
    headerLabel?: string;
    /** Отображать ли иконку сортировки. Сортировка доступа даже если иконка скрыта. TODO: скорее всего, нужно будет отказаться от такого подхода */
    showSortIcon?: boolean;
    /** Контент заголовка на всю высоту ячейки (двухстрочные кастомные header) */
    headerCellStretch?: boolean;
    /** Делает колонку "резиновой" в grid-таблице (minmax(0, 1fr)) */
    isFluid?: boolean;
    /** Скрыть ячейку заголовка этой колонки (не рендерить th) */
    hideHeader?: boolean;
    /** Растянуть ячейку заголовка на все grid-строки thead (для групп со скрытыми подзаголовками) */
    spanAllRows?: boolean;
    /** Растянуть ячейку тела таблицы на все строки grid-tbody (аналог isSectionBar, но для контентных колонок) */
    spanAllRowsInBody?: boolean;
    /** Пустая колонка-зазор между блоками таблицы (без левой границы у самой колонки) */
    isBlockGap?: boolean;
  }
}
