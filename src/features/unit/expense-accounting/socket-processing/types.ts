export enum UnitStatusType {
  QUEUE = 'queue',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  DONE = 'done',
  FAILED = 'failed',
  SKIPPED = 'skipped',
}

export interface StatusData {
  clientId: number;
  sku: string;
  status: UnitStatusType;
  calcId?: string;
  date?: string;
  unitData?: Record<string, unknown> | null;
  errors?: UnitCalcError[];
}

export interface UnitCalcError {
  message: string;
  code?: string;
  date?: string;
  field?: string;
  sku?: string;
}

export interface UnitStatus {
  status: UnitStatusType;
  calcId?: string;
  date?: string;
  unitData?: Record<string, unknown> | null;
  errors?: UnitCalcError[];
}

export interface QueueStatus {
  queue_count: number;
  processing_count: number;
}

export interface ActiveLocks {
  sku: number;
  status: UnitStatusType;
}
