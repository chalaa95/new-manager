import React from 'react';
import { useTheme } from '../../themes/ThemeProvider';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  leftIcon = null,
  rightIcon = null,
  onClick,
  type = 'button',
  style = {},
  className = '',
  ...props
}) => {
  const { theme } = useTheme();

  const sizeStyles = {
    sm: { padding: `${theme.space2} ${theme.space3}`, fontSize: '13px', borderRadius: theme.radiusSm },
    md: { padding: `${theme.space3} ${theme.space4}`, fontSize: '14px', borderRadius: theme.radiusMd },
    lg: { padding: `${theme.space4} ${theme.space6}`, fontSize: '16px', borderRadius: theme.radiusLg },
  };

  const variantStyles = {
    primary: { background: theme.primaryNavy, color: theme.textInverse, border: 'none' },
    secondary: { background: theme.tan, color: theme.textPrimary, border: 'none' },
    outline: { background: 'transparent', color: theme.textPrimary, border: `1.5px solid ${theme.borderMedium}` },
    ghost: { background: 'transparent', color: theme.textSecondary, border: 'none' },
    danger: { background: theme.danger, color: theme.textInverse, border: 'none' },
  };

  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space2,
    fontFamily: theme.fontSans,
    fontWeight: 600,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.5 : 1,
    width: fullWidth ? '100%' : 'auto',
    transition: theme.transitionFast,
    ...sizeStyles[size],
    ...variantStyles[variant],
    ...style,
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      style={baseStyle}
      className={className}
      {...props}
    >
      {loading && <span style={{ marginRight: theme.space2 }}>⟳</span>}
      {leftIcon && <span>{leftIcon}</span>}
      {children}
      {rightIcon && <span>{rightIcon}</span>}
    </button>
  );
};

export default Button;