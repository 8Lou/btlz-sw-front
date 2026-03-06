export enum UnitStatusType {
  QUEUE = 'queue',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  DONE = 'done',
  FAILED = 'failed',
}

export interface StatusData {
  client_id: number;
  sku: string;
  status: UnitStatusType;
  calc_id?: string;
  params?: Record<string, unknown>;
}

export interface UnitStatus {
  status: UnitStatusType;
  calcId?: string;
  params?: Record<string, unknown>;
}

export interface QueueStatus {
  queue_count: number;
  processing_count: number;
}

export interface ActiveLocks {
  sku: number;
  status: UnitStatusType;
}
