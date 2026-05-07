import styles from './EntryPointsTable.module.scss';

interface Props {
  imageUrl?: string;
  title: string;
}

const SourceCardLeftCell = ({ imageUrl, title }: Props) => (
  <div className={styles.product}>
    <div
      className={styles.productImage}
      aria-label={title}
      style={
        imageUrl
          ? {
              background: `url(${imageUrl}) center/cover no-repeat, linear-gradient(135deg, #f0f0f0 0%, #d8d8d8 100%)`,
            }
          : undefined
      }
    />
  </div>
);

export default SourceCardLeftCell;
