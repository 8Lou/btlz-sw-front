'use client';

import React, { useEffect, useState } from 'react';
import Checkbox from '@/shared/ui/checkbox/Checkbox';
import { Role, UserRow } from '@/app/settings/types/types';
import styles from './UsersAndRoles.module.scss';
import Button from '@/shared/ui/button/Button';
import { getRoleLabel } from '@/utils/getRoleLabel';

export const RoleDropdown = ({
  currentRole,
  onRoleChange,
  onClose,
}: {
  currentRole: UserRow['role'];
  onRoleChange: (role: UserRow['role']) => void;
  onClose?: () => void;
}) => {
  const roles: UserRow['role'][] = [Role.Owner, Role.Admin];
  const [tempRole, setTempRole] = useState<UserRow['role']>(currentRole);

  useEffect(() => {
    setTempRole(currentRole);
  }, [currentRole]);

  const handleApply = () => {
    onRoleChange(tempRole);
    onClose?.();
  };

  return (
    <div className={styles.roleDropdown}>
      {roles.map((role) => (
        <div key={role} className={styles.roleOption} onClick={() => setTempRole(role)}>
          <Checkbox size="sm" checked={tempRole === role} onChange={() => setTempRole(role)} />
          <span className={styles.roleText}>{getRoleLabel(role)}</span>
        </div>
      ))}
      <div className={styles.dropdownFooter}>
        <Button onClick={handleApply} variant="primary">
          Применить
        </Button>
      </div>
    </div>
  );
};

