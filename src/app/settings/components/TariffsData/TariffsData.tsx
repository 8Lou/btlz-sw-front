import styles from './TariffsData.module.scss';
import Button from '@/shared/ui/button/Button';
import Input from '@/shared/ui/input/Input';
import RetangleIcon from '@/icons/RetangleIcon';
import CheckIcon from '@/icons/CheckIcon';
import HistoryPayModal from '@/app/settings/components/HistoryPayModal/HistoryPayModal';
import PaymentMethodModal from '@/app/settings/components/PaymentMethodModal/PaymentMethodModal';
import SettingsSectionBlock from '@/app/settings/components/SettingsSectionBlock/SettingsSectionBlock';
import SettingsSectionFormRow from '@/app/settings/components/SettingsSectionForm/SettingsSectionFormRow';
import { useState } from 'react';

export default function TariffsData() {
  const [openHistoryPay, setOpenHistoryPay] = useState<boolean>(false);
  const [openPaymentMethod, setOpenPaymentMethod] = useState<boolean>(false);
  return (
    <div>
      <SettingsSectionBlock
        title="Текущий тариф"
        actions={
          <>
            <Button size="md" className="w-57.5!">
              Подключить автопродление
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => setOpenPaymentMethod(true)}
              className="w-40!"
            >
              Оплатить
            </Button>
            <Button
              size="md"
              variant="secondary"
              onClick={() => setOpenHistoryPay(!openHistoryPay)}
              className="w-40!"
            >
              История оплаты
            </Button>
          </>
        }
      >
        <SettingsSectionFormRow
          fields={[
            <Input
              key="tariff"
              label="Тариф"
              value="Профессиональный"
              readOnly
              type="text"
              className="w-57.5!"
            />,
            <Input
              key="date"
              label="Дата подключения"
              value="20.08.2025"
              readOnly
              type="text"
              className="w-40!"
            />,
            <Input
              key="activeUntil"
              label="Активен до"
              value="20.09.2025 (5 дней)"
              readOnly
              type="text"
              className="w-40!"
            />,
          ]}
        />
      </SettingsSectionBlock>
      <div className={styles.containerAllTariffs}>
        <div className={styles.title}>Все тарифы</div>
        <div className={styles.tariffs}>
          <div className={styles.tariff}>
            <div className={styles.tariffTitle}>Интерпрайз</div>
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
            </div>
            <div className={styles.price}>
              <div className={styles.priceByRequest}>Цена по запросу</div>
            </div>
            <Button size="xxs">Отправить заявку</Button>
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
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="var(--color-gray-500)" />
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
            <Button size="xxs" disabled={true}>
              Подключен
            </Button>
          </div>
          <div className={styles.tariff}>
            <div className={styles.tariffTitle}>Базовый</div>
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
                <CheckIcon color="var(--color-gray-500)" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="var(--color-gray-500)" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="var(--color-gray-500)" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="var(--color-gray-500)" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="var(--color-gray-500)" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="var(--color-gray-500)" />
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
            <Button size="xxs">Подключить</Button>
          </div>
          <div className={styles.tariff}>
            <div className={styles.tariffTitle}>Начинающий</div>
            <div className={styles.tariffSubTitle}>
              Lorem ipsum dolor sit amet consectetur. Arcu nunc varius convallis urna vehicula eget
              purus pellentesque tristique. Neque.
            </div>
            <div className={styles.tariffCheck}>
              <div className={styles.tariffCheckItem}>
                <CheckIcon />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="var(--color-gray-500)" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="var(--color-gray-500)" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="var(--color-gray-500)" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="var(--color-gray-500)" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="var(--color-gray-500)" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="var(--color-gray-500)" />
                Название функционала
              </div>
              <div className={styles.tariffCheckItemDisable}>
                <CheckIcon color="var(--color-gray-500)" />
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
            <Button size="xxs">Подключить</Button>
          </div>
        </div>
      </div>
      <HistoryPayModal isOpen={openHistoryPay} onClose={setOpenHistoryPay} />
      <PaymentMethodModal isOpen={openPaymentMethod} onClose={() => setOpenPaymentMethod(false)} />
    </div>
  );
}
