'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Modal from '@/shared/ui/modal/Modal';
import { Button } from './Button';
import { LinkButton } from './LinkButton';

interface InstructionButtonProps {
  buttonText: string;
  modalImageSrc: string;
  modalButtonText?: string;
  className?: string;
  disabled?: boolean;
}

export function InstructionButton({
  buttonText,
  modalImageSrc,
  modalButtonText = 'Все понятно, спасибо!',
  className,
  disabled,
}: InstructionButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <LinkButton 
        onClick={() => setIsModalOpen(true)} 
        className={className} 
        disabled={disabled} 
        underlined={!!buttonText}
      >
        {buttonText}
      </LinkButton>
      <Modal isOpen={isModalOpen} customWidth={800}>
        <div className="p-12">
          <Image 
            src={modalImageSrc} 
            alt="Instruction" 
            className="w-full h-auto object-contain" 
            width={600} 
            height={400} 
          />
          <div className="flex justify-center mt-12">
            <Button
              onClick={() => setIsModalOpen(false)}
              size="lg"
              disabled={disabled}
              className="max-w-xs w-full"
            >
              {modalButtonText}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}