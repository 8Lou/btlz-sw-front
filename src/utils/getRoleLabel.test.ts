import { getRoleLabel } from '@/utils/getRoleLabel';
import { Role } from '@/app/settings/types/types';

describe('getRoleLabel', () => {
  it('returns "Владелец" for Role.Owner', () => {
    expect(getRoleLabel(Role.Owner)).toBe('Владелец');
  });

  it('returns "Администратор" for Role.Admin', () => {
    expect(getRoleLabel(Role.Admin)).toBe('Администратор');
  });
});


