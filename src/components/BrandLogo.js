import React from 'react';
import { Link } from 'react-router-dom';

export default function BrandLogo({ to, collapsed = false, size = 'md', align = 'flex-start', style = {} }) {
  const sizes = {
    sm: { icon: 36, font: 22, gap: 9 },
    md: { icon: 44, font: 28, gap: 11 },
    lg: { icon: 52, font: 34, gap: 13 },
  };
  const s = sizes[size] || sizes.md;
  const content = (
    <>
      <img
        src="/havenbook-logo.png"
        alt="HavenBook"
        style={{
          width: s.icon,
          height: s.icon,
          objectFit: 'cover',
          borderRadius: Math.round(s.icon * 0.24),
          flexShrink: 0,
          display: 'block',
          background: 'transparent',
          boxShadow: 'none',
        }}
      />
      {!collapsed && (
        <span
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 800,
            fontSize: s.font,
            lineHeight: 1,
            letterSpacing: '-0.7px',
            color: '#F7F3EA',
            whiteSpace: 'nowrap',
            textShadow: '0 2px 12px rgba(0,0,0,0.25)',
          }}
        >
          Haven<span style={{ color: '#D6A84F' }}>Book</span>
        </span>
      )}
    </>
  );

  const commonStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: align,
    gap: s.gap,
    textDecoration: 'none',
    background: 'transparent',
    border: 'none',
    outline: 'none',
    boxShadow: 'none',
    ...style,
  };

  return to ? <Link to={to} style={commonStyle}>{content}</Link> : <div style={commonStyle}>{content}</div>;
}
