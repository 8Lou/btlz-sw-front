'use client';

import React, { useMemo, useState } from 'react';
import clsx from 'clsx';
import Button from '@/shared/ui/button/Button';
import Popover from '@/shared/ui/popover/PopoverWithTrigger';
import type { PopoverPlacement } from '@/shared/ui/popover/types';

export type FilterPopoverRenderContext = {
  isOpen: boolean;
  close: () => void;
  open: () => void;
  toggle: () => void;
};

export type FilterPopoverProps = {
  placement?: PopoverPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  content: React.ReactNode | ((ctx: FilterPopoverRenderContext) => React.ReactNode);
  label?: string;
  iconLeft?: React.ReactNode;
  trigger?: React.ReactNode;
  buttonVariant?: React.ComponentProps<typeof Button>['variant'];
  buttonSize?: React.ComponentProps<typeof Button>['size'];
  buttonClassName?: string;
  activeButtonClassName?: string;
};

export function FilterPopover({
  placement = 'bottom',
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  content,
  label = 'Фильтр',
  iconLeft,
  trigger,
  buttonVariant = 'outline',
  buttonSize = 'sm',
  buttonClassName,
  activeButtonClassName = 'border-black!',
}: FilterPopoverProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState<boolean>(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? !!controlledOpen : uncontrolledOpen;

  const setOpen = (next: boolean) => {
    if (!isControlled) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const ctx = useMemo<FilterPopoverRenderContext>(
    () => ({
      isOpen,
      close: () => setOpen(false),
      open: () => setOpen(true),
      toggle: () => setOpen(!isOpen),
    }),
    [isOpen],
  );

  const popoverContent = typeof content === 'function' ? content(ctx) : content;

  const defaultTrigger = (
    <Button
      onClick={() => setOpen(true)}
      size={buttonSize}
      variant={buttonVariant}
      className={clsx(buttonClassName, { [activeButtonClassName]: isOpen })}
    >
      <span className="flex items-center gap-2">
        {iconLeft ? <span className="shrink-0">{iconLeft}</span> : null}
        <span>{label}</span>
      </span>
    </Button>
  );

  return (
    <Popover
      trigger="click"
      placement={placement}
      visible={isOpen}
      onVisibleChange={setOpen}
      clickOutSideClb={() => setOpen(false)}
      content={popoverContent}
    >
      {trigger ?? defaultTrigger}
    </Popover>
  );
}

export default FilterPopover;

