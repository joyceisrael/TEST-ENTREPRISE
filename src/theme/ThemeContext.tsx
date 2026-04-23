import React, { createContext, useContext } from 'react';
import { colors, gradients } from './colors';

interface ThemeContextType {
  colors: typeof colors;
  gradients: typeof gradients;
}

const ThemeContext = createContext<ThemeContextType>({
  colors,
  gradients,
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ThemeContext.Provider value={{ colors, gradients }}>
      {children}
    </ThemeContext.Provider>
  );
};
