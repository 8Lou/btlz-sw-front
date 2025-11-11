import React from 'react';
import { TagList } from '@/shared/ui/tag';
import PlusIcon from '../../../../../public/images/icons/PlusIcon';
import styles from './ProductCard.module.scss';
import Link from 'next/link';
import { routes } from '@/routes/routes';
import { useParams } from 'next/navigation';
import { formatPercent } from '@/utils/format';
import MinusIcon from '../../../../../public/images/icons/MinusIcon';
import InfoTooltip from '@/shared/ui/tooltip/InfoTooltip';

interface ProductCardProps {
  productId: string;
  imageSrc: string;
  warningsCount: number;
  onWarningsToggle: () => void;
  warningsOpen: boolean;
  organicPercent: string;
  searchAdsPercent: string;
  categoryAdsPercent: string;
  externalPercent: string;
  title: string;
  article: string;
  tags: string[];
}

export const ProductCard: React.FC<ProductCardProps> = ({
  productId,
  imageSrc,
  warningsCount,
  onWarningsToggle,
  warningsOpen,
  organicPercent,
  searchAdsPercent,
  categoryAdsPercent,
  externalPercent,
  title,
  article,
  tags,
}) => {
  const params = useParams();
  const id = params?.id as string;
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.leftSection}>
          <div className={styles.productId}>
            <Link href={routes.SPACE_SALES_FUNNEL(id, productId)} target={'_blank'}>
              {productId}
            </Link>
          </div>

          {imageSrc ? (
            <img
              src={`${imageSrc}images/c246x328/1.webp`}
              alt="Image product"
              width={157}
              height={210}
              className={styles.image}
            />
          ) : (
            <span className={styles.noImage}>
              Нет фото
            </span>
          )}
          <div className={styles.warningsButton} onClick={onWarningsToggle}>
            Опасности ({warningsCount}){warningsOpen ? <MinusIcon /> : <PlusIcon />}
          </div>
        </div>
        <div className={styles.rightSection}>
          <div className={styles.metricRow}>
            <div className={styles.metricTitle}>
              Органика
              <InfoTooltip text="Доп. информация" position="top">
                <span className="infoItem">ⓘ</span>
              </InfoTooltip>
            </div>
            <div>{formatPercent(organicPercent)}</div>
          </div>
          <div className={styles.metricRow}>
            <div className={styles.metricTitle}>
              РК Поиск
              <InfoTooltip text="Доп. информация" position="top">
                <span className="infoItem">ⓘ</span>
              </InfoTooltip>
            </div>
            <div>{formatPercent(searchAdsPercent)}</div>
          </div>
          <div className={styles.metricRow}>
            <div className={styles.metricTitle}>
              РК Полки
              <InfoTooltip text="Доп. информация" position="top">
                <span className="infoItem">ⓘ</span>
              </InfoTooltip>
            </div>
            <div>{formatPercent(categoryAdsPercent)}</div>
          </div>
          <div className={styles.metricRow}>
            <div className={styles.metricTitle}>
              Внешка
              <InfoTooltip text="Доп. информация" position="top">
                <span className="infoItem">ⓘ</span>
              </InfoTooltip>
            </div>
            <div>{formatPercent(externalPercent)}</div>
          </div>
          <div className={styles.titleRow}>{title}</div>
          <div className={styles.titleRow}>{article}</div>
          <div className={styles.tagsRow}>
            <TagList tags={tags} maxWidth={100} />
          </div>
        </div>
      </div>
    </div>
  );
};
