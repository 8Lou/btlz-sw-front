import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';
import checkFile from 'eslint-plugin-check-file';
import importPlugin from 'eslint-plugin-import';
import reactPlugin from 'eslint-plugin-react';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    plugins: {
      'check-file': checkFile,
      import: importPlugin,
      react: reactPlugin,
    },
    settings: {
      react: {
        version: 'detect',
      },
      'import/resolver': {
        typescript: {
          project: './tsconfig.json',
        },
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-restricted-types': [
        'warn',
        {
          types: {
            FC: {
              message: 'Используйте явную типизацию props через ({ ... }: Props), а не React.FC.',
            },
            FunctionComponent: {
              message: 'Используйте явную типизацию props через ({ ... }: Props).',
            },
            'React.FC': {
              message: 'Используйте явную типизацию props через ({ ... }: Props), а не React.FC.',
            },
            'React.FunctionComponent': {
              message: 'Используйте явную типизацию props через ({ ... }: Props).',
            },
          },
        },
      ],
      'no-nested-ternary': 'warn',
      'no-else-return': ['warn', { allowElseIf: false }],
      'no-useless-return': 'warn',
      'arrow-body-style': ['warn', 'as-needed', { requireReturnForObjectLiteral: false }],
      'object-shorthand': ['warn', 'always'],
      'padding-line-between-statements': [
        'warn',
        { blankLine: 'always', prev: 'directive', next: '*' },
        { blankLine: 'any', prev: 'directive', next: 'directive' },
        { blankLine: 'always', prev: 'import', next: '*' },
        { blankLine: 'any', prev: 'import', next: 'import' },
        { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
        { blankLine: 'any', prev: ['const', 'let', 'var'], next: ['const', 'let', 'var'] },
        { blankLine: 'always', prev: '*', next: ['if', 'for', 'while', 'switch', 'try'] },
        { blankLine: 'always', prev: ['if', 'for', 'while', 'switch', 'try'], next: '*' },
        { blankLine: 'always', prev: '*', next: 'return' },
      ],
      'prefer-const': [
        'warn',
        {
          destructuring: 'all',
          ignoreReadBeforeAssign: true,
        },
      ],
      'prefer-template': 'warn',
      'react/function-component-definition': [
        'warn',
        {
          namedComponents: 'arrow-function',
          unnamedComponents: 'arrow-function',
        },
      ],
      'react/jsx-no-bind': [
        'warn',
        {
          allowArrowFunctions: false,
          allowBind: false,
          allowFunctions: false,
          ignoreDOMComponents: true,
          ignoreRefs: true,
        },
      ],
      'react/no-array-index-key': 'warn',
      'no-restricted-imports': [
        'warn',
        {
          patterns: [
            {
              regex: '^@/(components|features|shared|widgets)/.+/[A-Z][^/]*$',
              caseSensitive: true,
              message: 'Импортируйте модуль через его публичный index.ts API.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.{jsx,tsx}'],
    ignores: [
      'src/**/index.{jsx,tsx}',
      'src/app/**/page.{jsx,tsx}',
      'src/app/**/layout.{jsx,tsx}',
      'src/app/**/loading.{jsx,tsx}',
      'src/app/**/error.{jsx,tsx}',
      'src/app/**/global-error.{jsx,tsx}',
      'src/app/**/not-found.{jsx,tsx}',
      'src/app/**/template.{jsx,tsx}',
      'src/app/**/default.{jsx,tsx}',
      'src/**/*.test.{jsx,tsx}',
      'src/**/*.stories.{jsx,tsx}',
      'src/**/use*.{jsx,tsx}',
    ],
    rules: {
      'check-file/filename-naming-convention': [
        'warn',
        {
          '**/*.{jsx,tsx}': 'PASCAL_CASE',
        },
        {
          ignoreMiddleExtensions: true,
        },
      ],
    },
  },
];

export default eslintConfig;
