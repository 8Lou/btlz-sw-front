import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RoleDropdown } from './RoleDropdown';
import { Role } from '@/app/settings/types/types';

describe('RoleDropdown', () => {
  it('calls onRoleChange with selected role when applying', async () => {
    const user = userEvent.setup();
    const onRoleChange = jest.fn();

    render(<RoleDropdown currentRole={Role.Owner} onRoleChange={onRoleChange} />);

    await user.click(screen.getByText('Администратор'));
    await user.click(screen.getByRole('button', { name: 'Применить' }));

    expect(onRoleChange).toHaveBeenCalledWith(Role.Admin);
  });
});


