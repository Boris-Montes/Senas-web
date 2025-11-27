import React from 'react';
// @vite-ignore
import logo from '../assets/logo.svg';

const Logo = ({ size = 'default', className = '' }) => {
  const sizes = {
    'small': { height: '80px', scale: 1 },
    'default': { height: '80px', scale: 1.2 },
    'medium': { height: '110px', scale: 1.3 },
    'large': { height: '130px', scale: 1.4 },
  };

  const sizeStyle = sizes[size] || sizes.default;
  
  const handleError = (e) => {
    e.target.onerror = null;
    e.target.style.display = 'none';
    const fallback = e.target.nextSibling;
    if (fallback) {
      fallback.style.display = 'flex';
    }
  };

  return (
    <img
      src={logo}
      alt="Señas Web Logo"
      style={{
        height: sizeStyle.height,
        transform: `scale(${sizeStyle.scale})`,
        marginTop: '-20px',
        marginBottom: '-20px'
      }}
      className={`w-auto hover:scale-105 transition-transform duration-200 ${className}`}
      onError={handleError}
    />
  );
};

export default Logo;
