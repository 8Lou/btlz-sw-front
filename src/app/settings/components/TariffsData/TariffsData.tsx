import styles from './TariffsData.module.scss';
import Button from '@/shared/ui/button/Button';
import RetangleIcon from '@/public/images/icons/RetangleIcon';
import CheckIcon from '@/public/images/icons/CheckIcon';
import HistoryPayModal from '@/app/settings/components/HistoryPayModal/HistoryPayModal';
import { useState } from 'react';

export default function TariffsData() {
  const [openHistoryPay ,setOpenHistoryPay ] = useState<boolean>(false);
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
            <Button size="xxs" variant="outline" onClick={() => setOpenHistoryPay(!openHistoryPay)}>
              История оплаты
            </Button>
          </div>
        </div>
      </div>
      <div className={styles.containerAllTariffs}>
        <div className={styles.title}>Все тарифы</div>
        <div className={styles.tariffs}>
          <div className={styles.tariff}>
            <div className={styles.tariffTitle}>
              Интерпрайз
            </div>
            <div className={styles.tariffSubTitle}>
              Lorem ipsum dolor sit amet consectetur. Arcu nunc varius convallis urna vehicula eget
              purus pellentesque tristique. Neque.
            </div>
            <div className={styles.tariffCheck}>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
            </div>
            <div className={styles.price}>
              <div className={styles.priceByRequest}>
                Цена по запросу
              </div>
            </div>
            <Button>Отправить заявку</Button>
          </div>
          <div className={styles.tariff}>
            <div className={styles.tariffTitle}>
              Профессиональный
              <span>
                <RetangleIcon />
                Популярный
              </span>
            </div>
            <div className={styles.tariffSubTitle}>
              Lorem ipsum dolor sit amet consectetur. Arcu nunc varius convallis urna vehicula eget
              purus pellentesque tristique. Neque.
            </div>
            <div className={styles.tariffCheck}>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
            </div>
            <div className={styles.price}>
              <div>49 890 руб/мес</div>
              <div className={styles.priceOr}>или</div>
              <div>
                645 350 руб/год
                <span className={styles.priceDiscount}>-25%</span>
              </div>
            </div>
            <Button disabled={true}>Подключен</Button>
          </div>
          <div className={styles.tariff}>
            <div className={styles.tariffTitle}>
              Базовый
            </div>
            <div className={styles.tariffSubTitle}>
              Lorem ipsum dolor sit amet consectetur. Arcu nunc varius convallis urna vehicula eget
              purus pellentesque tristique. Neque.
            </div>
            <div className={styles.tariffCheck}>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
            </div>
            <div className={styles.price}>
              <div>49 890 руб/мес</div>
              <div className={styles.priceOr}>или</div>
              <div>
                645 350 руб/год
                <span className={styles.priceDiscount}>-25%</span>
              </div>
            </div>
            <Button>Подключить</Button>
          </div>
          <div className={styles.tariff}>
            <div className={styles.tariffTitle}>
              Начинающий
            </div>
            <div className={styles.tariffSubTitle}>
              Lorem ipsum dolor sit amet consectetur. Arcu nunc varius convallis urna vehicula eget
              purus pellentesque tristique. Neque.
            </div>
            <div className={styles.tariffCheck}>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="#99A1B7" />
                Название функционала
              </div>
            </div>
            <div className={styles.price}>
              <div>49 890 руб/мес</div>
              <div className={styles.priceOr}>или</div>
              <div>
                645 350 руб/год
                <span className={styles.priceDiscount}>-25%</span>
              </div>
            </div>
            <Button>Подключить</Button>
          </div>
        </div>
      </div>
      <HistoryPayModal isOpen={openHistoryPay} onClose={setOpenHistoryPay}/>
    </div>
  );
}