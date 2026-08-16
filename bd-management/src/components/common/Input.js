import React, { forwardRef } from 'react';
import { useTheme } from '../../themes/ThemeProvider';

const Input = forwardRef(({
  label,
  error,
  helper,
  leftIcon,
  rightIcon,
  fullWidth = true,
  size = 'md',
  style = {},
  className = '',
  ...props
}, ref) => {
  const { theme } = useTheme();

  const sizeStyles = {
    sm: { padding: `${theme.space2} ${theme.space3}`, fontSize: '13px' },
    md: { padding: `${theme.space3} ${theme.space4}`, fontSize: '14px' },
    lg: { padding: `${theme.space4} ${theme.space5}`, fontSize: '16px' },
  };

  const inputStyle = {
    width: fullWidth ? '100%' : 'auto',
    padding: sizeStyles[size].padding,
    fontSize: sizeStyles[size].fontSize,
    fontFamily: theme.fontSans,
    borderRadius: theme.radiusMd,
    border: `1.5px solid ${error ? theme.danger : theme.borderMedium}`,
    background: theme.bgCard,
    color: theme.textPrimary,
    outline: 'none',
    transition: theme.transitionFast,
    ...style,
  };

  return (
    <div style={{ width: fullWidth ? '100%' : 'auto', marginBottom: theme.space3 }}>
      {label && (
        <label style={{
          display: 'block',
          fontSize: '13px',
          fontWeight: 500,
          color: theme.textSecondary,
          marginBottom: theme.space2,
        }}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {leftIcon && (
          <span style={{ position: 'absolute', left: theme.space3, color: theme.textLight }}>
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          style={{
            ...inputStyle,
            paddingLeft: leftIcon ? theme.space8 : inputStyle.padding,
            paddingRight: rightIcon ? theme.space8 : inputStyle.padding,
          }}
          className={className}
          {...props}
        />
        {rightIcon && (
          <span style={{ position: 'absolute', right: theme.space3, color: theme.textLight }}>
            {rightIcon}
          </span>
        )}
      </div>
      {error && (
        <div style={{ fontSize: '12px', color: theme.danger, marginTop: theme.space1 }}>
          {error}
        </div>
      )}
      {helper && !error && (
        <div style={{ fontSize: '12px', color: theme.textMuted, marginTop: theme.space1 }}>
          {helper}
        </div>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;