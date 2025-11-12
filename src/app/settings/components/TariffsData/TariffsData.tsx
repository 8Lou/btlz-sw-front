import styles from './TariffsData.module.scss';
import Button from '@/shared/ui/button/Button';

export default function TariffsData() {
  return (
    <div>
      <div className={styles.containerTariffInfo}>
        <div className={styles.title}>Текущий тариф</div>
        <div className={styles.columnContainer}>
          <div>
            <div className={styles.columnHead}>Тариф</div>
            <div className={styles.columnData}>Профессиональный</div>
          </div>
          <div>
            <div className={styles.columnHead}>Дата подключения</div>
            <div className={styles.columnData}>20.08.2025</div>
          </div>
          <div>
            <div className={styles.columnHead}>Активен до</div>
            <div className={styles.columnData}>
              20.09.2025
              <span>(5 дней)</span>
            </div>
          </div>
        </div>
        <div className={styles.buttons}>
          <div className={styles.buttonsPrimary}>
            <Button size="xxs">Подключить автопродление</Button>
          </div>
          <div className={styles.buttonsOutline}>
            <Button size="xxs" variant="outline">
              История оплаты
            </Button>
          </div>
        </div>
      </div>
      <div className={styles.containerAllTariffs}>
        <div className={styles.title}>Все тарифы</div>
        <div>
          <div>
            <div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
