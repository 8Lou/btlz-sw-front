'use client';

import React from 'react';
import Input from '@/shared/ui/input/Input';
import styles from './TaxData.module.scss';
import { Select } from '@/shared/ui/select/Select';

interface TaxDataProps {
  taxTypes?: string[];
  taxOnProfitPercent?: number;
  ndsPercent?: number;
}

export default function TaxData({ taxTypes = ['УСН'], taxOnProfitPercent = 7, ndsPercent = 0 }: TaxDataProps) {

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Налогооблажение</h2>
      <div className={styles.content}>
        <div className={styles.fieldsRow}>
          <div className={styles.field}>
            <Select
              label="Система налогооблажения"
              value={taxTypes[0]}
              onChange={() => {}}
              options={taxTypes}
            />
          </div>
          <div className={styles.field}>
            <Input label="Налог на прибыль" value={taxOnProfitPercent + `%`} onChange={() => {}} type="text" />
          </div>
          <div className={styles.field}>
            <Input label="НДС" value={ndsPercent + "%"} onChange={() => {}} type="text" />
          </div>
        </div>
      </div>
    </div>
  );
}
