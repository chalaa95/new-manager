export const APP_NAME = 'Boosto';
export const APP_VERSION = '1.0.0';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'home', path: '/' },
  { id: 'sales', label: 'Sales / POS', icon: 'dollar', path: '/sales' },
  { id: 'products', label: 'Products', icon: 'box', path: '/products' },
  { id: 'storage', label: 'Storage', icon: 'warehouse', path: '/storage' },
  { id: 'preproduct', label: 'Pre-product', icon: 'flask', path: '/preproduct' },
  { id: 'purchases', label: 'Purchases', icon: 'cart', path: '/purchases' },
  { id: 'expenses', label: 'Expenses', icon: 'receipt', path: '/expenses' },
  { id: 'workers', label: 'Workers', icon: 'users', path: '/workers' },
];

export const BREAKPOINTS = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
};

export const STORAGE_KEYS = {
  USER: 'bd_user',
  THEME: 'bd_theme',
  SIDEBAR_COLLAPSED: 'bd_sidebar_collapsed',
};