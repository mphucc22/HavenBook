import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from './BrandLogo';
import { useToast } from '../context/ToastContext';
import PageTransition from './PageTransition';

function LineIcon({ type, active }) {
  const color = active ? '#F2C66D' : 'rgba(250,246,240,0.68)';
  const common = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: color, strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const icons = {
    dashboard: <svg {...common}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
    books: <svg {...common}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/><path d="M8 6h8"/><path d="M8 10h6"/></svg>,
    category: <svg {...common}><path d="M20.6 13.2 13.2 20.6a2 2 0 0 1-2.8 0L3 13.2V3h10.2l7.4 7.4a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.4"/></svg>,
    users: <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    orders: <svg {...common}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>,
    coupons: <svg {...common}><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1.5"/><path d="M9 12h6"/><path d="M9 16h4"/></svg>,
    logout: <svg {...common}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>,
  };
  return icons[type] || icons.dashboard;
}

const navItems = [
  { path: '/admin', label: 'Tổng quan', icon: 'dashboard', exact: true },
  { path: '/admin/books', label: 'Quản lý sách', icon: 'books' },
  { path: '/admin/categories', label: 'Danh mục', icon: 'category' },
  { path: '/admin/users', label: 'Tài khoản', icon: 'users' },
  { path: '/admin/orders', label: 'Đơn hàng', icon: 'orders' },
  { path: '/admin/coupons', label: 'Mã giảm giá', icon: 'coupons' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout(); toast.info('Đã đăng xuất!'); navigate('/');
  };

  const isActive = (item) => item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: "'Inter', sans-serif", background: '#F7F3EA' }}>
      <aside style={{
        width: collapsed ? 78 : 260,
        background: 'linear-gradient(180deg,#120720 0%,#0B1026 55%,#120720 100%)',
        color: '#F7F3EA', display: 'flex', flexDirection: 'column', flexShrink: 0,
        transition: 'width .25s ease', position: 'sticky', top: 0, height: '100vh',
        boxShadow: '8px 0 28px rgba(26,10,46,.12)', zIndex: 20
      }}>
        <div style={{ padding: collapsed ? '18px 14px' : '18px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <BrandLogo to="/admin" collapsed={collapsed} size={collapsed ? 'md' : 'sm'} style={{ width: '100%' }} />
        </div>

        <nav style={{ flex: 1, padding: '18px 0' }}>
          {navItems.map(item => {
            const active = isActive(item);
            return (
              <Link key={item.path} to={item.path} title={collapsed ? item.label : ''} style={{
                position: 'relative', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 14,
                margin: collapsed ? '5px 12px' : '5px 14px', padding: collapsed ? '13px 0' : '13px 16px', borderRadius: 14,
                textDecoration: 'none', color: active ? '#F2C66D' : 'rgba(250,246,240,0.74)',
                background: active ? 'rgba(201,147,58,0.18)' : 'transparent',
                boxShadow: active ? 'inset 3px 0 0 #D6A84F' : 'none',
                transition: 'all .2s', fontSize: '0.95rem', fontWeight: active ? 700 : 500, whiteSpace: 'nowrap'
              }}>
                <LineIcon type={item.icon} active={active} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: collapsed ? '14px 12px' : '18px 20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 10, marginBottom: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg,#D6A84F,#F2C66D)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0B1026', fontWeight: 800 }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            {!collapsed && <div style={{ fontSize: '.82rem', color: 'rgba(250,246,240,.64)' }}><div style={{ fontWeight: 700, color: '#F2C66D' }}>{user?.name}</div><div>Quản trị viên</div></div>}
          </div>
          <button title={collapsed ? 'Đăng xuất' : ''} onClick={handleLogout} style={{
            display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 10,
            color: 'rgba(250,246,240,0.68)', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)',
            borderRadius: 12, cursor: 'pointer', fontSize: '0.88rem', padding: collapsed ? '11px 0' : '11px 14px', width: '100%'
          }}>
            <LineIcon type="logout" />{!collapsed && 'Đăng xuất'}
          </button>
        </div>

        <button onClick={() => setCollapsed(!collapsed)} style={{
          position: 'absolute', top: 25, right: -18, width: 36, height: 36,
          background: 'linear-gradient(135deg,#D6A84F,#F2C66D)', border: '3px solid #F7F3EA', borderRadius: '50%', cursor: 'pointer',
          color: '#0B1026', fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 14px rgba(26,10,46,.22)'
        }}>
          {collapsed ? '›' : '‹'}
        </button>
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
        <header style={{ background: '#FFFFFF', borderBottom: '1px solid #E7DDCB', padding: '0 30px', height: 66, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.15rem', color: '#0B1026' }}>
            {navItems.find(i => isActive(i))?.label || 'Admin'}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link to="/" style={{ fontSize: '0.88rem', color: '#D6A84F', textDecoration: 'none', fontWeight: 600 }}>← Về trang chủ</Link>
            <div style={{ width: 38, height: 38, borderRadius: '50%', background: '#D6A84F', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800 }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main style={{ flex: 1, padding: 30, overflow: 'auto' }}>
          <PageTransition admin>
            <Outlet />
          </PageTransition>
        </main>
      </div>
    </div>
  );
}
