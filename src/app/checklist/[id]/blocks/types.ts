import type { ColumnDef } from '@tanstack/react-table';
import type { SectionConfig } from '@/shared/ui/section-bar-table';
import {
  createSectionBarColumnDef,
  type CreateSectionBarColumnOptions,
} from '@/shared/ui/section-bar-table';

export interface ChecklistTableBlock<TRow = unknown> {
  id: string;
  fixed?: boolean;
  section?: SectionConfig;
  columns: ColumnDef<TRow>[];
}

export interface ChecklistRowBlock<TRow = unknown> {
  id: string;
  label?: string;
  getRows: (allRows: TRow[]) => TRow[];
}

export function composeColumns<TRow>(blocks: ChecklistTableBlock<TRow>[]): ColumnDef<TRow>[] {
  return blocks.flatMap((b) => b.columns);
}

export function composeColumnsWithSectionBars<TRow>(
  blocks: ChecklistTableBlock<TRow>[],
  state: {
    expandedSections: Record<string, boolean>;
    onExpandedSectionsChange: (next: Record<string, boolean>) => void;
  },
  sectionBarOptions?: CreateSectionBarColumnOptions,
): ColumnDef<TRow>[] {
  const { expandedSections, onExpandedSectionsChange } = state;

  const makeSectionBarCol = (section: SectionConfig): ColumnDef<TRow> => {
    const isExpanded = expandedSections[section.id] ?? true;
    const onToggle = () =>
      onExpandedSectionsChange({ ...expandedSections, [section.id]: !isExpanded });

    return createSectionBarColumnDef<TRow>(
      section,
      { isExpanded, onToggle },
      undefined,
      sectionBarOptions,
    );
  };

  return blocks.flatMap((block) =>
    block.section ? [makeSectionBarCol(block.section), ...block.columns] : block.columns,
  );
}

export function composeSections<TRow>(blocks: ChecklistTableBlock<TRow>[]): SectionConfig[] {
  return blocks.map((b) => b.section).filter((s): s is SectionConfig => s != null);
}

export function composePinnedColumns<TRow>(blocks: ChecklistTableBlock<TRow>[]): string[] {
  return blocks
    .filter((b) => b.fixed)
    .flatMap((b) => b.columns.map((c) => c.id ?? ''))
    .filter(Boolean);
}

export function composeRowsByBlocks<TRow>(
  rowBlocks: ChecklistRowBlock<TRow>[],
  allRows: TRow[],
): TRow[] {
  if (rowBlocks.length === 0) return allRows;

  return rowBlocks.flatMap((b) => b.getRows(allRows));
}
