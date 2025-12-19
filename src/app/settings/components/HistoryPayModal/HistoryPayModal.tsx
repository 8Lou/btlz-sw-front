import React, { CSSProperties, Dispatch, SetStateAction, ReactNode, useState, useMemo } from 'react';
import Modal from '@/shared/ui/modal/Modal';
import SimpleTable, { SimpleTableColumn, SortDirection } from '@/shared/ui/simple-table/SimpleTable';
import { LinkButton } from '@/shared/ui/link-button';
import styles from './HistoryPayModal.module.scss';

const modalStyles = {
  position: 'absolute',
  top: 10,
  right: 10,
  width: '800px',
  height: '100%',
} as CSSProperties;

interface PropTypes {
  isOpen: boolean;
  onClose: Dispatch<SetStateAction<boolean>>;
}

type PaymentType = 'Wildberries' | 'Оплата тарифа';
type PaymentStatus = 'success' | 'error' | 'pending';

interface PaymentCell {
  value: string;
  node: ReactNode;
}

interface PaymentStatusCell {
  value: PaymentStatus;
  node: ReactNode;
}

interface PaymentRow {
  [key: string]: unknown;
  date: PaymentCell;
  type: PaymentCell;
  amount: PaymentCell;
  status: PaymentStatusCell;
}

const HistoryPayModal = ({ isOpen, onClose }: PropTypes) => {
  const [sortKey, setSortKey] = useState<keyof PaymentRow | undefined | string>();
  const [sortDirection, setSortDirection] = useState<SortDirection>(SortDirection.Asc);

  const handleSort = (key: string) => {
    const typedKey = key as keyof PaymentRow;
    if (sortKey === typedKey) {
      setSortDirection(prev => (prev === SortDirection.Asc ? SortDirection.Desc : SortDirection.Asc));
    } else {
      setSortKey(typedKey);
      setSortDirection(SortDirection.Asc);
    }
  };

  const closeModal = () => onClose(false);

  const formatStatusCell = (status: PaymentStatus, retry?: boolean): PaymentStatusCell => {
    const statusConfig = {
      success: { text: 'Успешно', className: styles.success },
      error: { text: 'Ошибка', className: styles.error },
      pending: { text: 'В ожидании', className: styles.pending },
    };

    const config = statusConfig[status];

    return {
      value: status,
      node: (
        <div className={styles.statusCell}>
          <span className={`${styles.statusText} ${config.className}`}>{config.text}</span>
          {retry && (
            <LinkButton size="small">
              Повторить
            </LinkButton>
          )}
        </div>
      ),
    };
  };

  const formatTypeCell = (type: PaymentType): PaymentCell => ({
    value: type,
    node: (
      <div className={styles.typeCell}>
        {type === 'Wildberries' ? (
          <>
            <span className={styles.typeLabel}>Wildberries</span>
            <span className={styles.typeSubLabel}>Оплата тарифа</span>
          </>
        ) : (
          <span className={styles.typeLabel}>Оплата тарифа</span>
        )}
      </div>
    ),
  });

  const formatAmountCell = (amount: string): PaymentCell => ({
    value: amount,
    node: <div className={styles.amountCell}>{amount}</div>,
  });

  const formatDateCell = (date: string): PaymentCell => ({
    value: date,
    node: <div className={styles.dateCell}>{date}</div>,
  });

  const columns: SimpleTableColumn<PaymentRow>[] = [
    {
      key: 'date',
      title: 'Дата',
      sortable: true,
      width: '200px',
      align: 'left',
      render: (row: PaymentRow) => row.date.node,
      sortAccessor: (row: PaymentRow) => row.date.value,
    },
    {
      key: 'type',
      title: 'Тип',
      sortable: true,
      width: '200px',
      align: 'left',
      render: (row: PaymentRow) => row.type.node,
      sortAccessor: (row: PaymentRow) => row.type.value,
    },
    {
      key: 'amount',
      title: 'Сумма',
      sortable: true,
      width: '200px',
      align: 'left',
      render: (row: PaymentRow) => row.amount.node,
      sortAccessor: (row: PaymentRow) => row.amount.value,
    },
    {
      key: 'status',
      title: 'Статус',
      width: '200px',
      align: 'left',
      render: (row: PaymentRow) => row.status.node,
      sortAccessor: (row: PaymentRow) => row.status.value,
    },
  ];

  const data = useMemo<PaymentRow[]>(() => [
    {
      date: formatDateCell('14.03.2025'),
      type: formatTypeCell('Оплата тарифа'),
      amount: formatAmountCell('43 500,00 руб'),
      status: formatStatusCell('pending'),
    },
    {
      date: formatDateCell('14.02.2025'),
      type: formatTypeCell('Оплата тарифа'),
      amount: formatAmountCell('43 500,00 руб'),
      status: formatStatusCell('error', true),
    },
    {
      date: formatDateCell('14.01.2025'),
      type: formatTypeCell('Wildberries'),
      amount: formatAmountCell('43 500,00 руб'),
      status: formatStatusCell('success'),
    },
  ], []);

  const sortedData = useMemo(() => {
    const dataCopy = [...data];
    const column = columns.find((col) => col.key === sortKey && col.sortable);
    if (!column || !sortKey) {
      return dataCopy;
    }

    const accessor = column.sortAccessor
      ? column.sortAccessor
      : (row: PaymentRow) => row[column.key as keyof PaymentRow];

    const parseDate = (dateStr: string): number => {
      const [day, month, year] = dateStr.split('.');
      return new Date(`${year}-${month}-${day}`).getTime();
    };

    const toComparable = (value: unknown): string | number => {
      if (value === null || value === undefined) {
        return '';
      }

      if (value instanceof Date) {
        return value.getTime();
      }

      if (typeof value === 'number') {
        return value;
      }

      if (typeof value === 'string') {
        if (sortKey === 'date' && /^\d{2}\.\d{2}\.\d{4}$/.test(value)) {
          return parseDate(value);
        }
        return value.toLowerCase();
      }

      if (typeof value === 'object') {
        const primitive = (value as { valueOf: () => unknown }).valueOf?.();
        if (primitive !== value) {
          return toComparable(primitive);
        }
      }

      return String(value);
    };

    return dataCopy.sort((a, b) => {
      const aValue = toComparable(accessor(a));
      const bValue = toComparable(accessor(b));

      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === SortDirection.Asc ? aValue - bValue : bValue - aValue;
      }

      return sortDirection === SortDirection.Asc
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    });
  }, [data, sortKey, sortDirection, columns]);

  return (
    <Modal forceStyles={modalStyles} size="md" title="История оплаты" isOpen={isOpen} onClose={closeModal}>
      <SimpleTable<PaymentRow>
        columns={columns}
        data={sortedData}
        sortKey={sortKey as string | undefined}
        sortDirection={sortDirection}
        onSort={handleSort}
      />
    </Modal>
  );
};

export default HistoryPayModal;