import React from 'react';
import { useTheme } from '../../themes/ThemeProvider';
import { useAuth } from '../../context/AuthContext';

const Header = ({ onMenuToggle, pageTitle = '' }) => {
  const { theme, toggleTheme, currentThemeName } = useTheme();
  const { user } = useAuth();

  const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: `${theme.space4} ${theme.space5}`,
    background: theme.bgPage,
    borderBottom: `1px solid ${theme.borderLight}`,
  };

  return (
    <header style={headerStyle}>
      <div style={{ display: 'flex', alignItems: 'center', gap: theme.space3 }}>
        <button
          onClick={onMenuToggle}
          style={{
            background: 'none',
            border: 'none',
            fontSize: '20px',
            cursor: 'pointer',
            color: theme.textPrimary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            borderRadius: theme.radiusMd,
          }}
        >
          ☰
        </button>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: theme.textPrimary, margin: 0 }}>
          {pageTitle}
        </h1>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: theme.space3 }}>
        <button
          onClick={toggleTheme}
          style={{
            background: theme.bgCard,
            border: `1px solid ${theme.borderMedium}`,
            borderRadius: theme.radiusMd,
            padding: `${theme.space2} ${theme.space3}`,
            cursor: 'pointer',
            fontSize: '13px',
            color: theme.textSecondary,
          }}
        >
          {currentThemeName === 'default' ? '🌙' : '☀️'} {currentThemeName}
        </button>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: theme.radiusFull,
          background: theme.tan,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 600,
          fontSize: '13px',
          color: theme.primaryNavy,
        }}>
          {user?.name?.[0] || 'U'}
        </div>
      </div>
    </header>
  );
};

export default Header;