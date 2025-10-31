import React from 'react';
import styles from './pagination.styles.module.scss';
import ArrowLeft from '../../../../public/images/icons/ArrowLeft';
import { Select } from '@/shared/ui/select/Select';

type PropTypes = {
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (value: string) => void;
  page: number;
  pageCount: number;
  pageSize: number;
  pageSizeOptions?: Array<string>;
};

const Pagination = ({
  handlePageChange,
  page,
  pageCount,
  handlePageSizeChange,
  pageSize,
  pageSizeOptions = ['10', '20', '50'],
}: PropTypes) => {
  // Функция для генерации массива отображаемых страниц
  const getVisiblePages = () => {
    const visiblePages = [];
    let startPage = Math.max(1, page - 1);
    let endPage = Math.min(pageCount, page + 2);

    // Корректируем диапазон, если мы близко к началу
    if (page <= 2) {
      endPage = Math.min(4, pageCount);
    }
    // Корректируем диапазон, если мы близко к концу
    if (page >= pageCount - 1) {
      startPage = Math.max(1, pageCount - 3);
    }

    for (let i = startPage; i <= endPage; i++) {
      visiblePages.push(i);
    }

    return visiblePages;
  };

  const visiblePages = getVisiblePages();

  return (
    <div className={styles.pagination}>
      <div className={styles.left}>
        <button
          className={styles.button}
          onClick={() => handlePageChange(page - 1)}
          disabled={page === 1}
          style={{
            cursor: page === 1 ? 'not-allowed' : 'pointer',
            opacity: page === 1 ? 0.5 : 1,
          }}
        >
          <ArrowLeft color={page === 1 ? '#C4CADA' : '#4B5675'} />
        </button>

        {/* Кнопки страниц */}
        {visiblePages.map((pageNum) => (
          <button
            key={pageNum}
            className={`${styles.button} ${pageNum === page ? styles.active : ''}`}
            onClick={() => handlePageChange(pageNum)}
            disabled={pageNum === page}
            style={{
              cursor: pageNum === page ? 'default' : 'pointer',
            }}
          >
            {pageNum}
          </button>
        ))}

        {/* Кнопка "Вперед" */}
        <button
          onClick={() => handlePageChange(page + 1)}
          disabled={page === pageCount}
          className={styles.button}
          style={{
            cursor: page === pageCount ? 'not-allowed' : 'pointer',
            opacity: page === pageCount ? 0.5 : 1,
          }}
        >
          <div style={{ transform: 'rotate(180deg)' }}>
            <ArrowLeft color={page === pageCount ? '#C4CADA' : '#4B5675'} />
          </div>
        </button>
      </div>
      <div className={styles.right}>
        <div className={styles.title}>Показывать по:</div>
        <Select
          size={'sm'}
          variant="default"
          value={`${pageSize}`}
          onChange={(value: string) => handlePageSizeChange(value)}
          options={pageSizeOptions}
          placeholder="Выберите кабинет"
        />
      </div>
    </div>
  );
};

export default Pagination;
