import type { User } from '@/shared/types/types';

export type MeResponse = {
  data: User;
  message?: string;
  success?: boolean;
};

export type PatchMePayload = {
  name?: string;
};

export type EmailChangePayload = {
  email: string;
};
