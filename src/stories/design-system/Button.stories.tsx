import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Button, ThemeProvider } from '../../shared/design-system';

const meta = {
  title: 'Button',
  component: Button,
  parameters: { layout: 'centered' },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'outline', 'ghost', 'danger', 'link'] },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
  },
  decorators: [(Story) => <ThemeProvider theme="wb"><Story /></ThemeProvider>],
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { children: 'Button' } };
export const Secondary: Story = { args: { variant: 'secondary', children: 'Button' } };
export const Outline: Story = { args: { variant: 'outline', children: 'Button' } };
export const Loading: Story = { args: { loading: true, children: 'Loading' } };
export const Disabled: Story = { args: { disabled: true, children: 'Disabled' } };
export const LongText: Story = { args: { children: '+ Добавить новый токен в систему' } };
export const LongTextWithIcon: Story = { 
  args: { 
    children: '+ Добавить новый токен в систему',
    leftIcon: <span>+</span>
  } 
};