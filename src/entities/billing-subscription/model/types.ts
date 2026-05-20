export type CancelReason =
  | 'too_expensive'
  | 'found_alternative'
  | 'rarely_used'
  | 'switching_to_invoice'
  | 'other';

export interface CancelSubscriptionPayload {
  cabinet_id: string;
  reason: CancelReason;
  comment?: string;
}

export const CANCEL_REASON_VALUES: readonly CancelReason[] = [
  'too_expensive',
  'found_alternative',
  'rarely_used',
  'switching_to_invoice',
  'other',
] as const;
