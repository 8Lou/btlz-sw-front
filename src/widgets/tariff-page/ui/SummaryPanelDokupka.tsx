'use client';

import type { InlineDokupkaCalc } from '@/entities/tariff';
import { SummaryDokupkaLines } from './SummaryDokupkaLines';

const DOKUPKA_BANNER_CLASS =
  'rounded-lg border-l-[3px] border-primary-500 bg-primary-light px-3 py-2.5 text-sm text-gray-800';

interface Props {
  inline: InlineDokupkaCalc;
}

export const SummaryPanelDokupka = ({ inline }: Props) => (
  <>
    <p className={DOKUPKA_BANNER_CLASS}>
      <span className="font-semibold text-primary-700">Докупка к текущей подписке.</span>{' '}
      Подключайте модули и расширяйте лимиты до конца оплаченного периода.
    </p>
    <SummaryDokupkaLines inline={inline} />
  </>
);
