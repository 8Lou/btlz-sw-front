import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import '../../app/globals.css';
import {
  ExpenseAccountingData,
  ExpenseRecord,
} from '../../features/unit/expense-accounting/model/types';
import { ExpenseAccountingTable } from '../../features/unit/expense-accounting/ui';

const DATA: ExpenseAccountingData = {
  options: [
    {
      barcode: '2000123456781',
      size: 'S',
    },
    {
      barcode: '2000123456782',
      size: 'M',
    },
    {
      barcode: '2000123456783',
      size: 'L',
    },
    {
      barcode: '2000123456784',
      size: 'XL',
    },
    {
      barcode: '2000123456785',
      size: 'XXL',
    },
  ],
  records: [
    {
      id: 1,
      isSaved: false,
      dateFrom: new Date('2024-01-01'),
      items: [
        {
          nmId: 3412345678,
          barcode: '2000123456781',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          nmId: 3412345678,
          barcode: '2000123456782',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          nmId: 1223456478,
          barcode: '2000123456783',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          nmId: 1233445678,
          barcode: '2000123456784',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          nmId: 1234536748,
          barcode: '2000123456785',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
      ],
    },
    {
      id: 2,
      isSaved: true,
      dateFrom: new Date('2024-01-04'),
      items: [
        {
          nmId: 12343456478,
          barcode: '2000123456781',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          nmId: 123456478,
          barcode: '2000123456782',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          nmId: 123456478,
          barcode: '2000123456783',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          nmId: 1234567438,
          barcode: '2000123456784',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          nmId: 12342432342,
          barcode: '2000123456785',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
      ],
    },
  ],
};

let i = 3;

const createNewRecord: () => ExpenseRecord = () => ({
  id: i++,
  isSaved: false,
  dateFrom: new Date(Math.floor(Math.random() * 23123214213)),
  items: [
    {
      nmId: 123456782,
      barcode: '2000123456781',
      sebesRub: 100.5,
      markirovkaRub: 10,
      additionalCosts: 5,
    },
    {
      nmId: 1234567348,
      barcode: '2000123456782',
      sebesRub: 100.5,
      markirovkaRub: 10,
      additionalCosts: 5,
    },
    {
      nmId: 1234567834,
      barcode: '2000123456783',
      sebesRub: 100.5,
      markirovkaRub: 10,
      additionalCosts: 5,
    },
    {
      nmId: 1234567824322,
      barcode: '2000123456784',
      sebesRub: 100.5,
      markirovkaRub: 10,
      additionalCosts: 5,
    },
    {
      nmId: 1234567843,
      barcode: '2000123456785',
      sebesRub: 100.5,
      markirovkaRub: 10,
      additionalCosts: 5,
    },
  ],
});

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

export const Primary: Story = {
  args: {
    primary: true,
    label: 'ExpenseAccountingTable',
  },
};
