import { ExpenseAccounting, ProductOption } from '../../features/unit/expense-accounting/';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '../../app/globals.scss';

const queryClient = new QueryClient();

const ExpenseAccountingStory = (props: {
  workspaceId: number;
  nmId: number;
  productOptions: ProductOption[];
}) => {
  return (
    <QueryClientProvider client={queryClient}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: '1400px',
          }}
        >
          <ExpenseAccounting {...props} />
        </div>
      </div>
    </QueryClientProvider>
  );
};

const meta = {
  component: ExpenseAccountingStory,
  args: {
    workspaceId: 70,
    nmId: 1000001,
  },
} satisfies Meta<typeof ExpenseAccountingStory>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MockAPI: Story = {
  args: {
    workspaceId: 70,
    nmId: 1000001,
    productOptions: [
      {
        barcode: '2000000001000001000',
        techSize: '44-46',
      },
      {
        barcode: '2000000001000001001',
        techSize: '48-50',
      },
      {
        barcode: '2000000001000001002',
        techSize: '50-52',
      },
      {
        barcode: '2000000001000001003',
        techSize: '52-54',
      },
      {
        barcode: '2000000001000001004',
        techSize: '54-56',
      },
    ],
  },
};
