import type { ColumnDef } from '@tanstack/react-table';
import type { SectionConfig } from '@/shared/ui/section-bar-table';
import {
  createSectionBarColumnDef,
  getSectionBarColumnId,
  type CreateSectionBarColumnOptions,
} from '@/shared/ui/section-bar-table';

//  Блок таблицы планирования может быть:
// - без section — только колонки, всегда видны
// - с section — колонки + вертикальный бар
export interface PlanningTableBlock<TRow = unknown> {
  // id блока совпадает с section.id, если есть section
  id: string;
  section?: SectionConfig;
  columns: ColumnDef<TRow>[];
}

export function composeColumns<TRow>(blocks: PlanningTableBlock<TRow>[]): ColumnDef<TRow>[] {
  return blocks.flatMap((b) => b.columns);
}

function addBlockIdToColumns<TRow>(columns: ColumnDef<TRow>[], blockId: string): ColumnDef<TRow>[] {
  return columns.map((col) => {
    const base = { ...col, meta: { ...col.meta, blockId } };

    if ('columns' in col && Array.isArray(col.columns)) {
      return {
        ...base,
        columns: addBlockIdToColumns(col.columns as ColumnDef<TRow>[], blockId),
      };
    }

    return base;
  });
}

// Собирает колонки с вставкой колонки-бара перед каждым блоком, у которого есть section.
export function composeColumnsWithSectionBars<TRow>(
  blocks: PlanningTableBlock<TRow>[],
  state: {
    expandedSections: Record<string, boolean>;
    onExpandedSectionsChange: (next: Record<string, boolean>) => void;
  },
  sectionBarOptions?: CreateSectionBarColumnOptions,
): ColumnDef<TRow>[] {
  const result: ColumnDef<TRow>[] = [];

  for (const block of blocks) {
    if (block.section) {
      const section = block.section;

      result.push(
        createSectionBarColumnDef<TRow>(
          section,
          {
            isExpanded: state.expandedSections[section.id] ?? true,
            onToggle: () => {
              state.onExpandedSectionsChange({
                ...state.expandedSections,
                [section.id]: !(state.expandedSections[section.id] ?? true),
              });
            },
          },
          undefined,
          sectionBarOptions,
        ),
      );
    }

    result.push(...addBlockIdToColumns(block.columns, block.id));
  }

  return result;
}

// Собирает секции только из блоков с section(для видимости колонок)
export function composeSections<TRow>(blocks: PlanningTableBlock<TRow>[]): SectionConfig[] {
  return blocks.map((b) => b.section).filter((s): s is SectionConfig => s != null);
}

//  Блок строк: одна часть таблицы по строкам (например, группа товаров).
//  Порядок блоков = порядок отображения групп строк.
export interface PlanningRowBlock<TRow = unknown> {
  id: string;
  label?: string;
  // Какие строки входят в этот блок
  getRows: (allRows: TRow[]) => TRow[];
}

// Собирает строки по блокам: сначала строки 1,2го и тд
export function composeRowsByBlocks<TRow>(
  rowBlocks: PlanningRowBlock<TRow>[],
  allRows: TRow[],
): TRow[] {
  if (rowBlocks.length === 0) return allRows;

  return rowBlocks.flatMap((b) => b.getRows(allRows));
}

export { getSectionBarColumnId };
