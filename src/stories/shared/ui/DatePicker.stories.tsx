import { useState } from 'react';
import DatePicker from '../../../shared/ui/date-picker';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';

const DatePickerStory = () => {
  const [value, setValue] = useState<Date | null>(new Date(1771241223232));

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <DatePicker selected={value} onSelect={setValue} />
    </div>
  );
};

const meta = {
  component: DatePickerStory,
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    primary: true,
    label: 'DatePicker',
  },
};
