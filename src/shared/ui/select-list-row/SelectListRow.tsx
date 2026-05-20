import type { ReactNode } from 'react';

interface Props {
  onSelect: () => void;
  buttonClassName: string;
  children: ReactNode;
}

export const SelectListRow = ({ onSelect, buttonClassName, children }: Props) => (
  <li>
    <button type="button" onClick={onSelect} className={buttonClassName}>
      {children}
    </button>
  </li>
);
