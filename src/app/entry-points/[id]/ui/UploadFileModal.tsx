'use client';

import { useState } from 'react';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';

interface UploadFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (name: string) => void;
}

export default function UploadFileModal({ isOpen, onClose, onUpload }: UploadFileModalProps) {
  const [name, setName] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  const handleSubmit = () => {
    if (!name.trim()) return;
    onUpload(name.trim());
    setName('');
    onClose();
  };

  const headerButtons = (
    <div className="flex gap-2">
      <Button size="md" variant="primary" onClick={handleSubmit} disabled={!name.trim()}>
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
      <div className="p-6">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Введите название"
          className="w-full h-10 px-3 border border-gray-300 rounded-md text-sm placeholder:text-gray-400 focus:outline-none focus:border-primary-500"
        />

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
          }}
          style={{
            marginTop: 16,
            border: `1px dashed ${isDragOver ? 'var(--color-primary-500)' : 'var(--color-gray-300)'}`,
            background: 'var(--color-gray-50)',
            borderRadius: 12,
            height: 280,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            color: 'var(--color-gray-600)',
            fontSize: 14,
          }}
        >
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <span>
            Перетащите файл в данную область или{' '}
            <span style={{ color: 'var(--color-primary-500)', cursor: 'pointer' }}>загрузите</span>
          </span>
        </div>
      </div>
    </Modal>
  );
}
