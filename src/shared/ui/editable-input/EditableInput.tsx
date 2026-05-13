'use client';

import React, { useState, useRef, useEffect } from 'react';
import CrossIcon from '@/icons/CrossIcon';
import PencilIcon from '@/icons/PencilIcon';
import AcceptIcon from '@/icons/AcceptIcon';

export interface EditableInputProps {
  value: string;
  onSave: (value: string) => void | Promise<void>;
  onCancel?: () => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

const EditableInput: React.FC<EditableInputProps> = ({
  value,
  onSave,
  onCancel,
  placeholder = '',
  className = '',
  disabled = false,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleEditClick = () => {
    if (disabled) return;

    setInputValue(value);
    setIsEditing(true);
  };

  const handleSave = async () => {
    await onSave(inputValue);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setInputValue(value);
    setIsEditing(false);
    onCancel?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <div className={`flex items-center relative w-[211px] h-10 shrink-0 ${className}`}>
        <div className="flex items-center relative w-full h-10 bg-white border border-[var(--color-primary-500)] rounded-md overflow-hidden">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="flex-1 min-w-0 h-full p-2.5 bg-transparent border-0 text-sm leading-[18px] outline-none placeholder:text-gray-500 focus:outline-none"
            aria-label="Редактируемое поле"
          />
          <div className="flex gap-1 items-center shrink-0 px-2">
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center justify-center w-5 h-5 p-0 bg-transparent border-0 cursor-pointer rounded transition-colors hover:bg-[rgba(118,42,218,0.1)] focus:outline-none focus:outline-2 focus:outline-[var(--color-primary-500)] focus:outline-offset-2 active:scale-95"
              aria-label="Сохранить"
            >
              <span className="flex items-center justify-center">
                <AcceptIcon width={14} height={9} color="var(--color-success)" />
              </span>
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="flex items-center justify-center w-5 h-5 p-0 bg-transparent border-0 cursor-pointer rounded transition-colors hover:bg-[rgba(118,42,218,0.1)] focus:outline-none focus:outline-2 focus:outline-[var(--color-primary-500)] focus:outline-offset-2 active:scale-95"
              aria-label="Отменить"
            >
              <span className="flex items-center justify-center">
                <CrossIcon width={16} height={16} color="var(--color-danger)" />
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex justify-between items-center relative w-[211px] h-10 py-[11px] px-3 bg-[rgba(236,236,240,0.54)] border border-[var(--color-primary-500)] rounded-md transition-colors shrink-0 ${className}`}
    >
      <div className="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap select-text text-sm leading-[18px] text-inherit">
        {value || placeholder}
      </div>
      {!disabled && (
        <button
          type="button"
          onClick={handleEditClick}
          className={`flex items-center justify-center w-5 h-5 ml-2 p-0 bg-transparent border-0 cursor-pointer transition-opacity hover:opacity-100 focus:outline-none`}
          aria-label="Редактировать"
        >
          <PencilIcon />
        </button>
      )}
    </div>
  );
};

export default EditableInput;
