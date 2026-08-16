import React, { createContext, useState, useCallback, useContext } from 'react';
import defaultTheme from './defaultTheme';
import darkTheme from './darkTheme';

const themes = {
  default: defaultTheme,
  dark: darkTheme,
};

export const ThemeContext = createContext();

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be inside ThemeProvider');
  return ctx;
};

export const ThemeProvider = ({ children }) => {
  const [currentThemeName, setCurrentThemeName] = useState('default');

  const theme = themes[currentThemeName] || themes.default;

  const setTheme = useCallback((name) => {
    if (themes[name]) setCurrentThemeName(name);
  }, []);

  const toggleTheme = useCallback(() => {
    setCurrentThemeName(prev => prev === 'default' ? 'dark' : 'default');
  }, []);

  const registerTheme = useCallback((name, themeObj) => {
    themes[name] = themeObj;
  }, []);

  const value = {
    theme,
    currentThemeName,
    setTheme,
    toggleTheme,
    registerTheme,
    availableThemes: Object.keys(themes),
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;