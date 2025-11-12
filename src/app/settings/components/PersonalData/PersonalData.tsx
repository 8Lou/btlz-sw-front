'use client';

import React, { useState, useRef } from 'react';
import Input from '@/shared/ui/input/Input';
import styles from './PersonalData.module.scss';
import DownloadIcon from '@/public/images/icons/DownloadIcon';

interface PersonalDataProps {
  initialName?: string;
  initialEmail?: string;
  initialPhoto?: string;
  onNameChange?: (name: string) => void;
  onEmailChange?: (email: string) => void;
  onPhotoChange?: (file: File | null) => void;
}

export default function PersonalData({
  initialName = 'Константин',
  initialEmail = 'kostya88@mail.ru',
  initialPhoto,
  onNameChange,
  onEmailChange,
  onPhotoChange,
}: PersonalDataProps) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [photoPreview, setPhotoPreview] = useState<string | null>(initialPhoto || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setName(value);
    onNameChange?.(value);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    onEmailChange?.(value);
  };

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

  return (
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
                <img src={photoPreview} alt="Preview" />
              </div>
            ) : (
              <div className={styles.photoPlaceholder}>
                <DownloadIcon/>
                <span className={styles.photoText}>Фото</span>
              </div>
            )}
          </div>
        </div>
        <div className={styles.fieldsRow}>
          <div className={styles.field}>
            <Input
              label="Имя"
              value={name}
              onChange={handleNameChange}
              type="text"
            />
          </div>
          <div className={styles.field}>
            <Input
              label="Email"
              value={email}
              onChange={handleEmailChange}
              type="email"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

