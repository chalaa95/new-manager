import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../themes/ThemeProvider';
import { NAV_ITEMS } from '../../utils/constants';

const MobileNav = () => {
  const { theme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname === path;

  const navStyle = {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    background: theme.bgSidebar,
    borderTop: `1px solid ${theme.borderLight}`,
    display: 'flex',
    justifyContent: 'space-around',
    padding: `${theme.space2} 0`,
    zIndex: theme.zSticky,
  };

  const itemStyle = (active) => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px',
    padding: `${theme.space1} ${theme.space2}`,
    borderRadius: theme.radiusMd,
    color: active ? theme.primaryNavy : theme.textLight,
    fontSize: '10px',
    fontWeight: 500,
    cursor: 'pointer',
  });

  const iconMap = {
    home: '⌂', dollar: '$', box: '◈', warehouse: '▤',
    flask: '⚗', cart: '🛒', receipt: '📄', users: '👤',
  };

  return (
    <nav style={navStyle}>
      {NAV_ITEMS.map((item) => (
        <div
          key={item.id}
          style={itemStyle(isActive(item.path))}
          onClick={() => navigate(item.path)}
        >
          <span style={{ fontSize: '20px' }}>{iconMap[item.icon]}</span>
          <span>{item.label.split(' ')[0]}</span>
        </div>
      ))}
    </nav>
  );
};

export default MobileNav;