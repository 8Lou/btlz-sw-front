'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Modal from '@/shared/ui/modal/Modal';
import Button from '@/shared/ui/button/Button';
import { LinkButton } from '@/shared/ui/link-button';
import styles from './InstructionButton.module.scss';

interface InstructionButtonProps {
  buttonText: string;
  modalImageSrc: string;
  modalButtonText?: string;
  className?: string;
  disabled?: boolean;
}

export const InstructionButton = ({
  buttonText,
  modalImageSrc,
  modalButtonText = 'Все понятно, спасибо!',
  className,
  disabled,
}: InstructionButtonProps) => {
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
        <div className={styles.wrapper}>
          <Image
            src={modalImageSrc}
            alt="Instruction"
            className={styles.modalImage}
            width={600}
            height={400}
          />
          <Button
            onClick={() => setIsModalOpen(false)}
            className={styles.modalButton}
            size="lg"
            disabled={disabled}
          >
            {modalButtonText}
          </Button>
        </div>
      </Modal>
    </>
  );
}
