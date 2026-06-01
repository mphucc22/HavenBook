import React from 'react';
import { useLocation } from 'react-router-dom';
import '../styles/transitions.css';

export default function PageTransition({ children, admin = false }) {
  const location = useLocation();
  return (
    <div key={location.pathname} className={admin ? 'page-transition-admin' : 'page-transition'}>
      {children}
    </div>
  );
}
