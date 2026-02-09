'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { ThemeName } from '../tokens/colors';

interface ThemeContextValue {
  theme: ThemeName;
  setTheme?: (theme: ThemeName) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'wb', // default theme
});

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  theme: ThemeName;
  children: ReactNode;
  setTheme?: (theme: ThemeName) => void;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  theme,
  children,
  setTheme,
}) => {
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <div data-theme={theme} className="theme-root">
        {children}
      </div>
    </ThemeContext.Provider>
  );
};