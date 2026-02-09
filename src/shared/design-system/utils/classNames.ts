import clsx, { ClassValue } from 'clsx';

/**
 * Utility function to merge class names
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Creates a variant class name generator
 */
export function createVariantClassNames<T extends Record<string, unknown>>(
  config: T
) {
  return function getVariantClasses<K extends keyof T>(
    variant: K,
    ...additionalClasses: ClassValue[]
  ): string {
    const variantClasses = config[variant];
    if (typeof variantClasses === 'string') {
      return cn(variantClasses, ...additionalClasses);
    }
    if (typeof variantClasses === 'object' && variantClasses !== null) {
      return cn(Object.values(variantClasses), ...additionalClasses);
    }
    return cn(...additionalClasses);
  };
}