'use client';

import clsx from 'clsx';
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { LucideUpload } from '@/icons';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import styles from './UploadFileModal.module.scss';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (name: string) => void;
}

const UploadFileModal = ({ isOpen, onClose, onUpload }: Props) => {
  const [name, setName] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isSubmitDisabled = !name.trim();

  const handleSubmit = () => {
    const trimmed = name.trim();

    if (!trimmed) return;

    onUpload(trimmed);
    setName('');
    onClose();
  };

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => setName(event.target.value);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => setIsDragOver(false);

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer.files?.[0];

    if (file?.name) setName(file.name);
  };

  const handlePickFile = () => fileInputRef.current?.click();

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file?.name) setName(file.name);

    event.target.value = '';
  };

  const headerButtons = (
    <div className="flex gap-2">
      <Button size="md" variant="primary" onClick={handleSubmit} disabled={isSubmitDisabled}>
        Загрузить
      </Button>
      <Button size="md" variant="outline" onClick={onClose}>
        Отмена
      </Button>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Загрузка файла"
      size="md"
      additionalButtonsTop={headerButtons}
    >
      <div className={styles.body}>
        <input
          type="text"
          value={name}
          onChange={handleNameChange}
          placeholder="Введите название"
          className={styles.nameInput}
        />

        <div
          role="button"
          tabIndex={0}
          onClick={handlePickFile}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={clsx(styles.dropZone, isDragOver && styles.dropZoneActive)}
        >
          <LucideUpload size={36} />
          <span className={styles.dropZoneHint}>
            Перетащите файл в данную область или{' '}
            <span className={styles.dropZoneAccent}>загрузите</span>
          </span>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileInputChange}
            className={styles.hiddenFileInput}
          />
        </div>
      </div>
    </Modal>
  );
};

export default UploadFileModal;
