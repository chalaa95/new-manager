import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../themes/ThemeProvider';
import { useAuth } from '../../context/AuthContext';
import { NAV_ITEMS } from '../../utils/constants';

const Sidebar = ({ collapsed = false }) => {
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname === path;

  const sidebarStyle = {
    width: collapsed ? '72px' : '240px',
    minWidth: collapsed ? '72px' : '240px',
    background: theme.bgSidebar,
    borderRight: `1px solid ${theme.borderLight}`,
    display: 'flex',
    flexDirection: 'column',
    padding: collapsed ? `${theme.space4} ${theme.space2}` : `${theme.space5} ${theme.space4}`,
    gap: theme.space1,
    transition: theme.transitionNormal,
    flexShrink: 0,
    height: '100vh',
    minHeight: '100vh',
    position: 'sticky',
    top: 0,
    overflow: 'hidden',
    boxSizing: 'border-box',
  };

  const logoStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: theme.space3,
    marginBottom: theme.space6,
    paddingLeft: collapsed ? 0 : theme.space1,
    justifyContent: collapsed ? 'center' : 'flex-start',
    flexShrink: 0,
  };

  const logoDotStyle = {
    width: '32px',
    height: '32px',
    background: theme.tan,
    borderRadius: theme.radiusSm,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '14px',
    color: theme.primaryNavy,
    flexShrink: 0,
  };

  const userCardStyle = {
    display: collapsed ? 'none' : 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: theme.space3,
    padding: `${theme.space5} 0`,
    marginBottom: theme.space4,
    flexShrink: 0,
  };

  const avatarStyle = {
    width: '64px',
    height: '64px',
    borderRadius: theme.radiusFull,
    background: `linear-gradient(135deg, ${theme.tan}, ${theme.tanLight})`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '22px',
    fontWeight: 600,
    color: theme.primaryNavy,
  };

  const navItemStyle = (active) => ({
    display: 'flex',
    alignItems: 'center',
    gap: theme.space3,
    padding: `${theme.space3} ${collapsed ? theme.space2 : theme.space3}`,
    borderRadius: theme.radiusMd,
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
    color: active ? theme.textInverse : theme.textMuted,
    background: active ? theme.primaryNavy : 'transparent',
    transition: theme.transitionFast,
    justifyContent: collapsed ? 'center' : 'flex-start',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  });

  const scrollableNavStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: theme.space1,
    overflowY: 'auto',
    overflowX: 'hidden',
    flex: 1,
    minHeight: 0,
    paddingRight: theme.space1,
  };

  // Custom scrollbar
  const scrollbarCSS = `
    .sidebar-scroll::-webkit-scrollbar { width: 4px; }
    .sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
    .sidebar-scroll::-webkit-scrollbar-thumb { background: ${theme.borderMedium}; border-radius: 4px; }
    .sidebar-scroll::-webkit-scrollbar-thumb:hover { background: ${theme.borderStrong}; }
  `;

  const iconMap = {
    home: '⌂',
    dollar: '$',
    box: '◈',
    warehouse: '▤',
    flask: '⚗',
    cart: '🛒',
    receipt: '📄',
    users: '👤',
  };

  return (
    <aside style={sidebarStyle}>
      <style>{scrollbarCSS}</style>

      <div style={logoStyle}>
        <div style={logoDotStyle}>B</div>
        {!collapsed && <span style={{ fontWeight: 700, fontSize: '18px', color: theme.textPrimary }}>Boosto</span>}
      </div>

      <div style={userCardStyle}>
        <div style={avatarStyle}>
          {user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
        </div>
        <div style={{ fontWeight: 600, fontSize: '15px', color: theme.textPrimary }}>
          {user?.name || 'User'}
        </div>
        <div style={{ fontSize: '12px', color: theme.textMuted }}>
          {user?.role || 'Member'}
        </div>
      </div>

      <nav className="sidebar-scroll" style={scrollableNavStyle}>
        {NAV_ITEMS.map((item) => (
          <div
            key={item.id}
            style={navItemStyle(isActive(item.path))}
            onClick={() => navigate(item.path)}
            title={collapsed ? item.label : ''}
          >
            <span style={{ fontSize: '18px', width: '24px', textAlign: 'center', flexShrink: 0 }}>
              {iconMap[item.icon]}
            </span>
            {!collapsed && <span>{item.label}</span>}
          </div>
        ))}
      </nav>

      <div style={{ flexShrink: 0, paddingTop: theme.space2 }}>
        <div
          style={{ ...navItemStyle(false), color: theme.textMuted }}
          onClick={logout}
        >
          <span style={{ fontSize: '18px', width: '24px', textAlign: 'center', flexShrink: 0 }}>↵</span>
          {!collapsed && <span>Exit</span>}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;