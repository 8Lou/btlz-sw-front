export const isDevEnvironment = !!process && process.env.NEXT_PUBLIC_ENV === 'development';
export const isQaEnvironment = !!process && process.env.NEXT_PUBLIC_ENV === 'qa';
export const isProdEnvironment = !!process && process.env.NEXT_PUBLIC_ENV === 'production';

export const isTestEnabled = isDevEnvironment || isQaEnvironment;
export const isAllEnabled = isDevEnvironment || isQaEnvironment || isProdEnvironment;
