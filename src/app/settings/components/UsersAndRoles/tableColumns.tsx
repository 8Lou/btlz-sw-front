import React, { useEffect, useRef, useState } from 'react';
import { SimpleTableColumn } from '@/shared/ui/simple-table/SimpleTable';
import { UserRow } from '../../mocks/mockUsersData';
import Avatar from '@/shared/ui/avatar/Avatar';
import Popover from '@/shared/ui/popover/Popover';
import ChevronDownIcon from '@/public/images/icons/ChevronDownIcon';
import styles from './UsersAndRoles.module.scss';
import { DropdownMenu } from './DropdownMenu';
import { RoleDropdown } from './RoleDropdown';
import TrashIcon03 from '@/public/images/icons/TrashIcon03';

type DropdownColumnKey = 'cabinets' | 'sections' | 'sku';

export interface TableColumnsParams {
  openPopovers: Record<string, boolean>;
  setOpenPopovers: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  formatDisplayValue: (values: string[], maxVisible?: number) => string;
  getRoleClassName: (role: UserRow['role']) => string;
  handleCabinetsChange: (userId: string, newCabinets: string[]) => void;
  handleSectionsChange: (userId: string, newSections: string[]) => void;
  handleSKUChange: (userId: string, newSKU: string[]) => void;
  handleRoleChange: (userId: string, newRole: UserRow['role']) => void;
  handleDelete: (userId: string) => void;
  allCabinets: string[];
  allSections: string[];
  allSKU: string[];
}

export const createTableColumns = ({
  openPopovers,
  setOpenPopovers,
  formatDisplayValue,
  getRoleClassName,
  handleCabinetsChange,
  handleSectionsChange,
  handleSKUChange,
  handleRoleChange,
  handleDelete,
  allCabinets,
  allSections,
  allSKU,
}: TableColumnsParams): SimpleTableColumn<UserRow>[] => {
  type DropdownCellProps = {
    popoverKey: string;
    selectedValues: string[];
    options: string[];
    placeholder: string;
    onChange: (values: string[]) => void;
    selectVisible?: boolean;
  };

  //TODO fix propsdrilling => selectVisible?
  const DropdownCell = ({
    popoverKey,
    selectedValues,
    options,
    placeholder,
    onChange,
    selectVisible
  }: DropdownCellProps) => {
    const isOpen = openPopovers[popoverKey] || false;
    const triggerRef = useRef<HTMLDivElement>(null);
    const [popoverWidth, setPopoverWidth] = useState<number | undefined>(undefined);

    useEffect(() => {
      if (isOpen && triggerRef.current) {
        setPopoverWidth(triggerRef.current.offsetWidth);
      }
    }, [isOpen]);

    return (
      <Popover
        isOpen={isOpen}
        onClose={() => {
          setOpenPopovers((prev) => ({ ...prev, [popoverKey]: false }));
        }}
        position="bottom"
        offset={17}
        content={
          <div style={popoverWidth ? { width: `${popoverWidth}px` } : undefined}>
            <DropdownMenu
              options={options}
              selectedValues={selectedValues}
              onApply={onChange}
              onReset={() => onChange([])}
              searchPlaceholder={placeholder}
              selectVisible={selectVisible}
              onClose={() => {
                setOpenPopovers((prev) => ({ ...prev, [popoverKey]: false }));
              }}
            />
          </div>
        }
      >
        <div
          ref={triggerRef}
          className={styles.dropdownTriggerWrapper}
          onClick={() => {
            setOpenPopovers((prev) => ({ ...prev, [popoverKey]: !prev[popoverKey] }));
          }}
        >
          <div className={styles.dropdownTrigger}>{formatDisplayValue(selectedValues)}</div>
        </div>
      </Popover>
    );
  };

  type DropdownColumnConfig = {
    key: DropdownColumnKey;
    title: string;
    options: string[];
    placeholder: string;
    onChange: (userId: string, values: string[]) => void;
    width?: string;
    selectVisible?: boolean;
  };

  const createDropdownColumn = ({
    key,
    title,
    options,
    placeholder,
    onChange,
    width = '329px',
    selectVisible
  }: DropdownColumnConfig): SimpleTableColumn<UserRow> => ({
    key,
    title,
    sortable: true,
    width,
    align: 'left',
    sortAccessor: (row: UserRow) => row[key].join(', ').toLowerCase(),
    cellClassName: (row: UserRow) => {
      const popoverKey = `${row.id}-${key}`;
      return openPopovers[popoverKey] ? styles.cellActive : undefined;
    },
    render: (row: UserRow) => (
      <DropdownCell
        popoverKey={`${row.id}-${key}`}
        selectedValues={row[key]}
        options={options}
        placeholder={placeholder}
        onChange={(values) => onChange(row.id, values)}
        selectVisible={selectVisible}
      />
    ),
  });

  return [
    {
      key: 'name',
      title: 'Имя и email',
      sortable: true,
      width: '329px',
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
    createDropdownColumn({
      key: 'cabinets',
      title: 'Кабинеты',
      options: allCabinets,
      placeholder: 'Поиск кабинета',
      onChange: handleCabinetsChange,
    }),
    createDropdownColumn({
      key: 'sections',
      title: 'Разделы',
      options: allSections,
      placeholder: 'Поиск раздела',
      onChange: handleSectionsChange,
    }),
    createDropdownColumn({
      key: 'sku',
      title: 'SKU',
      options: allSKU,
      placeholder: 'Поиск SKU',
      onChange: handleSKUChange,
      selectVisible: true,
    }),
    {
      key: 'role',
      title: 'Роль',
      sortable: true,
      width: '200px',
      align: 'left',
      sortAccessor: (row: UserRow) => row.role.toLowerCase(),
      cellClassName: (row: UserRow) => {
        const popoverKey = `${row.id}-role`;
        return openPopovers[popoverKey] ? styles.cellActive : undefined;
      },
      render: (row: UserRow) => {
        const popoverKey = `${row.id}-role`;
        const isOpen = openPopovers[popoverKey] || false;
        return (
          <Popover
            isOpen={isOpen}
            onClose={() => {
              setOpenPopovers((prev) => ({ ...prev, [popoverKey]: false }));
            }}
            position="bottom"
            offset={17}
            content={
              <RoleDropdown
                currentRole={row.role}
                onRoleChange={(role) => handleRoleChange(row.id, role)}
                onClose={() => {
                  setOpenPopovers((prev) => ({ ...prev, [popoverKey]: false }));
                }}
              />
            }
          >
            <div
              className={styles.roleContainer}
              onClick={() => {
                setOpenPopovers((prev) => ({ ...prev, [popoverKey]: !prev[popoverKey] }));
              }}
            >
              <div className={`${styles.roleBadge} ${getRoleClassName(row.role)}`}>
                {row.role}
              </div>
              <ChevronDownIcon width={26} height={26} color="#99A1B7" />
            </div>
          </Popover>
        );
      },
    },
    {
      key: 'actions',
      title: 'Действия',
      width: '89px',
      align: 'center',
      render: (row: UserRow) => (
        <div className={styles.actionsCell}>
          <button
            onClick={() => handleDelete(row.id)}
            disabled={!row.canDelete}
            className={styles.deleteButton}
          >
            <TrashIcon03 color={row.canDelete ? '#99A1B7' : '#DBDFE9'} />
          </button>
        </div>
      ),
    },
  ];
};

