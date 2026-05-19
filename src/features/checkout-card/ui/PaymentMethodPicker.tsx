'use client';

const SECTION_HEADING_CLASS = 'text-xs font-semibold uppercase tracking-wide text-gray-500';

export type CheckoutPaymentMethod = 'card' | 'invoice';

interface PaymentMethodPickerProps {
  value: CheckoutPaymentMethod;
  onChange: (value: CheckoutPaymentMethod) => void;
}

export const PaymentMethodPicker = ({ value, onChange }: PaymentMethodPickerProps) => {
  const handleCardSelect = () => {
    onChange('card');
  };

  const handleInvoiceSelect = () => {
    onChange('invoice');
  };

  return (
    <fieldset className="space-y-2">
      <legend className={SECTION_HEADING_CLASS}>Способ оплаты</legend>
      <div className="space-y-2">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-800">
          <input
            type="radio"
            name="payment-method"
            checked={value === 'card'}
            onChange={handleCardSelect}
            className="border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          Карта
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-800">
          <input
            type="radio"
            name="payment-method"
            checked={value === 'invoice'}
            onChange={handleInvoiceSelect}
            className="border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          Счёт
        </label>
      </div>
    </fieldset>
  );
};
