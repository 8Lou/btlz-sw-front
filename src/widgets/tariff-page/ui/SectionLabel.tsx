interface Props {
  children: string;
  className?: string;
}

export const SectionLabel = ({ children, className = '' }: Props) => (
  <p
    className={`mb-2.5 text-[11px] font-semibold tracking-wide text-gray-500 uppercase ${className}`}
  >
    {children}
  </p>
);
