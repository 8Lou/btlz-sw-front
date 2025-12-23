import React, { useCallback, useMemo } from 'react';
import Popover from '@/shared/ui/popover/Popover';
import { UserRow } from '@/app/settings/types/types';
import { RoleDropdown } from './RoleDropdown';
import styles from './UsersAndRoles.module.scss';

export type RoleCellWrapperProps = {
  row: UserRow;
  openPopovers: Record<string, boolean>;
  onToggle: (key: string) => void;
  onClose: (key: string) => void;
  handleRoleChange: (userId: string, newRole: UserRow['role']) => void;
  getRoleClassName: (role: UserRow['role']) => string;
  getRoleLabel: (role: UserRow['role']) => string;
};

export const RoleCellWrapper = React.memo(
  ({
    row,
    openPopovers,
    // TODO wait full version role model
    // onToggle,
    onClose,
    handleRoleChange,
    getRoleClassName,
    getRoleLabel,
  }: RoleCellWrapperProps) => {
    const popoverKey = `${row.id}-role`;
    const isOpen = openPopovers[popoverKey] || false;

    const handleRoleChangeCallback = useCallback(
      (role: UserRow['role']) => {
        handleRoleChange(row.id, role);
      },
      [row.id, handleRoleChange],
    );

    const handleClose = useCallback(() => {
      onClose(popoverKey);
    }, [popoverKey, onClose]);

    // TODO wait full version role model
    // const handleToggle = useCallback(() => {
    //   onToggle(popoverKey);
    // }, [popoverKey, onToggle]);

    const content = useMemo(
      () => (
        <RoleDropdown
          currentRole={row.role}
          onRoleChange={handleRoleChangeCallback}
          onClose={handleClose}
        />
      ),
      [row.role, handleRoleChangeCallback, handleClose],
    );

    return (
      <Popover
        isOpen={isOpen}
        onClose={handleClose}
        position="bottom"
        offset={17}
        content={content}
      >
        <div
          className={styles.roleContainer}
          // TODO wait full version role model
          // onClick={handleToggle}
        >
          <div className={`${styles.roleBadge} ${getRoleClassName(row.role)}`}>
            {getRoleLabel(row.role)}
          </div>
          {/*TODO wait full version role model*/}
          {/*<ChevronDownIcon width={26} height={26} color="#99A1B7" />*/}
        </div>
      </Popover>
    );
  },
);

RoleCellWrapper.displayName = 'RoleCellWrapper';

