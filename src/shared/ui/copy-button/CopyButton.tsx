'use client';

import React, { useState } from 'react';
import Button from '@/shared/ui/button/Button';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';
import type { ButtonProps } from '@/shared/ui/button/Button';
import { CopyIcon } from '@/public/images/icons';

const COPIED_RESET_MS = 1500;

export interface CopyButtonProps extends Omit<ButtonProps, 'children' | 'leftIcon' | 'rightIcon'> {
  textToCopy: string;
  copyLabel?: string;
  copiedLabel?: string;
  onCopy?: () => void;
}

const CopyButton = ({
  textToCopy,
  copyLabel = 'Копировать',
  copiedLabel = 'Скопировано',
  onCopy,
  variant = 'ghost',
  size = 'xxs',
  className,
  disabled,
  ...rest
}: CopyButtonProps) => {
  const [copied, setCopied] = useState(false);
  const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    if (disabled || !textToCopy) return;

    if (timer) {
      clearTimeout(timer);
      setTimer(null);
    }

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      onCopy?.();
      const timer = setTimeout(() => setCopied(false), COPIED_RESET_MS);

      setTimer(timer);
    } catch {
      console.error('Failed to copy to clipboard');
    }
  };

  const tooltipText = copied ? copiedLabel : copyLabel;

  const Icon = (
    <CopyIcon
      width="100%"
      height="100%"
      className="p-0.5 text-gray-600 hover:fill-(--color-primary-500)"
    />
  );

  return (
    <InfoTooltip text={tooltipText} position="top" parentClassName="!flex">
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        disabled={disabled}
        aria-label={tooltipText}
        leftIcon={Icon}
        onClick={handleClick}
        {...rest}
      />
    </InfoTooltip>
  );
};

export { CopyButton };
