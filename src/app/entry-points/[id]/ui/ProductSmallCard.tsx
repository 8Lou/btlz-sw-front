import styles from './EntryPointsTable.module.scss';

interface Props {
  title: string;
  article: string;
  imageUrl?: string;
}

const ProductSmallCard = ({ title, article, imageUrl }: Props) => (
  <div className={styles.smallProductRow}>
    <div
      className={styles.smallProductImage}
      style={
        imageUrl
          ? {
              background: `url(${imageUrl}) center/cover no-repeat, linear-gradient(135deg, #f0f0f0 0%, #d8d8d8 100%)`,
            }
          : undefined
      }
    />
    <div className={styles.smallProductMeta}>
      <span className={styles.smallProductTitle} title={title}>
        {title}
      </span>
      <span className={styles.smallProductArticle} title={article}>
        {article}
      </span>
    </div>
  </div>
);

export default ProductSmallCard;
