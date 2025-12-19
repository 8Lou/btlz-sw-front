import React, { useCallback, useMemo } from 'react';
import clsx from 'clsx';
import { SimpleTableColumn } from '@/shared/ui/simple-table/SimpleTable';
import { Role, UserRow } from '@/app/settings/types/types';
import Avatar from '@/shared/ui/avatar/Avatar';
import Popover from '@/shared/ui/popover/Popover';
// TODO wait full version role model
// import ChevronDownIcon from '@/public/images/icons/ChevronDownIcon';
import styles from './UsersAndRoles.module.scss';
import { RoleDropdown } from './RoleDropdown';
import TrashIcon03 from '@/public/images/icons/TrashIcon03';
import { ChipsWithOverflow } from './ChipsWithOverflow';
import { DropdownMenu } from '@/shared/ui/dropdown-menu';
import { DropdownCell } from '@/shared/ui/dropdown-cell';

type DropdownColumnKey = 'cabinets' | 'sections' | 'sku' | 'mp';

type DropdownCellProps = {
  selectedValues: string[];
  options: string[];
  placeholder: string;
  onApply: (values: string[]) => void;
  selectVisible?: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  formatDisplayValue: (values: string[], maxVisible?: number) => string;
  popoverPosition?: 'top' | 'bottom' | 'left' | 'right';
  popoverOffset?: number;
  popoverAlign?: 'start' | 'center' | 'end';
  popoverOffsetX?: number;
  popoverOffsetY?: number;
  isActive?: boolean;
};

const DropdownCellInner = React.memo(
  ({
    selectedValues,
    options,
    placeholder,
    onApply,
    selectVisible,
    isOpen,
    onToggle,
    onClose,
    formatDisplayValue,
    popoverPosition,
    popoverOffset,
    popoverAlign,
    popoverOffsetX,
    popoverOffsetY,
    isActive,
  }: DropdownCellProps) => {
    const handleApply = useCallback(
      (values: string[]) => {
        onApply(values);
        onClose();
      },
      [onApply, onClose],
    );

    const content = useMemo(
      () => (
        <DropdownMenu
          options={options}
          selectedValues={selectedValues}
          onApply={handleApply}
          searchPlaceholder={placeholder}
          selectVisible={selectVisible}
          onClose={onClose}
        />
      ),
      [options, selectedValues, handleApply, placeholder, selectVisible, onClose],
    );

    return (
      <DropdownCell
        isOpen={isOpen}
        onClose={onClose}
        onToggle={onToggle}
        position={popoverPosition ?? 'bottom'}
        offset={popoverOffset ?? 17}
        align={popoverAlign}
        offsetX={popoverOffsetX}
        offsetY={popoverOffsetY}
        content={content}
        triggerClassName={styles.popoverTrigger}
        clickAreaClassName={styles.dropdownTriggerWrapper}
      >
        <div className={clsx(styles.dropdownTrigger, isActive && styles.cellActive)}>
          <ChipsWithOverflow
            values={selectedValues}
            emptyLabel={formatDisplayValue(selectedValues)}
            maxRows={2}
          />
        </div>
      </DropdownCell>
    );
  },
);

DropdownCellInner.displayName = 'DropdownCellInner';

export interface TableColumnsParams {
  openPopovers: Record<string, boolean>;
  handleTogglePopover: (key: string) => void;
  handleClosePopover: (key: string) => void;
  formatDisplayValue: (values: string[], maxVisible?: number) => string;
  getRoleClassName: (role: UserRow['role']) => string;
  getRoleLabel: (role: UserRow['role']) => string;
  handleCabinetsChange: (userId: string, newCabinets: string[]) => void;
  handleSectionsChange: (userId: string, newSections: string[]) => void;
  handleSKUChange: (userId: string, newSKU: string[]) => void;
  handleRoleChange: (userId: string, newRole: UserRow['role']) => void;
  handleDelete: (userId: string) => void;
  canDeleteRow: (row: UserRow) => boolean;
  allCabinets: string[];
  allSections: string[];
  allSKU: string[];
}

export const createTableColumns = ({
  openPopovers,
  handleTogglePopover,
  handleClosePopover,
  formatDisplayValue,
  getRoleClassName,
  getRoleLabel,
  handleCabinetsChange,
  // TODO wait full version role model
  // handleSectionsChange,
  // handleSKUChange,
  handleRoleChange,
  handleDelete,
  canDeleteRow,
  allCabinets,
  // TODO wait full version role model
  // allSections,
  // allSKU,
}: TableColumnsParams): SimpleTableColumn<UserRow>[] => {
  type DropdownColumnConfig = {
    key: DropdownColumnKey;
    title: string;
    options?: string[];
    placeholder?: string;
    onChange?: (userId: string, values: string[]) => void;
    width?: string;
    selectVisible?: boolean;
    sortable?: boolean;
    popoverPosition?: 'top' | 'bottom' | 'left' | 'right';
    popoverOffset?: number;
    popoverAlign?: 'start' | 'center' | 'end';
    popoverOffsetX?: number;
    popoverOffsetY?: number;
  };

  type RoleCellWrapperProps = {
    row: UserRow;
    openPopovers: Record<string, boolean>;
    onToggle: (key: string) => void;
    onClose: (key: string) => void;
    handleRoleChange: (userId: string, newRole: UserRow['role']) => void;
    getRoleClassName: (role: UserRow['role']) => string;
    getRoleLabel: (role: UserRow['role']) => string;
  };

  const RoleCellWrapper = React.memo(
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

  const createDropdownColumn = ({
    key,
    title,
    options,
    placeholder,
    onChange,
    width = '329px',
    selectVisible,
    sortable = true,
    popoverPosition,
    popoverOffset,
    popoverAlign,
    popoverOffsetX,
    popoverOffsetY,
  }: DropdownColumnConfig): SimpleTableColumn<UserRow> => ({
    key,
    title,
    sortable,
    width,
    align: 'left',
    sortAccessor: (row: UserRow) => {
      const values = (row[key] ?? []) as string[];
      return values.join(', ').toLowerCase();
    },
    render: (row: UserRow) => {
      if (!options || !placeholder || !onChange) {
        const values = (row[key] ?? []) as string[];
        return formatDisplayValue(values);
      }

      const popoverKey = `${row.id}-${key}`;
      const isActive = openPopovers[popoverKey] || false;

      return (
        <DropdownCellInner
          selectedValues={(row[key] ?? []) as string[]}
          options={options}
          placeholder={placeholder}
          onApply={(values) => onChange(row.id, values)}
          selectVisible={selectVisible}
          isOpen={isActive}
          onToggle={() => handleTogglePopover(popoverKey)}
          onClose={() => handleClosePopover(popoverKey)}
          formatDisplayValue={formatDisplayValue}
          popoverPosition={popoverPosition}
          popoverOffset={popoverOffset}
          popoverAlign={popoverAlign}
          popoverOffsetX={popoverOffsetX}
          popoverOffsetY={popoverOffsetY}
          isActive={isActive}
        />
      );
    },
  });

  return [
    {
      key: 'name',
      title: 'Имя и email',
      sortable: false,
      width: '252px',
      align: 'left',
      cellClassName: styles.nameColumnCell,
      sortAccessor: (row: UserRow) => row.name.toLowerCase(),
      render: (row: UserRow) => (
        <div className={styles.nameCell}>
          <Avatar name={row?.name || 'User'} size={36} variant="headerLarge" />
          <div className={styles.nameInfo}>
            <div className={styles.name}>{row.name}</div>
            <div className={styles.email}>{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'mp',
      title: 'МП',
      sortable: false,
      width: '156px',
      align: 'left',
      sortAccessor: () => 'Wildberries',
      render: () => (
        <div className={styles.dropdownTrigger}>
          <div className={styles.itemWrapper}>Wildberries</div>
        </div>
      ),
    },
    createDropdownColumn({
      key: 'cabinets',
      title: 'Юр. лица',
      sortable: true,
      width: '370px',
      options: allCabinets,
      placeholder: 'Поиск кабинета',
      onChange: handleCabinetsChange,
      popoverPosition: 'bottom',
      popoverAlign: 'end',
      popoverOffset: 10,
      popoverOffsetX: 150,
      popoverOffsetY: 0,
    }),
    // TODO wait full version role model
    // createDropdownColumn({
    //   key: 'sections',
    //   title: 'Разделы',
    //   options: allSections,
    //   placeholder: 'Поиск раздела',
    //   onChange: handleSectionsChange,
    // }),
    // createDropdownColumn({
    //   key: 'sku',
    //   title: 'SKU',
    //   options: allSKU,
    //   placeholder: 'Поиск SKU',
    //   onChange: handleSKUChange,
    //   selectVisible: true,
    // }),
    {
      key: 'role',
      title: 'Роль',
      sortable: true,
      width: '200px',
      align: 'left',
      sortAccessor: (row: UserRow) => row.role.toLowerCase(),
      // cellClassName: (row: UserRow) => {
      //   const popoverKey = `${row.id}-role`;
      //   return openPopovers[popoverKey] ? styles.cellActive : '';
      // },
      render: (row: UserRow) => (
        <RoleCellWrapper
          row={row}
          openPopovers={openPopovers}
          onToggle={handleTogglePopover}
          onClose={handleClosePopover}
          handleRoleChange={handleRoleChange}
          getRoleClassName={getRoleClassName}
          getRoleLabel={getRoleLabel}
        />
      ),
    },
    {
      key: 'actions',
      title: 'Действия',
      width: '137px',
      align: 'center',
      render: (row: UserRow) => (
        <div className={styles.actionsCell}>
          <button
            onClick={() => handleDelete(row.id)}
            className={styles.deleteButton}
            disabled={row.role === Role.Owner || !canDeleteRow(row)}
          >
            <TrashIcon03 color={'#99A1B7'} />
          </button>
        </div>
      ),
    },
  ];
};
