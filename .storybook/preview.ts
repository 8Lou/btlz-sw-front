import type { Preview } from '@storybook/nextjs-vite'
import '../src/app/globals.css';

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
    backgrounds: {
      default: 'light',
      values: [
        { name: 'light', value: '#ffffff' },
        { name: 'gray', value: '#f8fafc' },
        { name: 'dark', value: '#1f2937' },
      ],
    },
  },
  globalTypes: {
    theme: {
      description: 'Theme',
      defaultValue: 'wb',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'wb', title: 'WB', left: '🟣' },
          { value: 'ozon', title: 'Ozon', left: '🔵' },
        ],
        dynamicTitle: true,
      },
    },
  },
};

export default preview;