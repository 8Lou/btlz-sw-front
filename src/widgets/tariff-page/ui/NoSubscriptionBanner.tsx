'use client';

import clsx from 'clsx';

interface Props {
  className?: string;
}

export const NoSubscriptionBanner = ({ className }: Props) => (
  <div
    className={clsx(
      'mb-6 flex items-start gap-3 rounded-lg border border-danger-200! bg-danger-50! px-4 py-3 text-danger-900!',
      className,
    )}
    role="status"
  >
    <p className="text-sm font-medium leading-snug">
      Доступ к продуктовым модулям заблокирован. Активируйте тариф для продолжения работы.
    </p>
  </div>
);
