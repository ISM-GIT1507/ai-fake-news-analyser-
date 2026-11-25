import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export const THEMES = [
  {
    id: 'sage-light',
    name: 'Sage Green',
    accent: '#16A34A',
    description: 'Clean white with gentle sage green and crisp slate typography',
  },
  {
    id: 'mint-light',
    name: 'Mint Clean',
    accent: '#059669',
    description: 'Soft white with fresh mint green accents and subtle borders',
  },
  {
    id: 'forest-editorial',
    name: 'Forest Editorial',
    accent: '#15803D',
    description: 'Classic editorial layout with deep evergreen touches',
  },
];

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('app-theme') || 'sage-light';
  });

  useEffect(() => {
    localStorage.setItem('app-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
