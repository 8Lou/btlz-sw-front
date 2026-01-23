import type { KeyboardEvent } from 'react';

export const isActivationKey = (key: string): boolean => {
  return key === 'Enter' || key === ' ';
};

export const handleKeyboardActivation = <T = void>(
  event: KeyboardEvent,
  callback: () => T,
): void => {
  if (isActivationKey(event.key)) {
    event.preventDefault();
    callback();
  }
};
