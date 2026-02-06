/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/shared/**/*.{js,ts,jsx,tsx,mdx}',
    './src/stories/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      spacing: {
        'page-padding-y': '23px',
        'table-margin-top': '5px',
        'table-border-radius': '9px',
        '70': '70px',
      },
      colors: {
        'text-primary': '#252F4A',
        'bg-hover': '#F9F9F9',
        'border-input': '#C4CADA',
        'gray-60': '#78829D',
        'brand-violet': '#762ADA',
        'gray-10': '#F1F1F4',
        'gray-20': '#DBDFE9',
        'black-10': '#090E1C',
      },
      borderRadius: {
        'table': '9px',
      },
      keyframes: {
        blink: {
          '0%': { opacity: '1' },
          '49%': { opacity: '1' },
          '50%': { opacity: '0' },
          '100%': { opacity: '0' },
        },
      },
      animation: {
        blink: 'blink 1s linear infinite',
      },
    },
  },
  plugins: [],
  safelist: [
    // Safelist dynamic color classes for themes
    {
      pattern: /bg-\[#[0-9a-fA-F]{6}\]/,
    },
    {
      pattern: /text-\[#[0-9a-fA-F]{6}\]/,
    },
    {
      pattern: /border-\[#[0-9a-fA-F]{6}\]/,
    },
    {
      pattern: /ring-\[#[0-9a-fA-F]{6}\]/,
    },
    {
      pattern: /hover:bg-\[#[0-9a-fA-F]{6}\]/,
    },
    {
      pattern: /hover:text-\[#[0-9a-fA-F]{6}\]/,
    },
    {
      pattern: /hover:border-\[#[0-9a-fA-F]{6}\]/,
    },
    {
      pattern: /active:bg-\[#[0-9a-fA-F]{6}\]/,
    },
    {
      pattern: /active:text-\[#[0-9a-fA-F]{6}\]/,
    },
    {
      pattern: /disabled:bg-\[#[0-9a-fA-F]{6}\]/,
    },
    {
      pattern: /disabled:text-\[#[0-9a-fA-F]{6}\]/,
    },
    {
      pattern: /disabled:border-\[#[0-9a-fA-F]{6}\]/,
    },
    {
      pattern: /focus:ring-\[#[0-9a-fA-F]{6}\]/,
    },
  ],
};