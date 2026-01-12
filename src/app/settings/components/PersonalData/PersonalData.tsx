'use client';

import React, { useState, useRef, useMemo, useCallback } from 'react';
import Image from 'next/image';
import Input from '@/shared/ui/input/Input';
import styles from './PersonalData.module.scss';
import DownloadIcon from '@/public/images/icons/DownloadIcon';
import Button from '@/shared/ui/button/Button';
import { useAuth } from '@/contexts/AuthContext';
import SimpleTable, { SimpleTableColumn } from '@/shared/ui/simple-table/SimpleTable';
import { Role, UserRow } from '@/app/settings/types/types';
import { getRoleLabel } from '@/utils/getRoleLabel';
import { useTableSort } from '@/hooks/useTableSort';
import { formatDisplayValue } from '@/utils/format';
import { sortTableData } from '@/utils/sortTableData';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';

interface PersonalDataProps {
  initialName?: string;
  initialEmail?: string;
  initialPhoto?: string;
  onNameChange?: (name: string) => void;
  onEmailChange?: (email: string) => void;
  onPhotoChange?: (file: File | null) => void;
  users: UserRow[];
  setUsers: React.Dispatch<React.SetStateAction<UserRow[]>>;
}

export default function PersonalData({
  initialPhoto,
  onPhotoChange,
  users,
}: PersonalDataProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [photoPreview, setPhotoPreview] = useState<string | null>(initialPhoto || null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { sortKey, sortDirection, handleSort } = useTableSort();

  const handleInDevelopment = useCallback(() => {
    showToast('Функция в разработке', ToastType.Warning);
  }, [showToast]);

  const getRoleClassName = useCallback((role: UserRow['role']) => {
    switch (role) {
      case Role.Owner:
        return styles.roleOwner;
      case Role.Admin:
        return styles.roleAdmin;
      default:
        return '';
    }
  }, []);

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      onPhotoChange?.(file);
    }
  };

  const columns: SimpleTableColumn<UserRow>[] = useMemo(
    () => [
      {
        key: 'role',
        title: 'Роль',
        sortable: true,
        width: '200px',
        align: 'left',
        sortAccessor: (row: UserRow) => row.role.toLowerCase(),
        render: (row: UserRow) => (
          <div className={styles.fieldWrapper}>
            <div className={getRoleClassName(row.role)}>
              {getRoleLabel(row.role)}
            </div>
          </div>
        ),
      },
      {
        key: 'mp',
        title: 'МП',
        sortable: true,
        width: '156px',
        align: 'left',
        sortAccessor: () => 'Wildberries',
        render: () => <div>Wildberries</div>,
      },
      {
        key: 'cabinets',
        title: 'Юр. лица',
        sortable: true,
        width: '370px',
        align: 'left',
        sortAccessor: (row: UserRow) => {
          const values = Array.isArray(row.cabinets) ? row.cabinets : [];
          return values.join(', ').toLowerCase();
        },
        render: (row: UserRow) => {
          const cabinets = Array.isArray(row.cabinets) ? row.cabinets : [];
          const cabinetNames = cabinets.map((c) => c.name);
          const label = formatDisplayValue(cabinetNames);
          return <div>{label}</div>;
        },
      },
    ],
    [getRoleClassName],
  );

  const sortedUsers = useMemo(
    () => sortTableData(users, columns, sortKey, sortDirection),
    [users, sortKey, sortDirection, columns],
  );

  return (
    <div>
      <div className={styles.container}>
        <h2 className={styles.title}>Персональные данные</h2>
        <div className={styles.content}>
          <div className={styles.photoSection}>
            <div className={styles.photoUpload} onClick={handlePhotoClick}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className={styles.fileInput}
              />
              {photoPreview ? (
                <div className={styles.photoPreview}>
                  <Image src={photoPreview} alt="Preview" width={200} height={200} unoptimized />
                </div>
              ) : (
                <div className={styles.photoPlaceholder}>
                  <DownloadIcon/>
                  <span className={styles.photoText}>Фото</span>
                </div>
              )}
            </div>
          </div>
          <div className={styles.formContainer}>
            <div className={styles.personalDataContainer}>
              <div className={styles.personalData}>
                <Input
                  label="Имя"
                  value={user?.name}
                  onChange={handleInDevelopment}
                  type="text"
                />
              </div>
              <div className={styles.personalData}>
                <Input
                  label="Email"
                  value={user?.email}
                  onChange={handleInDevelopment}
                  type="email"
                />
              </div>
            </div>
            <div className={styles.saveDataContainer}>
              <Button size={'md'} onClick={handleInDevelopment} variant={'primary'}>
                Сохранить
              </Button>
              <Button size={'md'} onClick={handleInDevelopment} variant={'outline'}>
                Отменить
              </Button>
            </div>
          </div>
        </div>
      </div>
      <SimpleTable<UserRow>
        columns={columns}
        data={sortedUsers}
        sortKey={sortKey}
        sortDirection={sortDirection}
        onSort={handleSort}
        rowKey={(row) => row.id}
      />
    </div>

  );
}

