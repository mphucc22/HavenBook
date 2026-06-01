import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../../components/BrandLogo';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);

  const handle = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Chào mừng trở lại, ${user.name}! 👋`);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  const fillDemo = (type) => {
    if (type === 'admin') setForm({ email: 'admin@haven.com', password: 'admin123' });
    else setForm({ email: 'user@haven.com', password: 'user123' });
  };

  return (
    <div style={{ minHeight: '85vh', display: 'flex', alignItems: 'stretch', justifyContent: 'center', padding: '40px 24px' }}>
      <div style={{ display: 'flex', width: '100%', maxWidth: 900, borderRadius: 24, overflow: 'hidden', boxShadow: '0 16px 60px rgba(26,10,46,0.18)' }}>

        {/* Left decorative panel */}
        <div style={{ flex: '0 0 380px', background: 'linear-gradient(150deg,#0B1026 0%,#151A33 50%,#0B1026 100%)', padding: '50px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
          {/* Background decoration */}
          <div style={{ position: 'absolute', top: -60, right: -60, width: 220, height: 220, borderRadius: '50%', background: 'rgba(201,147,58,0.08)' }} />
          <div style={{ position: 'absolute', bottom: -40, left: -40, width: 160, height: 160, borderRadius: '50%', background: 'rgba(232,185,106,0.06)' }} />

          <div style={{ position: 'relative' }}>
            {/* Logo */}
            <BrandLogo size="md" style={{ marginBottom: 40 }} />

            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.8rem', color: '#F7F3EA', lineHeight: 1.3, marginBottom: 16 }}>
              Chào mừng<br />trở lại! 👋
            </h2>
            <p style={{ color: 'rgba(250,246,240,0.65)', fontSize: '0.9rem', lineHeight: 1.8, marginBottom: 36 }}>
              Đăng nhập để tiếp tục hành trình khám phá những cuốn sách tuyệt vời.
            </p>

            {/* Features */}
            {[
              ['🛒', 'Giỏ hàng & đặt sách nhanh chóng'],
              ['📦', 'Theo dõi đơn hàng theo thời gian thực'],
              ['🎓', 'Ưu đãi học sinh / sinh viên 10%'],
              ['🎁', 'Tích điểm đổi quà thành viên'],
            ].map(([icon, text]) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(201,147,58,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', flexShrink: 0 }}>{icon}</div>
                <span style={{ color: 'rgba(250,246,240,0.75)', fontSize: '0.82rem' }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right form panel */}
        <div style={{ flex: 1, background: '#FFFFFF', padding: '50px 44px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.6rem', color: '#0B1026', marginBottom: 6 }}>Đăng nhập</h1>
          <p style={{ color: '#6B7280', fontSize: '0.88rem', marginBottom: 28 }}>Nhập thông tin tài khoản của bạn</p>

          {error && (
            <div style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca', borderRadius: 10, padding: '12px 16px', fontSize: '0.875rem', marginBottom: 20, display: 'flex', gap: 8, alignItems: 'center' }}>
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handle}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: '0.85rem', color: '#334155' }}>
                📧 Email
              </label>
              <input
                type="email"
                placeholder="your@email.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
                style={{ width: '100%', padding: '12px 14px', border: '1.5px solid #E7DDCB', borderRadius: 10, fontSize: '0.93rem', background: '#F7F3EA', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', transition: 'border-color .15s' }}
                onFocus={e => e.target.style.borderColor = '#D6A84F'}
                onBlur={e => e.target.style.borderColor = '#E7DDCB'}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: '0.85rem', color: '#334155' }}>
                🔒 Mật khẩu
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                  style={{ width: '100%', padding: '12px 44px 12px 14px', border: '1.5px solid #E7DDCB', borderRadius: 10, fontSize: '0.93rem', background: '#F7F3EA', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', transition: 'border-color .15s' }}
                  onFocus={e => e.target.style.borderColor = '#D6A84F'}
                  onBlur={e => e.target.style.borderColor = '#E7DDCB'}
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: '#6B7280' }}>
                  {showPw ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{ width: '100%', padding: '13px', background: loading ? '#ccc' : 'linear-gradient(135deg,#0B1026,#151A33)', color: '#F2C66D', border: 'none', borderRadius: 10, fontSize: '1rem', fontWeight: 700, cursor: loading ? 'default' : 'pointer', fontFamily: 'inherit', boxShadow: loading ? 'none' : '0 4px 16px rgba(26,10,46,0.3)', transition: 'transform .15s' }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; }}>
              {loading ? '⏳ Đang đăng nhập...' : 'Đăng nhập →'}
            </button>
          </form>

          {/* Demo accounts */}
          <div style={{ background: '#f5e6c8', borderRadius: 10, padding: '14px 16px', fontSize: '0.82rem', color: '#7a5a20', marginTop: 20 }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>🔑 Tài khoản demo (click để điền)</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button onClick={() => fillDemo('admin')}
                style={{ padding: '5px 12px', background: '#0B1026', color: '#F2C66D', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}>
                👑 Admin
              </button>
              <button onClick={() => fillDemo('user')}
                style={{ padding: '5px 12px', background: '#D6A84F', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}>
                👤 User
              </button>
            </div>
          </div>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.88rem', color: '#6B7280' }}>
            Chưa có tài khoản?{' '}
            <Link to="/register" style={{ color: '#D6A84F', fontWeight: 700, textDecoration: 'none' }}>Đăng ký miễn phí →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
