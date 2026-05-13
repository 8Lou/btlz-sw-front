import clsx from 'clsx';
import { InputHTMLAttributes, memo } from 'react';
import { NumericFormat } from 'react-number-format';

type Props = {
  value: number | '' | null;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'placeholder'>;

const InnerInput = ({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) => (
  <input
    {...props}
    className={clsx(
      'w-24 h-8 text-right px-2 bg-white border rounded border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed',
      className,
    )}
    data-testid="expense-input-cell"
    inputMode="decimal"
  />
);

export const ExpenseInputCell = memo(function ExpenseInput({
  value,
  onChange,
  disabled,
  placeholder,
  onFocus,
  onKeyDown,
}: Props) {
  return (
    <NumericFormat
      value={value === null || value === '' ? '' : Number(value)}
      onValueChange={(values) => onChange(values.value || '')}
      disabled={disabled}
      thousandSeparator=" "
      decimalSeparator=","
      decimalScale={2}
      fixedDecimalScale={false}
      allowNegative={false}
      suffix=" р."
      placeholder={placeholder}
      isAllowed={({ floatValue }) => floatValue === undefined || floatValue <= 999_999_999_999}
      customInput={InnerInput}
      onFocus={(e) => {
        e.target.select();
        onFocus?.(e);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.currentTarget.blur();
        }

        onKeyDown?.(e);
      }}
    />
  );
});

export default ExpenseInputCell;
