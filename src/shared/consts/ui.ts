export const ICON_SIZES = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
} as const;

export const COMPONENT_SIZES = ['xxs', 'xs', 'sm', 'md', 'lg'] as const;
export type ComponentSize = (typeof COMPONENT_SIZES)[number];

export const SPINNER_SIZE_MAP: Record<ComponentSize, number> = {
  xxs: ICON_SIZES.xs,
  xs: ICON_SIZES.xs,
  sm: ICON_SIZES.sm,
  md: ICON_SIZES.sm,
  lg: ICON_SIZES.md,
} as const;

export const BUTTON_VARIANTS = [
  'primary',
  'secondary',
  'primary-disabled',
  'outline',
  'ghost',
  'ghost-danger',
  'link',
] as const;
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

export const SPINNER_COLOR_MAP: Record<ButtonVariant, string> = {
  primary: 'text-white',
  secondary: 'text-gray-700',
  'primary-disabled': 'text-gray-500',
  outline: 'text-gray-700',
  ghost: 'text-current',
  'ghost-danger': 'text-danger-500',
  link: 'text-primary-500',
} as const;

// fallback
export const FALLBACKS = {
  CURRENT_COLOR: 'currentColor',
  DEFAULT_SIZE: 'md',
} as const;
