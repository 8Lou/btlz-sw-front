import { createColumnHelper } from '@tanstack/react-table';
import { ChecklistRow } from '@/app/checklist/[id]/model/ChecklistRow';

export const columnHelper = createColumnHelper<ChecklistRow>();
