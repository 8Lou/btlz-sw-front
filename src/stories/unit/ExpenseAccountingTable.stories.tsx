import { ExpenseAccountingTable } from '../../features/unit/expense-accounting';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import '../../app/globals.scss';
import { createNewRecord, DATA } from './mockData';

const ExpenseAccountingTableStory = () => {
  const [data, setData] = useState(DATA);

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          width: '900px',
        }}
      >
        <ExpenseAccountingTable
          data={data}
          onClose={() => alert('closed')}
          onAddRecord={() => {
            setData({ ...data, records: [createNewRecord(), ...data.records] });
          }}
        />
      </div>
    </div>
  );
};

const meta = {
  component: ExpenseAccountingTableStory,
} satisfies Meta<typeof ExpenseAccountingTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DummyUI: Story = {
  args: {
    label: 'ExpenseAccounting',
  },
};
