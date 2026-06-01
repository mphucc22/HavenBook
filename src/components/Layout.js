import React, { useState, useEffect, useRef } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import PageTransition from './PageTransition';
import BrandLogo from './BrandLogo';


function HeaderIcon({ type, size=18, color='currentColor' }) {
  const c={width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:color,strokeWidth:1.9,strokeLinecap:'round',strokeLinejoin:'round'};
  const icons={
    search:<svg {...c}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>,
    cart:<svg {...c}><path d="M6 6h15l-2 8H8L6 6Z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>,
    crown:<svg {...c}><path d="m3 7 4 4 5-7 5 7 4-4-2 12H5L3 7Z"/><path d="M5 19h14"/></svg>,
    user:<svg {...c}><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></svg>,
    admin:<svg {...c}><path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/></svg>,
    package:<svg {...c}><path d="m21 8-9-5-9 5 9 5 9-5Z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>,
    logout:<svg {...c}><path d="M10 17 15 12l-5-5"/><path d="M15 12H3"/><path d="M21 3v18"/></svg>,
    gift:<svg {...c}><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13"/><path d="M3 12h18"/><path d="M7.5 8A2.5 2.5 0 1 1 12 6v2"/><path d="M16.5 8A2.5 2.5 0 1 0 12 6v2"/></svg>,
    truck:<svg {...c}><path d="M3 7h11v10H3z"/><path d="M14 10h3l3 3v4h-6"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>,
    graduate:<svg {...c}><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/><path d="M22 10v6"/></svg>,
    tag:<svg {...c}><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r=".8"/></svg>,
    close:<svg {...c}><path d="M18 6 6 18M6 6l12 12"/></svg>
  };
  return icons[type]||icons.search;
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const searchRef = useRef(null);

  const handleLogout = () => {
    logout(); toast.info('Đăng xuất thành công!'); navigate('/'); setDropOpen(false); setMenuOpen(false);
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQ.trim()) {
      navigate(`/books?q=${encodeURIComponent(searchQ.trim())}`);
      setSearchQ(''); setShowSearch(false);
    }
  };

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (showSearch && searchRef.current) searchRef.current.focus();
  }, [showSearch]);

  useEffect(() => { setMenuOpen(false); setShowSearch(false); }, [location.pathname]);

  const currentSort = new URLSearchParams(location.search).get('sort');
  const navLinks = [
    { to: '/', label: 'Trang chủ', active: location.pathname === '/' },
    { to: '/books', label: 'Tất cả sách', active: location.pathname === '/books' && !currentSort },
    { to: '/categories', label: 'Danh mục', active: location.pathname.startsWith('/categories') },
    { to: '/books?sort=newest', label: 'Sách mới nhất', active: location.pathname === '/books' && currentSort === 'newest' },
    { to: '/books?sort=rating', label: 'Sách nổi bật', active: location.pathname === '/books' && currentSort === 'rating' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: "'Inter', sans-serif", background: '#F7F3EA' }}>

      {/* ANNOUNCEMENT BAR */}
      <style>{`@keyframes pulse-bar{0%,100%{opacity:1}50%{opacity:.85}}`}</style>
      <div style={{ background: 'linear-gradient(90deg,#050816,#0B1026,#151A33)', backgroundSize:'300% 100%',  color: '#fff', textAlign: 'center', fontSize: '0.8rem', fontWeight: 700, padding: '8px 16px', letterSpacing: '0.4px', overflow:'hidden', position:'relative' }}>
        <span style={{display:'inline-flex', alignItems:'center', gap:18, flexWrap:'wrap', justifyContent:'center'}}>
          <span style={{display:'inline-flex',alignItems:'center',gap:6}}><HeaderIcon type="truck" size={15}/> Freeship đơn từ 299K</span>
          <span style={{opacity:.5}}>|</span>
          <span style={{display:'inline-flex',alignItems:'center',gap:6}}><HeaderIcon type="graduate" size={15}/> Học sinh / sinh viên giảm 10%</span>
          <span style={{opacity:.5}}>|</span>
          <span style={{display:'inline-flex',alignItems:'center',gap:6}}><HeaderIcon type="gift" size={15}/> Tích điểm hoàn tiền mỗi đơn</span>
          <span style={{opacity:.5}}>|</span>
          <span style={{display:'inline-flex',alignItems:'center',gap:6}}><HeaderIcon type="tag" size={15}/> Dùng mã <strong>HAVEN10</strong> giảm thêm 10%</span>
        </span>
      </div>

      {/* NAVBAR */}
      <header style={{ background: 'linear-gradient(90deg,#050816,#0B1026,#151A33)', position: 'sticky', top: 0, zIndex: 200, boxShadow: '0 3px 22px rgba(11,16,38,0.22)' }}>
        <div style={{
          width: '100%',
          margin: 0,
          padding: '0 36px',
          display: 'flex',
          alignItems: 'center',
          height: 68,
          gap: 34
                }}>
          {/* Logo */}
            <BrandLogo to="/" size="md" style={{ flexShrink: 0, cursor: 'pointer', marginRight: 36 }} />
          {/* Nav links */}
        <nav style={{
            display: 'flex',
            gap: 80 ,
            marginLeft: 0,
            flexShrink: 0,
            alignItems: 'center'
          }}>            
          {navLinks.map((item) => (
              <Link
                      key={item.to}
                      to={item.to}
                      style={{
                        color: item.active ? '#F2C66D' : 'rgba(250,246,240,0.75)',
                        padding: '9px 16px',
                        borderRadius: 10,
                        fontSize: '0.92rem',
                        fontWeight: item.active ? 700 : 500,
                        textDecoration: 'none',
                        background: item.active ? 'rgba(214,168,79,0.16)' : 'transparent',
                        transition: 'all .18s ease',
                        border: item.active ? '1px solid rgba(214,168,79,0.42)' : '1px solid transparent',
                        borderBottom: item.active ? '2px solid #F2C66D' : '1px solid transparent',
                        whiteSpace: 'nowrap'
                      }}
                      onMouseEnter={(e) => {
                        if (!item.active) {
                          e.currentTarget.style.color = '#F2C66D';
                          e.currentTarget.style.background = 'rgba(214,168,79,0.10)';
                          e.currentTarget.style.border = '1px solid rgba(214,168,79,0.25)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!item.active) {
                          e.currentTarget.style.color = 'rgba(250,246,240,0.75)';
                          e.currentTarget.style.background = 'transparent';
                          e.currentTarget.style.border = '1px solid transparent';
                          e.currentTarget.style.borderBottom = '1px solid transparent';
                        }
                      }}
                    >
                      {item.label}
                    </Link>
            ))}
          </nav>

          {/* Search bar (expanded) */}
          <div style={{ width: 360, flex: '0 0 360px', minWidth: 300, marginLeft: 'auto', position: 'relative' }}>
            {showSearch ? (
              <form onSubmit={handleSearch} style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.12)', borderRadius: 10, border: '1.5px solid rgba(232,185,106,0.5)', overflow: 'hidden' }}>
                <input
                  ref={searchRef}
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  placeholder="Tìm sách, tác giả..."
                  style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: '#F7F3EA', fontSize: '0.9rem', padding: '9px 14px' }}
                />
                <button type="submit" style={{ background: '#D6A84F', border: 'none', cursor: 'pointer', padding: '9px 14px', color: '#fff', fontSize: '0.95rem' }}><HeaderIcon type="search" size={17} color="#fff"/></button>
                <button type="button" onClick={() => setShowSearch(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '9px 12px', color: 'rgba(250,246,240,0.6)', fontSize: '0.9rem' }}><HeaderIcon type="close" size={16} color="rgba(250,246,240,0.65)"/></button>
              </form>
            ) : (
              <button onClick={() => setShowSearch(true)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '8px 16px', color: 'rgba(250,246,240,0.5)', cursor: 'pointer', fontSize: '0.88rem', width: '100%' }}>
                <HeaderIcon type="search" size={17} color="rgba(250,246,240,0.58)"/> <span>Tìm kiếm sách...</span>
              </button>
            )}
          </div>

          {/* Right actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0, marginLeft: 18 }}>
            {user ? (
              <>
                {user.role !== 'admin' && (
                  <Link to="/cart" title="Giỏ hàng" style={{ position: 'relative', width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(201,147,58,0.15)', textDecoration: 'none', fontSize: '1.15rem', transition: 'background .2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(201,147,58,0.3)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(201,147,58,0.15)'}>
                    <HeaderIcon type="cart" size={20} color="#F2C66D"/>
                    {itemCount > 0 && (
                      <span style={{ position: 'absolute', top: -3, right: -3, background: '#e8443a', color: '#fff', fontSize: '0.62rem', fontWeight: 700, minWidth: 18, height: 18, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', boxShadow: '0 2px 6px rgba(0,0,0,0.3)' }}>{itemCount}</span>
                    )}
                  </Link>
                )}
                {/* User dropdown */}
                <div style={{ position: 'relative' }}>
                  <button onClick={() => setDropOpen(!dropOpen)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px 5px 5px', borderRadius: 22, background: dropOpen ? 'rgba(201,147,58,0.25)' : 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', color: '#F7F3EA', transition: 'all .2s' }}>
                    <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg,#D6A84F,#F2C66D)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.82rem', color: '#0B1026' }}>
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{user.name.split(' ').slice(-1)[0]}</span>
                    <span style={{ fontSize: '0.65rem', opacity: 0.7 }}>▾</span>
                  </button>
                  {dropOpen && (
                    <>
                      <div onClick={() => setDropOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 199 }} />
                      <div style={{ position: 'absolute', top: 'calc(100% + 10px)', right: 0, background: '#FFFFFF', borderRadius: 14, boxShadow: '0 12px 48px rgba(26,10,46,0.22)', minWidth: 230, border: '1px solid #E7DDCB', overflow: 'hidden', zIndex: 200 }}>
                        <div style={{ padding: '14px 16px', background: 'linear-gradient(135deg,#0B1026,#151A33)', borderBottom: '1px solid #E7DDCB' }}>
                          <div style={{ fontWeight: 600, fontSize: '0.95rem', color: '#F2C66D' }}>{user.name}</div>
                          <div style={{ color: 'rgba(250,246,240,0.6)', fontSize: '0.78rem', marginTop: 2 }}>{user.email}</div>
                          <span style={{ display: 'inline-block', marginTop: 6, padding: '3px 10px', borderRadius: 10, fontSize: '0.72rem', fontWeight: 600, background: user.role === 'admin' ? '#D6A84F' : '#2d6a4f', color: '#fff' }}>
                            {user.role === 'admin' ? <span style={{display:'inline-flex',alignItems:'center',gap:5}}><HeaderIcon type="crown" size={13}/> Quản trị viên</span> : <span style={{display:'inline-flex',alignItems:'center',gap:5}}><HeaderIcon type="user" size={13}/> Thành viên</span>}
                          </span>
                        </div>
                        <div style={{ padding: '6px 0' }}>
                          {user.role === 'admin'
                            ? <Link to="/admin" onClick={() => setDropOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', fontSize: '0.88rem', color: '#0B1026', textDecoration: 'none', transition: 'background .15s' }}
                                onMouseEnter={e => e.currentTarget.style.background = '#F2ECDF'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}><HeaderIcon type="admin" size={16} color="#D6A84F"/> <span>Bảng quản trị</span></Link>
                            : <>
                                <Link to="/orders" onClick={() => setDropOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', fontSize: '0.88rem', color: '#0B1026', textDecoration: 'none' }}
                                  onMouseEnter={e => e.currentTarget.style.background = '#F2ECDF'}
                                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}><HeaderIcon type="package" size={16} color="#D6A84F"/> <span>Đơn hàng của tôi</span></Link>
                                <Link to="/cart" onClick={() => setDropOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', fontSize: '0.88rem', color: '#0B1026', textDecoration: 'none' }}
                                  onMouseEnter={e => e.currentTarget.style.background = '#F2ECDF'}
                                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}><HeaderIcon type="cart" size={16} color="#D6A84F"/> <span>Giỏ hàng ({itemCount})</span></Link>
                              </>
                          }
                          <div style={{ height: 1, background: '#E7DDCB', margin: '4px 0' }} />
                          <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', fontSize: '0.88rem', color: '#b85c38', background: 'none', border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left' }}
                            onMouseEnter={e => e.currentTarget.style.background = '#fef2f2'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}><HeaderIcon type="logout" size={16} color="#b85c38"/> <span>Đăng xuất</span></button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <Link to="/login" style={{ padding: '8px 18px', borderRadius: 8, border: '1.5px solid rgba(250,246,240,0.35)', color: '#F7F3EA', fontSize: '0.87rem', textDecoration: 'none', transition: 'all .2s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#F2C66D'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(250,246,240,0.35)'}>Đăng nhập</Link>
                <Link to="/register" style={{ padding: '8px 18px', borderRadius: 8, background: 'linear-gradient(135deg,#D6A84F,#F2C66D)', color: '#0B1026', fontSize: '0.87rem', textDecoration: 'none', fontWeight: 600, boxShadow: '0 2px 10px rgba(201,147,58,0.4)' }}>Đăng ký</Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* CONTENT */}
      <main style={{ flex: 1 }}>
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>

      {/* FOOTER */}
      <footer style={{ background: 'linear-gradient(180deg,#0f0418 0%,#0B1026 30%,#0f061b 100%)', color: 'rgba(250,246,240,0.7)', marginTop: 'auto', position:'relative' }}>
        {/* Wave */}
        <div style={{ lineHeight:0, marginTop:-2 }}>
          <svg viewBox="0 0 1440 60" xmlns="http://www.w3.org/2000/svg" style={{width:'100%',display:'block'}}>
            <defs>
              <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#667eea" stopOpacity="0.35"/>
                <stop offset="35%" stopColor="#D6A84F" stopOpacity="0.25"/>
                <stop offset="65%" stopColor="#f093fb" stopOpacity="0.25"/>
                <stop offset="100%" stopColor="#667eea" stopOpacity="0.35"/>
              </linearGradient>
            </defs>
            <path d="M0,30 C240,60 480,0 720,30 C960,60 1200,0 1440,30 L1440,60 L0,60 Z" fill="url(#waveGrad)"/>
          </svg>
        </div>
        {/* Top footer */}
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 24px 40px', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1.2fr', gap: 48 }}>

          {/* Brand */}
          <div>
            <BrandLogo size="lg" style={{ marginBottom: 16 }} />
            <p style={{ fontSize: '0.88rem', lineHeight: 1.7, marginBottom: 16, maxWidth: 280 }}>
              HavenBook – Mang tri thức đến gần bạn hơn mỗi ngày. Khám phá, kết nối và lan tỏa niềm đam mê đọc sách.
            </p>
            
          </div>

          {/* Khám phá */}
          <div>
            <h4 style={{ color: '#F2C66D', fontFamily: "'Playfair Display',serif", fontSize: '1rem', marginBottom: 16, fontWeight: 700 }}>Khám phá</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {[['/', 'Trang chủ'], ['/books', 'Tất cả sách'], ['/categories', 'Danh mục'], ['/books?sort=newest', 'Sách mới nhất'], ['/books?sort=rating', 'Sách nổi bật']].map(([to, label]) => (
                <li key={to} style={{ marginBottom: 10 }}>
                  <Link to={to} style={{ color: 'rgba(250,246,240,0.65)', fontSize: '0.87rem', textDecoration: 'none', transition: 'color .2s', display: 'flex', alignItems: 'center', gap: 6 }}
                    onMouseEnter={e => e.currentTarget.style.color = '#F2C66D'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(250,246,240,0.65)'}>
                    <span style={{ color: '#D6A84F', fontSize: '0.7rem' }}>›</span> {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Hỗ trợ */}
          <div>
            <h4 style={{ color: '#F2C66D', fontFamily: "'Playfair Display',serif", fontSize: '1rem', marginBottom: 16, fontWeight: 700 }}>Hỗ trợ</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {[['/support/buying-guide', 'Hướng dẫn mua hàng'], ['/support/return-policy', 'Chính sách đổi trả'], ['/support/privacy-policy', 'Chính sách bảo mật'], ['/support/terms', 'Điều khoản sử dụng'], ['/support/faq', 'Câu hỏi thường gặp']].map(([to, label]) => (
                <li key={label} style={{ marginBottom: 10 }}>
                  <Link to={to} style={{ color: 'rgba(250,246,240,0.65)', fontSize: '0.87rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}
                    onMouseEnter={e => e.currentTarget.style.color = '#F2C66D'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(250,246,240,0.65)'}>
                    <span style={{ color: '#D6A84F', fontSize: '0.7rem' }}>›</span> {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Liên hệ & Newsletter */}
          <div>
            <h4 style={{ color: '#F2C66D', fontFamily: "'Playfair Display',serif", fontSize: '1rem', marginBottom: 16, fontWeight: 700 }}>Liên hệ</h4>
            <div style={{ fontSize: '0.85rem', lineHeight: 2, marginBottom: 20 }}>
              <div>📍 Đường Nghiêm Xuân Yên, P. Đại Kim, Q. Hoàng Mai, Hà Nội</div>
              <div>📞 1800 1234 (Miễn phí)</div>
              <div>✉️ hello@havenbook.vn</div>
              <div>🕐 8:00 – 22:00 hằng ngày</div>
            </div>
            <h5 style={{ color: '#F2C66D', fontSize: '0.88rem', marginBottom: 10, fontWeight: 600 }}>Nhận ưu đãi qua email</h5>
            <div style={{ display: 'flex', gap: 0, borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(201,147,58,0.4)' }}>
              <input placeholder="Email của bạn..." style={{ flex: 1, background: 'rgba(255,255,255,0.07)', border: 'none', outline: 'none', padding: '9px 12px', color: '#F7F3EA', fontSize: '0.82rem' }} />
              <button style={{ background: '#D6A84F', border: 'none', cursor: 'pointer', padding: '9px 14px', color: '#fff', fontWeight: 600, fontSize: '0.82rem', whiteSpace: 'nowrap' }}>Đăng ký</button>
            </div>
          </div>
        </div>

        {/* Bottom footer */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '18px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 1280, margin: '0 auto', flexWrap: 'wrap', gap: 12 }}>
          <p style={{ fontSize: '0.82rem', margin: 0 }}>© 2026 HavenBook. Tất cả quyền được bảo lưu.</p>
          <div style={{ display: 'flex', gap: 14, fontSize: '0.82rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.09)', borderRadius: 6, color: '#ffffff', fontWeight: 800, letterSpacing: '.5px' }}>💳VISA</span>
            <span style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.09)', borderRadius: 6, color: '#ffffff', fontWeight: 700 }}><span style={{ color: '#EB001B' }}>●</span><span style={{ color: '#F79E1B', marginLeft: -4 }}>●</span> MasterCard</span>
            <span style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.09)', borderRadius: 6, color: '#0096D6', fontWeight: 800 }}>🏦 MB Bank</span>
            <span style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.09)', borderRadius: 6, color: '#d82d8b', fontWeight: 900 }}>💜MoMo</span>
          </div>
        </div>
      </footer>

      {/* BACK TO TOP */}
      {showTop && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          style={{ position: 'fixed', bottom: 28, right: 28, width: 46, height: 46, borderRadius: '50%', background: 'linear-gradient(135deg,#D6A84F,#F2C66D)', border: 'none', cursor: 'pointer', fontSize: '1.1rem', color: '#0B1026', fontWeight: 700, boxShadow: '0 4px 18px rgba(201,147,58,0.5)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform .2s' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px) scale(1.08)'}
          onMouseLeave={e => e.currentTarget.style.transform = ''}>
          ↑
        </button>
      )}
    </div>
  );
}




