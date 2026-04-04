import {
  ExpenseAccountingData,
  ExpenseRecord,
} from '@/features/unit/expense-accounting/model/types';

export const DATA: ExpenseAccountingData = {
  options: [
    {
      barcode: '2000123456781',
      techSize: 'S',
    },
    {
      barcode: '2000123456782',
      techSize: 'M',
    },
    {
      barcode: '2000123456783',
      techSize: 'L',
    },
    {
      barcode: '2000123456784',
      techSize: 'XL',
    },
    {
      barcode: '2000123456785',
      techSize: 'XXL',
    },
  ],
  records: [
    {
      isSaved: false,
      entryDate: new Date('2024-01-01'),
      items: [
        {
          barcode: '2000123456781',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          barcode: '2000123456782',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          barcode: '2000123456783',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          barcode: '2000123456784',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          barcode: '2000123456785',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
      ],
    },
    {
      isSaved: true,
      entryDate: new Date('2024-01-04'),
      items: [
        {
          barcode: '2000123456781',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          barcode: '2000123456782',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          barcode: '2000123456783',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          barcode: '2000123456784',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
        {
          barcode: '2000123456785',
          sebesRub: 100.5,
          markirovkaRub: 10,
          additionalCosts: 5,
        },
      ],
    },
  ],
};

export const createNewRecord: () => ExpenseRecord = () => ({
  isSaved: false,
  entryDate: new Date(Math.floor(Math.random() * 23123214213)),
  items: [
    {
      barcode: '2000123456781',
      sebesRub: 0,
      markirovkaRub: 0,
      additionalCosts: 0,
    },
    {
      barcode: '2000123456782',
      sebesRub: 0,
      markirovkaRub: 0,
      additionalCosts: 0,
    },
    {
      barcode: '2000123456783',
      sebesRub: 0,
      markirovkaRub: 0,
      additionalCosts: 0,
    },
    {
      barcode: '2000123456784',
      sebesRub: 0,
      markirovkaRub: 0,
      additionalCosts: 0,
    },
    {
      barcode: '2000123456785',
      sebesRub: 0,
      markirovkaRub: 0,
      additionalCosts: 0,
    },
  ],
});
