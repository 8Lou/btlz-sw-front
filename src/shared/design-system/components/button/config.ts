import { colorTokens, ThemeName } from '../../tokens/colors';
import { spacingTokens } from '../../tokens/spacing';
import { typographyTokens } from '../../tokens/typography';

export const buttonVariants = {
  primary: 'primary',
  secondary: 'secondary',
  outline: 'outline',
  ghost: 'ghost',
  danger: 'danger',
  link: 'link',
} as const;

export const buttonSizes = {
  xs: 'xs',
  sm: 'sm',
  md: 'md',
  lg: 'lg',
  xl: 'xl',
} as const;

export type ButtonVariant = keyof typeof buttonVariants;
export type ButtonSize = keyof typeof buttonSizes;

export interface ButtonVariantStyles {
  backgroundColor: string;
  color: string;
  borderColor: string;
  hoverBackgroundColor: string;
  hoverColor?: string;
  hoverBorderColor?: string;
  activeBackgroundColor: string;
  activeColor?: string;
  activeBorderColor?: string;
  disabledBackgroundColor: string;
  disabledColor: string;
  disabledBorderColor?: string;
  focusRingColor: string;
}

export interface ButtonConfig {
  base: string;
  variants: Record<ButtonVariant, ButtonVariantStyles>;
  sizes: Record<ButtonSize, {
    padding: string;
    fontSize: string;
    lineHeight: string;
    minHeight: string;
  }>;
}

export const createButtonConfig = (theme: ThemeName): ButtonConfig => {
  const colors = colorTokens[theme];

  return {
    base: 'inline-flex items-center justify-center font-medium rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed border whitespace-nowrap',

    variants: {
      primary: {
        backgroundColor: colors.primary[500],
        color: '#ffffff',
        borderColor: 'transparent',
        hoverBackgroundColor: colors.primary[600],
        activeBackgroundColor: colors.primary[700],
        disabledBackgroundColor: colors.neutral[300],
        disabledColor: colors.neutral[500],
        focusRingColor: colors.primary[500],
      },
      secondary: {
        backgroundColor: colors.neutral[100],
        color: colors.neutral[700],
        borderColor: 'transparent',
        hoverBackgroundColor: colors.neutral[200],
        activeBackgroundColor: colors.neutral[300],
        disabledBackgroundColor: colors.neutral[100],
        disabledColor: colors.neutral[400],
        focusRingColor: colors.neutral[500],
      },
      outline: {
        backgroundColor: 'transparent',
        color: colors.neutral[700],
        borderColor: colors.neutral[300],
        hoverBackgroundColor: colors.neutral[50],
        hoverBorderColor: colors.neutral[400],
        activeBackgroundColor: colors.neutral[100],
        disabledBackgroundColor: 'transparent',
        disabledColor: colors.neutral[400],
        disabledBorderColor: colors.neutral[200],
        focusRingColor: colors.primary[500],
      },
      ghost: {
        backgroundColor: 'transparent',
        color: colors.neutral[700],
        borderColor: 'transparent',
        hoverBackgroundColor: colors.neutral[100],
        activeBackgroundColor: colors.neutral[200],
        disabledBackgroundColor: 'transparent',
        disabledColor: colors.neutral[400],
        focusRingColor: colors.neutral[500],
      },
      danger: {
        backgroundColor: colors.danger[500],
        color: '#ffffff',
        borderColor: 'transparent',
        hoverBackgroundColor: colors.danger[600],
        activeBackgroundColor: colors.danger[700],
        disabledBackgroundColor: colors.neutral[300],
        disabledColor: colors.neutral[500],
        focusRingColor: colors.danger[500],
      },
      link: {
        backgroundColor: 'transparent',
        color: colors.primary[500],
        borderColor: 'transparent',
        hoverBackgroundColor: 'transparent',
        hoverColor: colors.primary[600],
        activeBackgroundColor: 'transparent',
        activeColor: colors.primary[700],
        disabledBackgroundColor: 'transparent',
        disabledColor: colors.neutral[400],
        focusRingColor: colors.primary[500],
      },
    },

    sizes: {
      xs: {
        padding: `${spacingTokens[1]} ${spacingTokens[2]}`,
        fontSize: typographyTokens.fontSize.xs,
        lineHeight: typographyTokens.lineHeight.tight,
        minHeight: '1.5rem', // 24px
      },
      sm: {
        padding: `${spacingTokens[2]} ${spacingTokens[3]}`,
        fontSize: typographyTokens.fontSize.sm,
        lineHeight: typographyTokens.lineHeight.tight,
        minHeight: '2rem', // 32px
      },
      md: {
        padding: `${spacingTokens[3]} ${spacingTokens[4]}`,
        fontSize: typographyTokens.fontSize.sm,
        lineHeight: typographyTokens.lineHeight.tight,
        minHeight: '2.5rem', // 40px
      },
      lg: {
        padding: `${spacingTokens[3]} ${spacingTokens[6]}`,
        fontSize: typographyTokens.fontSize.base,
        lineHeight: typographyTokens.lineHeight.tight,
        minHeight: '3rem', // 48px
      },
      xl: {
        padding: `${spacingTokens[4]} ${spacingTokens[8]}`,
        fontSize: typographyTokens.fontSize.lg,
        lineHeight: typographyTokens.lineHeight.tight,
        minHeight: '3.5rem', // 56px
      },
    },
  };
};