import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Select } from '../../../shared/ui/atoms/select';

const options: { value: string; label: string }[] = [
  { value: 'Все', label: 'Все' },
  { value: '14764_1003_поло_графит', label: '14764_1003_поло_графит' },
  { value: '14764_9500_поло_черный', label: '14764_9500_поло_черный' },
  { value: '30701_5531_джемпер_бежевый', label: '30701_5531_джемпер_бежевый' },
  { value: '30701_9500_джемпер_черный', label: '30701_9500_джемпер_черный' },
  { value: '30704_10082_стойка_серый', label: '30704_10082_стойка_серый' },
  { value: '30704_9500_стойка_черный', label: '30704_9500_стойка_черный' },
  { value: '30706_4100_горло_белый', label: '30706_4100_горло_белый' },
  { value: '30706_5531_горло_бежевый', label: '30706_5531_горло_бежевый' },
  { value: '30706_9500_горло_черный', label: '30706_9500_горло_черный' },
  { value: 'bolv', label: 'bolv' },
  { value: 'bolv2', label: 'bolv2' },
  { value: 'bolv3', label: 'bolv3' },
  { value: 'bolv7', label: 'bolv7' },
  { value: 'bolv8', label: 'bolv8' },
  { value: 'bolv9', label: 'bolv9' },
  { value: 'bridzhi_blue', label: 'bridzhi_blue' },
  { value: 'bridzhi_blue(2)', label: 'bridzhi_blue(2)' },
  { value: 'bridzhi_grey', label: 'bridzhi_grey' },
  { value: 'bridzhi_grey(2)', label: 'bridzhi_grey(2)' },
  { value: 'bridzhi_uzor_blue', label: 'bridzhi_uzor_blue' },
  { value: 'bridzhi_uzor_grey', label: 'bridzhi_uzor_grey' },
  { value: 'deshedder perchatka', label: 'deshedder perchatka' },
  { value: 'lampa_bluetooth', label: 'lampa_bluetooth' },
  { value: 'skinny_bezh', label: 'skinny_bezh' },
  { value: 'skinny_black', label: 'skinny_black' },
  { value: 'skinny_blue', label: 'skinny_blue' },
  { value: 'skinny_dark_grey', label: 'skinny_dark_grey' },
  { value: 'skinny_grey', label: 'skinny_grey' },
  { value: 'skinny_white', label: 'skinny_white' },
  { value: 'test sviter', label: 'test sviter' },
  { value: 'tochilka_01', label: 'tochilka_01' },
  { value: 'Жджинсовка_сер', label: 'Жджинсовка_сер' },
  { value: 'когтерез', label: 'когтерез' },
  { value: 'когтерезболв', label: 'когтерезболв' },
  { value: 'когтерез_гриндер', label: 'когтерез_гриндер' },
  { value: 'кружева2_5шт', label: 'кружева2_5шт' },
  { value: 'кружева_5шт', label: 'кружева_5шт' },
  { value: 'Мполузамок_оливковый', label: 'Мполузамок_оливковый' },
  { value: 'Мполузамок_серый', label: 'Мполузамок_серый' },
  { value: 'Мполузамок_черн', label: 'Мполузамок_черн' },
  { value: 'свитер_верт_полос_беж', label: 'свитер_верт_полос_беж' },
  { value: 'свитер_верт_полос_бел', label: 'свитер_верт_полос_бел' },
  { value: 'свитер_верт_полос_роз', label: 'свитер_верт_полос_роз' },
  { value: 'свитер_вяз_полоз_зел', label: 'свитер_вяз_полоз_зел' },
  { value: 'свитер_вяз_полос_син', label: 'свитер_вяз_полос_син' },
  { value: 'свитер_вяз_полос_черн', label: 'свитер_вяз_полос_черн' },
  { value: 'свитер_гориз_полоз_чер', label: 'свитер_гориз_полоз_чер' },
  { value: 'свитер_гориз_полос_коричн', label: 'свитер_гориз_полос_коричн' },
  { value: 'свитер_облака', label: 'свитер_облака' },
  { value: 'свитер_рваный_бел', label: 'свитер_рваный_бел' },
  { value: 'свитер_рваный_черн', label: 'свитер_рваный_черн' },
  { value: 'свитер_теплыйжемч_беж', label: 'свитер_теплыйжемч_беж' },
  { value: 'свитер_теплыйжемч_бел', label: 'свитер_теплыйжемч_бел' },
  { value: 'свитер_теплыйжемч_черн', label: 'свитер_теплыйжемч_черн' },
  { value: 'Синий', label: 'Синий' },
];

const SelectStory = () => {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <Select options={options} size="sm" />
      <Select options={options} size="md" />
      <Select options={options} size="lg" />
    </div>
  );
};

const meta = {
  component: SelectStory,
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    primary: true,
    label: 'Select',
  },
};
