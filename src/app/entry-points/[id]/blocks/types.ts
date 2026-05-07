import type { ColumnDef, GroupColumnDef } from '@tanstack/react-table';
import type { EntryPointsRow } from '../model/entryPointsTypes';

export interface EntryPointsTableBlock {
  id: string;
  groupColumn: GroupColumnDef<EntryPointsRow>;
}

export const composeColumns = (blocks: EntryPointsTableBlock[]): ColumnDef<EntryPointsRow>[] =>
  blocks.map((block) => block.groupColumn);
