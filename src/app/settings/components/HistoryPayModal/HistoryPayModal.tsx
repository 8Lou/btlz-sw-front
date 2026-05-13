import React, {
  CSSProperties,
  Dispatch,
  SetStateAction,
  ReactNode,
  useState,
  useMemo,
} from 'react';
import Modal from '@/shared/ui/modal/Modal';
import SimpleTable, {
  SimpleTableColumn,
  SortDirection,
} from '@/shared/ui/simple-table/SimpleTable';
import { sortTableData } from '@/utils/sortTableData';
import styles from './HistoryPayModal.module.scss';
import RefreshIcon from '@/icons/RefreshIcon';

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

type PaymentType = 'Wildberries' | 'Название тарифа';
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
  period: PaymentCell;
  type: PaymentCell;
  amount: PaymentCell;
  typePay: PaymentCell;
  status: PaymentStatusCell;
}

const HistoryPayModal = ({ isOpen, onClose }: PropTypes) => {
  const [sortKey, setSortKey] = useState<keyof PaymentRow | undefined | string>();
  const [sortDirection, setSortDirection] = useState<SortDirection>(SortDirection.Asc);

  const handleSort = (key: string) => {
    const typedKey = key as keyof PaymentRow;

    if (sortKey === typedKey) {
      setSortDirection((prev) =>
        prev === SortDirection.Asc ? SortDirection.Desc : SortDirection.Asc,
      );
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
          {retry && <RefreshIcon className={styles.refresh} />}
        </div>
      ),
    };
  };

  const formatTypeCell = (type: PaymentType): PaymentCell => ({
    value: type,
    node: (
      <div className={styles.typeCell}>
        <span className={styles.typeLabel}>Название тарифа</span>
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

  const formatPeriodCell = (period: string): PaymentCell => ({
    value: period,
    node: <div className={styles.periodCell}>{period}</div>,
  });

  const formatTypePayCell = (typePay: string): PaymentCell => ({
    value: typePay,
    node: <div className={styles.typePayCell}>{typePay}</div>,
  });

  const columns: SimpleTableColumn<PaymentRow>[] = [
    {
      key: 'date',
      title: 'Дата',
      sortable: true,
      width: '124px',
      align: 'left',
      render: (row: PaymentRow) => row.date.node,
      sortAccessor: (row: PaymentRow) => row.date.value,
    },
    {
      key: 'period',
      title: 'Период',
      sortable: true,
      width: '204px',
      align: 'left',
      render: (row: PaymentRow) => row.period.node,
      sortAccessor: (row: PaymentRow) => row.period.value,
    },
    {
      key: 'type',
      title: 'Тип',
      sortable: true,
      width: '178px',
      align: 'left',
      render: (row: PaymentRow) => row.type.node,
      sortAccessor: (row: PaymentRow) => row.type.value,
    },
    {
      key: 'amount',
      title: 'Сумма',
      sortable: true,
      width: '157px',
      align: 'left',
      render: (row: PaymentRow) => row.amount.node,
      sortAccessor: (row: PaymentRow) => row.amount.value,
    },
    {
      key: 'typePay',
      title: 'Тип оплаты',
      sortable: true,
      width: '153px',
      align: 'left',
      render: (row: PaymentRow) => row.typePay.node,
      sortAccessor: (row: PaymentRow) => row.typePay.value,
    },
    {
      key: 'status',
      title: 'Статус',
      sortable: true,
      width: '178px',
      align: 'left',
      render: (row: PaymentRow) => row.status.node,
      sortAccessor: (row: PaymentRow) => row.status.value,
    },
  ];

  const data = useMemo<PaymentRow[]>(
    () => [
      {
        date: formatDateCell('14.03.2025'),
        period: formatPeriodCell('04.03.2025 - 04.03.2026'),
        type: formatTypeCell('Название тарифа'),
        amount: formatAmountCell('43 500,00 руб'),
        typePay: formatTypePayCell('По карте'),
        status: formatStatusCell('pending'),
      },
      {
        date: formatDateCell('14.02.2025'),
        period: formatPeriodCell('04.02.2025 - 04.02.2026'),
        type: formatTypeCell('Название тарифа'),
        amount: formatAmountCell('43 500,00 руб'),
        typePay: formatTypePayCell('По карте'),
        status: formatStatusCell('error', true),
      },
      {
        date: formatDateCell('14.01.2025'),
        period: formatPeriodCell('04.01.2025 - 04.01.2026'),
        type: formatTypeCell('Wildberries'),
        amount: formatAmountCell('43 500,00 руб'),
        typePay: formatTypePayCell('По карте'),
        status: formatStatusCell('success'),
      },
    ],
    [],
  );

  const sortedData = useMemo(
    () => sortTableData(data, columns, sortKey ? String(sortKey) : null, sortDirection),
    [data, sortKey, sortDirection, columns],
  );

  return (
    <Modal
      xVisible={true}
      forceStyles={modalStyles}
      size="md"
      title="История оплаты"
      isOpen={isOpen}
      onClose={closeModal}
      closeOnOverlayClick={true}
      customWidth={997}
    >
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
