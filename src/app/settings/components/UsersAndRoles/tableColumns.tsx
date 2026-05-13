import React from 'react';
import { SimpleTableColumn } from '@/shared/ui/simple-table/SimpleTable';
import { Role, UserRow, Cabinet } from '@/app/settings/types/types';
import Avatar from '@/shared/ui/avatar/Avatar';
import styles from './UsersAndRoles.module.scss';
import TrashIcon03 from '@/icons/TrashIcon03';
import { DropdownCellInner } from './DropdownCellInner';
import { RoleCellWrapper } from './RoleCellWrapper';

type DropdownColumnKey = 'cabinets';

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
  }: DropdownColumnConfig): SimpleTableColumn<UserRow> => {
    const popoverKeyBase = key;

    return {
      key,
      title,
      sortable,
      width,
      align: 'left',
      sortAccessor: (row: UserRow) => {
        if (key === 'cabinets') {
          const cabinets = (row[key] ?? []) as Cabinet[];
          const values = cabinets.map((c) => c.name);

          return values.join(', ').toLowerCase();
        }

        const values = (row[key] ?? []) as string[];

        return values.join(', ').toLowerCase();
      },
      cellClassName: (row: UserRow) => {
        const popoverKey = `${row.id}-${popoverKeyBase}`;
        const isActive = openPopovers[popoverKey] || false;

        return isActive ? styles.cellActive : undefined;
      },
      render: (row: UserRow) => {
        const getValues = () => {
          if (key === 'cabinets') {
            const cabinets = (row[key] ?? []) as Cabinet[];

            return cabinets.map((c) => c.name);
          }

          return (row[key] ?? []) as string[];
        };

        const values = getValues();

        if (!options || !placeholder || !onChange) {
          return formatDisplayValue(values);
        }

        const popoverKey = `${row.id}-${key}`;
        const isActive = openPopovers[popoverKey] || false;

        return (
          <DropdownCellInner
            selectedValues={values}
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
          />
        );
      },
    };
  };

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
            <TrashIcon03 color={'var(--color-gray-500)'} />
          </button>
        </div>
      ),
    },
  ];
};
