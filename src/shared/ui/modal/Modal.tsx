'use client';

import React, { CSSProperties, useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose?: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  forceStyles?: CSSProperties;
  additionalHeader?: React.ReactNode;
}

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  forceStyles,
  additionalHeader,
}: ModalProps) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        if (onClose) {
          onClose();
        }
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'max-w-md';
      case 'md':
        return 'max-w-[800px]';
      case 'lg':
        return 'max-w-4xl';
      case 'xl':
        return 'max-w-6xl';
      case 'full':
        return 'w-[calc(100vw-40px)] max-w-[1550px]';
      default:
        return 'max-w-2xl';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-70 flex items-center justify-center p-4">
      <div
        style={forceStyles || {}}
        className={`bg-white rounded-xl shadow-xl w-full min-w-0 ${getSizeClasses()} relative max-h-[95vh] overflow-hidden`}
      >
        {onClose && (
          <div className="flex items-center justify-between p-4 relative">
            <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
            <button
              onClick={onClose}
              className="cursor-pointer text-gray-500 hover:text-gray-700 transition-colors"
            >
              <X size={24} />
            </button>
            {additionalHeader}
          </div>
        )}
        <div className="p-12 overflow-y-auto max-h-[calc(95vh-80px)]">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
