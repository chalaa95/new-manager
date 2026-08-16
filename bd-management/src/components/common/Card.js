import React from 'react';
import { useTheme } from '../../themes/ThemeProvider';

const Card = ({
  children,
  bg = 'bgCard',
  padding = 'space5',
  radius = 'radiusLg',
  shadow = 'shadowSm',
  border = false,
  borderColor = 'borderLight',
  width,
  height,
  minHeight,
  style = {},
  className = '',
  onClick,
  ...props
}) => {
  const { theme } = useTheme();

  const cardStyle = {
    background: theme[bg] || bg,
    padding: theme[padding] || padding,
    borderRadius: theme[radius] || radius,
    boxShadow: theme[shadow] || shadow,
    border: border ? `1px solid ${theme[borderColor] || borderColor}` : 'none',
    width,
    height,
    minHeight,
    transition: theme.transitionFast,
    ...style,
  };

  return (
    <div style={cardStyle} className={className} onClick={onClick} {...props}>
      {children}
    </div>
  );
};

export default Card;