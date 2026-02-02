import { useState } from 'react';

export const usePasswordVisibility = () => {
  const [isVisible, setIsVisible] = useState(false);

  const toggle = () => {
    setIsVisible((prev) => !prev);
  };

  return {
    isVisible,
    toggle,
  };
};
