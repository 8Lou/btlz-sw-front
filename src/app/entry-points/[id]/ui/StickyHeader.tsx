import type { ReactNode } from 'react';
import ColGroup from './ColGroup';
import styles from './EntryPointsTable.module.scss';

interface Props {
  picker: ReactNode;
}

const StickyHeader = ({ picker }: Props) => {
  const blue = styles.groupBlue;
  const yellow = styles.groupYellow;
  const amber = styles.groupAmber;
  const green = styles.groupGreen;
  const ge = styles.groupEnd;

  return (
    <div className={styles.stickyHeader}>
      <table className={styles.table}>
        <ColGroup />
        <thead>
          <tr className={styles.groupRow}>
            <th rowSpan={2} className={styles.leftHeaderCell}>
              <div className={styles.leftHeaderInner}>{picker}</div>
            </th>
            <th rowSpan={2} className={styles.sourceColHeader}>
              Источник
            </th>
            <th colSpan={7} className={blue}>
              Реклама
            </th>
            <th colSpan={2} className={blue}>
              Маржа до ДРР
            </th>
            <th colSpan={2} className={yellow}>
              Показы
            </th>
            <th colSpan={5} className={amber}>
              Клики
            </th>
            <th colSpan={5} className={amber}>
              Корзины
            </th>
            <th colSpan={5} className={amber}>
              Заказы
            </th>
            <th colSpan={2} className={green}>
              Конверсии
            </th>
            <th rowSpan={2} className={`${blue} ${styles.potentialCol}`}>
              Потенциал
              <br />
              10X
            </th>
          </tr>
          <tr className={styles.subRow}>
            <th className={blue}>Потрачено</th>
            <th className={blue}>Показов РК</th>
            <th className={blue}>Кликов РК</th>
            <th className={blue}>CPM</th>
            <th className={blue}>% РК</th>
            <th className={blue}>% Органики</th>
            <th className={`${blue} ${ge}`}>ДРРз</th>
            <th className={blue}>%</th>
            <th className={`${blue} ${ge}`}>Руб.</th>
            <th className={yellow}>Кол-во</th>
            <th className={`${yellow} ${ge}`}>Доля</th>
            <th className={amber}>Кол-во</th>
            <th className={amber}>Доля</th>
            <th className={amber}>CTR</th>
            <th className={amber}>Цена</th>
            <th className={`${amber} ${ge}`}>MAX</th>
            <th className={amber}>Кол-во</th>
            <th className={amber}>Доля</th>
            <th className={amber}>Клик→Корз.</th>
            <th className={amber}>Цена</th>
            <th className={`${amber} ${ge}`}>MAX</th>
            <th className={amber}>Кол-во</th>
            <th className={amber}>Доля</th>
            <th className={amber}>Корз.→Заказ</th>
            <th className={amber}>Цена</th>
            <th className={`${amber} ${ge}`}>MAX</th>
            <th className={green}>Показ→Заказ</th>
            <th className={`${green} ${ge}`}>Клик→Заказ</th>
          </tr>
        </thead>
      </table>
    </div>
  );
};

export default StickyHeader;
