import { Role } from '@/app/settings/types/types';

export const getRoleLabel = (role: Role) => {
  switch (role) {
    case Role.Owner:
      return 'Владелец';
    case Role.Admin:
      return 'Администратор';
    default:
      return role;
  }
};
