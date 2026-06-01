import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../../components/BrandLogo';
import { useToast } from '../../context/ToastContext';

function PasswordStrength({ password }) {
  if (!password) return null;
  let strength = 0;
  if (password.length >= 6) strength++;
  if (password.length >= 10) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;

  const levels = [
    { label: 'Rất yếu', color: '#ef4444' },
    { label: 'Yếu', color: '#f97316' },
    { label: 'Trung bình', color: '#eab308' },
    { label: 'Mạnh', color: '#22c55e' },
    { label: 'Rất mạnh', color: '#16a34a' },
  ];
  const level = levels[Math.min(strength, 4)];

  return (
    <div style={{ marginTop: 6 }}>
      <div style={{ display: 'flex', gap: 3, marginBottom: 4 }}>
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i < strength ? level.color : '#E7DDCB', transition: 'background .3s' }} />
        ))}
      </div>
      <span style={{ fontSize: '0.72rem', color: level.color, fontWeight: 600 }}>{level.label}</span>
    </div>
  );
}

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const handle = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    if (form.password.length < 6) { setError('Mật khẩu phải có ít nhất 6 ký tự'); setLoading(false); return; }
    if (!agreed) { setError('Vui lòng đồng ý với điều khoản sử dụng'); setLoading(false); return; }
    try {
      await register(form);
      toast.success('🎉 Đăng ký thành công! Chào mừng bạn đến với Havenbook!');
      navigate('/');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const inp = {
    width: '100%', padding: '11px 14px', border: '1.5px solid #E7DDCB', borderRadius: 9,
    fontSize: '0.92rem', background: '#F7F3EA', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', transition: 'border-color .15s'
  };

  return (
    <div style={{ minHeight: '85vh', display: 'flex', alignItems: 'stretch', justifyContent: 'center', padding: '40px 24px' }}>
      <div style={{ display: 'flex', width: '100%', maxWidth: 940, borderRadius: 24, overflow: 'hidden', boxShadow: '0 16px 60px rgba(26,10,46,0.18)' }}>

        {/* Left decorative panel */}
        <div style={{ flex: '0 0 340px', background: 'linear-gradient(150deg,#050816 0%,#0B1026 48%,#151A33 100%)', padding: '50px 36px', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.12)' }} />
          <div style={{ position: 'absolute', bottom: -30, left: -30, width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />

          <div style={{ position: 'relative' }}>
            <BrandLogo size="md" style={{ marginBottom: 40 }} />

            <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.8rem', color: '#F7F3EA', lineHeight: 1.3, marginBottom: 14 }}>
              Tham gia cộng đồng<br />đọc sách! 📖
            </h2>
            <p style={{ color: 'rgba(250,246,240,0.68)', fontSize: '0.9rem', lineHeight: 1.8, marginBottom: 32 }}>
              Đăng ký miễn phí và nhận ngay nhiều ưu đãi hấp dẫn dành riêng cho thành viên mới.
            </p>

            {/* Benefits */}
            {[
              ['🎁', 'Giảm 10% cho đơn hàng đầu tiên'],
              ['🎓', 'Ưu đãi đặc biệt học sinh / sinh viên'],
              ['💌', 'Nhận thông báo sách mới qua email'],
              ['⭐', 'Tích điểm đổi quà thành viên VIP'],
            ].map(([icon, text]) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 11 }}>
                <div style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(214,168,79,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', flexShrink: 0 }}>{icon}</div>
                <span style={{ color: 'rgba(250,246,240,0.76)', fontSize: '0.82rem' }}>{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right form panel */}
        <div style={{ flex: 1, background: '#FFFFFF', padding: '44px 44px', overflowY: 'auto' }}>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.5rem', color: '#0B1026', marginBottom: 4 }}>Tạo tài khoản mới</h1>
          <p style={{ color: '#6B7280', fontSize: '0.87rem', marginBottom: 24 }}>Điền thông tin bên dưới để bắt đầu</p>

          {error && (
            <div style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca', borderRadius: 10, padding: '11px 14px', fontSize: '0.875rem', marginBottom: 18, display: 'flex', gap: 8 }}>
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handle}>
            {/* Name */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', marginBottom: 5, fontWeight: 600, fontSize: '0.84rem', color: '#334155' }}>👤 Họ và tên *</label>
              <input style={inp} placeholder="Nguyễn Văn A" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} required
                onFocus={e => e.target.style.borderColor = '#D6A84F'}
                onBlur={e => e.target.style.borderColor = '#E7DDCB'} />
            </div>

            {/* Email */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', marginBottom: 5, fontWeight: 600, fontSize: '0.84rem', color: '#334155' }}>📧 Email *</label>
              <input style={inp} type="email" placeholder="your@email.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} required
                onFocus={e => e.target.style.borderColor = '#D6A84F'}
                onBlur={e => e.target.style.borderColor = '#E7DDCB'} />
            </div>

            {/* Password */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', marginBottom: 5, fontWeight: 600, fontSize: '0.84rem', color: '#334155' }}>🔒 Mật khẩu *</label>
              <div style={{ position: 'relative' }}>
                <input style={{ ...inp, paddingRight: 44 }} type={showPw ? 'text' : 'password'} placeholder="Ít nhất 6 ký tự" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })} required
                  onFocus={e => e.target.style.borderColor = '#D6A84F'}
                  onBlur={e => e.target.style.borderColor = '#E7DDCB'} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: '#6B7280' }}>
                  {showPw ? '🙈' : '👁'}
                </button>
              </div>
              <PasswordStrength password={form.password} />
            </div>

            {/* Phone & Address */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 5, fontWeight: 600, fontSize: '0.84rem', color: '#334155' }}>📱 Số điện thoại</label>
                <input style={inp} placeholder="0912345678" value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#D6A84F'}
                  onBlur={e => e.target.style.borderColor = '#E7DDCB'} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: 5, fontWeight: 600, fontSize: '0.84rem', color: '#334155' }}>📍 Thành phố</label>
                <input style={inp} placeholder="Hà Nội, TP.HCM..." value={form.address}
                  onChange={e => setForm({ ...form, address: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#D6A84F'}
                  onBlur={e => e.target.style.borderColor = '#E7DDCB'} />
              </div>
            </div>

            {/* Agreement */}
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 20, cursor: 'pointer' }}>
              <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)}
                style={{ accentColor: '#D6A84F', marginTop: 2, flexShrink: 0 }} />
              <span style={{ fontSize: '0.82rem', color: '#7a6a8a', lineHeight: 1.5 }}>
                Tôi đồng ý với <span style={{ color: '#D6A84F', fontWeight: 600 }}>Điều khoản sử dụng</span> và{' '}
                <span style={{ color: '#D6A84F', fontWeight: 600 }}>Chính sách bảo mật</span> của Havenbook
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              style={{ width: '100%', padding: '13px', background: loading ? '#ccc' : 'linear-gradient(135deg,#D6A84F,#F2C66D)', color: '#fff', border: 'none', borderRadius: 10, fontSize: '1rem', fontWeight: 700, cursor: loading ? 'default' : 'pointer', fontFamily: 'inherit', boxShadow: loading ? 'none' : '0 4px 16px rgba(201,147,58,0.35)', transition: 'transform .15s' }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; }}>
              {loading ? '⏳ Đang xử lý...' : '🚀 Đăng ký ngay'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 18, fontSize: '0.88rem', color: '#6B7280' }}>
            Đã có tài khoản?{' '}
            <Link to="/login" style={{ color: '#D6A84F', fontWeight: 700, textDecoration: 'none' }}>Đăng nhập →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
