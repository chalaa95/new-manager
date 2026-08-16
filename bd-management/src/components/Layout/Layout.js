import React, { useState, useEffect } from 'react';
import { useTheme } from '../../themes/ThemeProvider';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileNav from './MobileNav';

const Layout = ({ children, pageTitle }) => {
  const { theme } = useTheme();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const layoutStyle = {
    display: 'flex',
    minHeight: '100vh',
    background: theme.bgPage,
    fontFamily: theme.fontSans,
  };

  const mainStyle = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    minHeight: '100vh',
  };

  const contentStyle = {
    flex: 1,
    padding: isMobile ? theme.space4 : `${theme.space5} ${theme.space6}`,
    overflowY: 'auto',
    paddingBottom: isMobile ? '80px' : theme.space5,
  };

  return (
    <div style={layoutStyle}>
      {!isMobile && <Sidebar collapsed={sidebarCollapsed} />}
      <div style={mainStyle}>
        <Header
          onMenuToggle={() => setSidebarCollapsed(c => !c)}
          pageTitle={pageTitle}
        />
        <main style={contentStyle}>
          {children}
        </main>
      </div>
      {isMobile && <MobileNav />}
    </div>
  );
};

export default Layout;