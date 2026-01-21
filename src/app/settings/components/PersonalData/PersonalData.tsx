'use client';

import React, { useEffect, useMemo, useCallback, useState } from 'react';
import Input from '@/shared/ui/input/Input';
import styles from './PersonalData.module.scss';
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
import { patchMe, requestEmailChange } from '@/api/api';
import { ResponseMessage } from '@/shared/types/types';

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
  //TODO: return this when file storage is added to the dev server
  // initialPhoto,
  // onPhotoChange,
  users,
}: PersonalDataProps) {
  const { user, refreshUser, updateUser } = useAuth();
  const { showToast } = useToast();
  //TODO: return this when file storage is added to the dev server
  // const [photoPreview, setPhotoPreview] = useState<string | null>(initialPhoto || null);
  // const fileInputRef = useRef<HTMLInputElement>(null);
  const { sortKey, sortDirection, handleSort } = useTableSort();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
  }, [user?.name, user?.email]);

  const handleSave = useCallback(async () => {
    if (!user) return;
    const nextName = name.trim();
    const nextEmail = email.trim();
    const hasNameChange = Boolean(nextName) && nextName !== user.name;
    const hasEmailChange = Boolean(nextEmail) && nextEmail !== user.email;

    if (!hasNameChange && !hasEmailChange) return;

    setIsSaving(true);
    try {
      let didShowToast = false;
      let shouldRefreshUser = false;

      if (hasNameChange) {
        const res = await patchMe<unknown>({ name: nextName });
        const resUser =
          res && typeof res === 'object' && 'data' in res ? (res as { data: typeof user }).data : null;
        if (resUser) {
          updateUser(resUser);
        } else {
          updateUser({ name: nextName });
          shouldRefreshUser = true;
        }
        showToast('Имя обновлено', ToastType.Access);
        didShowToast = true;
      }

      if (hasEmailChange) {
        const res = await requestEmailChange<ResponseMessage>({ email: nextEmail });
        if (res?.message) {
          showToast(res.message, ToastType.Warning);
          didShowToast = true;
        }
      }

      if (shouldRefreshUser) {
        await refreshUser();
      }
      if (!didShowToast) {
        showToast('Данные сохранены', ToastType.Access);
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Не удалось сохранить данные';
      showToast(message, ToastType.Error);
    } finally {
      setIsSaving(false);
    }
  }, [email, name, refreshUser, showToast, updateUser, user]);

  const handleCancel = useCallback(async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const refreshed = await refreshUser();
      setName(refreshed?.name || user?.name || '');
      setEmail(refreshed?.email || user?.email || '');
    } finally {
      setIsSaving(false);
    }
  }, [isSaving, refreshUser, user?.email, user?.name]);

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

  //TODO: return this when file storage is added to the dev server
  // const handlePhotoClick = () => {
  //   fileInputRef.current?.click();
  // };
  // const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const file = e.target.files?.[0];
  //   if (file) {
  //     const reader = new FileReader();
  //     reader.onloadend = () => {
  //       setPhotoPreview(reader.result as string);
  //     };
  //     reader.readAsDataURL(file);
  //     onPhotoChange?.(file);
  //   }
  // };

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
          {/*TODO: return this when file storage is added to the dev server*/}
          {/*<div className={styles.photoSection}>*/}
          {/*  <div className={styles.photoUpload} onClick={handlePhotoClick}>*/}
          {/*    <input*/}
          {/*      ref={fileInputRef}*/}
          {/*      type="file"*/}
          {/*      accept="image/*"*/}
          {/*      onChange={handlePhotoChange}*/}
          {/*      className={styles.fileInput}*/}
          {/*    />*/}
          {/*    {photoPreview ? (*/}
          {/*      <div className={styles.photoPreview}>*/}
          {/*        <Image src={photoPreview} alt="Preview" width={200} height={200} unoptimized />*/}
          {/*      </div>*/}
          {/*    ) : (*/}
          {/*      <div className={styles.photoPlaceholder}>*/}
          {/*        <DownloadIcon/>*/}
          {/*        <span className={styles.photoText}>Фото</span>*/}
          {/*      </div>*/}
          {/*    )}*/}
          {/*  </div>*/}
          {/*</div>*/}
          <div className={styles.formContainer}>
            <div className={styles.personalDataContainer}>
              <div className={styles.personalData}>
                <Input
                  label="Имя"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  type="text"
                />
              </div>
              <div className={styles.personalData}>
                <Input
                  label="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                />
              </div>
            </div>
            <div className={styles.saveDataContainer}>
              <Button size={'md'} onClick={handleSave} variant={'primary'} disabled={isSaving}>
                Сохранить
              </Button>
              <Button size={'md'} onClick={handleCancel} variant={'outline'} disabled={isSaving}>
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

