import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { booksAPI, couponsAPI } from '../../utils/api';
import { formatCurrency } from '../../utils/helpers';

export default function CartPage() {
  const { cart, updateQty, removeItem, itemCount, total } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [recommended, setRecommended] = useState([]);
  const [removingId, setRemovingId] = useState(null);
  const [activeCoupons, setActiveCoupons] = useState([]);

  useEffect(() => {
    couponsAPI.getActive().then(r => setActiveCoupons(r.data || [])).catch(() => {});
  }, []);

  const items = cart?.items || [];

  useEffect(() => {
    booksAPI.getAll().then(r => {
      const allBooks = r.data || [];
      const cartIds = new Set(items.map(i => i.bookId));
      const others = allBooks.filter(b => !cartIds.has(b.id));
      const shuffled = others.sort(() => Math.random() - 0.5).slice(0, 4);
      setRecommended(shuffled);
    }).catch(() => {});
  }, [items.length]);

  const handleRemove = async (item) => {
    setRemovingId(item.bookId);
    await removeItem(item.bookId);
    toast.info(`Đã xoá "${item.title}" khỏi giỏ`);
    setRemovingId(null);
  };

  const handleApplyCoupon = () => {
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (!code) { setCouponError('Vui lòng nhập mã giảm giá'); return; }
    const found = activeCoupons.find(c => c.code === code);
    if (!found) { setCouponError('Mã giảm giá không hợp lệ hoặc đã hết hạn'); return; }
    if (found.minOrder > 0 && total < found.minOrder) {
      setCouponError(`Đơn hàng tối thiểu ${formatCurrency(found.minOrder)} để dùng mã này`); return;
    }
    setAppliedCoupon({ code: found.code, type: found.type, value: found.value, label: found.label });
    toast.success(`Áp dụng mã "${code}" thành công!`);
    setCouponInput('');
  };

  const getDiscount = () => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.type === 'percent') return Math.round(total * appliedCoupon.value / 100);
    if (appliedCoupon.type === 'fixed') return Math.min(appliedCoupon.value, total);
    return 0;
  };

  const shipping = total >= 299000 ? 0 : 30000;
  const discount = getDiscount();
  const finalTotal = total - discount + (appliedCoupon?.type === 'shipping' ? 0 : shipping);

  if (items.length === 0) return (
    <div style={{ maxWidth: 680, margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
      <div style={{ background: '#FFFFFF', borderRadius: 24, padding: '60px 40px', border: '1px solid #E7DDCB', boxShadow: '0 4px 24px rgba(26,10,46,0.06)' }}>
        <div style={{ fontSize: '5rem', marginBottom: 16 }}>🛒</div>
        <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.8rem', color: '#0B1026', marginBottom: 10 }}>Giỏ hàng đang trống</h2>
        <p style={{ color: '#6B7280', marginBottom: 32, lineHeight: 1.7 }}>
          Bạn chưa có sản phẩm nào trong giỏ.<br />Hãy khám phá và thêm sách yêu thích vào giỏ nhé!
        </p>
        <Link to="/books" style={{ display: 'inline-block', padding: '13px 36px', background: 'linear-gradient(135deg,#D6A84F,#F2C66D)', color: '#fff', borderRadius: 10, textDecoration: 'none', fontWeight: 700, fontSize: '1rem', boxShadow: '0 4px 16px rgba(201,147,58,0.35)' }}>
          🔍 Khám phá sách ngay
        </Link>
        <div style={{ marginTop: 16 }}>
          <Link to="/" style={{ color: '#6B7280', fontSize: '0.88rem', textDecoration: 'none' }}>← Về trang chủ</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.9rem', color: '#0B1026', flex: 1 }}>
          🛒 Giỏ hàng
        </h1>
        <span style={{ background: '#f5e6c8', color: '#D6A84F', borderRadius: 20, padding: '4px 14px', fontSize: '0.88rem', fontWeight: 700 }}>
          {itemCount} sản phẩm
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        {/* ── LEFT: Items ── */}
        <div>
          <div style={{ background: '#FFFFFF', borderRadius: 16, border: '1px solid #E7DDCB', overflow: 'hidden', marginBottom: 16 }}>
            {/* Items header */}
            <div style={{ background: '#F2ECDF', padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                📦 Sản phẩm trong giỏ ({items.length})
              </span>
            </div>

            {items.map((item, idx) => (
              <div key={item.bookId} style={{
                display: 'flex', gap: 16, padding: '18px 20px',
                borderBottom: idx < items.length - 1 ? '1px solid #EFE6D6' : 'none',
                alignItems: 'flex-start',
                opacity: removingId === item.bookId ? 0.4 : 1,
                transition: 'opacity 0.25s'
              }}>
                {/* Book image */}
                <Link to={`/books/${item.bookId}`} style={{ flexShrink: 0 }}>
                  <img src={item.image} alt={item.title}
                    style={{ width: 80, height: 108, objectFit: 'cover', borderRadius: 8, boxShadow: '0 2px 10px rgba(26,10,46,0.12)', display: 'block' }}
                    onError={e => { e.target.onerror = null; e.target.src = `https://picsum.photos/seed/b${item.bookId}/80/108`; }} />
                </Link>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link to={`/books/${item.bookId}`} style={{ textDecoration: 'none' }}>
                    <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1rem', color: '#0B1026', marginBottom: 4, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.title}</h3>
                  </Link>
                  {item.author && <p style={{ fontSize: '0.8rem', color: '#6B7280', marginBottom: 8 }}>✍️ {item.author}</p>}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#D6A84F' }}>{formatCurrency(item.price)}</span>
                    <span style={{ fontSize: '0.75rem', color: '#6B7280' }}>/cuốn</span>
                  </div>

                  {/* Qty control */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #E7DDCB', borderRadius: 8, overflow: 'hidden' }}>
                      <button
                        onClick={() => { if (item.quantity > 1) updateQty(item.bookId, item.quantity - 1); }}
                        style={{ width: 34, height: 34, background: item.quantity <= 1 ? '#F2ECDF' : '#EFE6D6', border: 'none', cursor: item.quantity <= 1 ? 'default' : 'pointer', fontSize: '1rem', color: item.quantity <= 1 ? '#ccc' : '#0B1026', transition: 'background .15s' }}>−</button>
                      <span style={{ width: 42, textAlign: 'center', fontWeight: 700, fontSize: '0.95rem', color: '#0B1026' }}>{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.bookId, item.quantity + 1)}
                        style={{ width: 34, height: 34, background: '#EFE6D6', border: 'none', cursor: 'pointer', fontSize: '1rem', color: '#0B1026', transition: 'background .15s' }}>+</button>
                    </div>
                    <button onClick={() => handleRemove(item)}
                      style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', background: '#fef2f2', color: '#b85c38', border: '1px solid #fecaca', borderRadius: 7, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 500 }}>
                      🗑 Xoá
                    </button>
                  </div>
                </div>

                {/* Line total */}
                <div style={{ flexShrink: 0, textAlign: 'right' }}>
                  <div style={{ fontWeight: 800, color: '#0B1026', fontSize: '1.1rem' }}>{formatCurrency(item.price * item.quantity)}</div>
                  {item.quantity > 1 && <div style={{ fontSize: '0.75rem', color: '#6B7280', marginTop: 3 }}>{item.quantity} × {formatCurrency(item.price)}</div>}
                </div>
              </div>
            ))}
          </div>

          {/* Coupon section */}
          <div style={{ background: '#FFFFFF', borderRadius: 16, border: '1px solid #E7DDCB', padding: '20px 24px', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: '1.1rem' }}>🏷️</span>
              <span style={{ fontWeight: 700, color: '#0B1026', fontSize: '0.95rem' }}>Mã giảm giá</span>
            </div>
            {appliedCoupon ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 10, padding: '12px 16px' }}>
                <span style={{ fontSize: '1.2rem' }}>✅</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: '#15803d', fontSize: '0.9rem' }}>{appliedCoupon.code}</div>
                  <div style={{ fontSize: '0.8rem', color: '#16a34a' }}>{appliedCoupon.label}</div>
                </div>
                <button onClick={() => setAppliedCoupon(null)}
                  style={{ padding: '5px 12px', background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}>
                  Bỏ mã
                </button>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    value={couponInput}
                    onChange={e => { setCouponInput(e.target.value.toUpperCase()); setCouponError(''); }}
                    onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                    placeholder="Nhập mã HAVEN10, BOOK50K..."
                    style={{ flex: 1, padding: '10px 14px', border: `1.5px solid ${couponError ? '#fca5a5' : '#E7DDCB'}`, borderRadius: 8, fontSize: '0.9rem', background: '#F7F3EA', fontFamily: 'inherit', outline: 'none', letterSpacing: 1 }}
                  />
                  <button onClick={handleApplyCoupon}
                    style={{ padding: '10px 20px', background: '#0B1026', color: '#F2C66D', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem', whiteSpace: 'nowrap' }}>
                    Áp dụng
                  </button>
                </div>
                {couponError && <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: 6 }}>⚠️ {couponError}</p>}
                {activeCoupons.length > 0 && (
                  <p style={{ fontSize: '0.78rem', color: '#6B7280', marginTop: 8 }}>
                    💡 Mã khả dụng:{' '}
                    {activeCoupons.slice(0, 3).map((c, i) => (
                      <span key={c.code}>
                        {i > 0 && ' · '}
                        <span style={{ fontFamily: 'monospace', color: '#D6A84F', cursor: 'pointer' }} onClick={() => setCouponInput(c.code)}>{c.code}</span>
                      </span>
                    ))}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Continue shopping */}
          <Link to="/books" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#6B7280', fontSize: '0.88rem', textDecoration: 'none', marginTop: 4 }}>
            ← Tiếp tục mua sắm
          </Link>
        </div>

        {/* ── RIGHT: Order Summary ── */}
        <div style={{ position: 'sticky', top: 80 }}>
          <div style={{ background: '#FFFFFF', borderRadius: 16, border: '1px solid #E7DDCB', overflow: 'hidden', marginBottom: 16 }}>
            <div style={{ background: 'linear-gradient(135deg,#0B1026,#151A33)', padding: '16px 20px' }}>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.1rem', color: '#F7F3EA', margin: 0 }}>Tóm tắt đơn hàng</h2>
            </div>
            <div style={{ padding: '20px' }}>
              {/* Line items */}
              <div style={{ marginBottom: 16 }}>
                {items.map(item => (
                  <div key={item.bookId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, fontSize: '0.85rem' }}>
                    <span style={{ color: '#334155', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', paddingRight: 8 }}>
                      {item.title} <span style={{ color: '#6B7280' }}>×{item.quantity}</span>
                    </span>
                    <span style={{ fontWeight: 600, color: '#0B1026', flexShrink: 0 }}>{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px dashed #E7DDCB', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#7a6a8a' }}>
                  <span>Tạm tính ({itemCount} sp)</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                  <span style={{ color: '#7a6a8a' }}>Phí vận chuyển</span>
                  {shipping === 0
                    ? <span style={{ color: '#16a34a', fontWeight: 600 }}>Miễn phí 🎉</span>
                    : <span style={{ color: '#334155', fontWeight: 500 }}>{formatCurrency(shipping)}</span>}
                </div>
                {total < 299000 && (
                  <div style={{ background: '#fef9ef', border: '1px solid #EAD39A', borderRadius: 8, padding: '8px 12px', fontSize: '0.78rem', color: '#92400e' }}>
                    💡 Mua thêm <strong>{formatCurrency(299000 - total)}</strong> để được miễn phí vận chuyển
                  </div>
                )}
                {appliedCoupon && discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#16a34a', fontWeight: 600 }}>
                    <span>🏷️ Mã {appliedCoupon.code}</span>
                    <span>- {formatCurrency(discount)}</span>
                  </div>
                )}
                {appliedCoupon?.type === 'shipping' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#16a34a', fontWeight: 600 }}>
                    <span>🏷️ Mã {appliedCoupon.code}</span>
                    <span>- {formatCurrency(25000)}</span>
                  </div>
                )}
              </div>

              {/* Total */}
              <div style={{ borderTop: '2px solid #E7DDCB', marginTop: 14, paddingTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: '1rem', color: '#0B1026' }}>Tổng cộng</span>
                <span style={{ fontWeight: 800, fontSize: '1.3rem', color: '#D6A84F' }}>{formatCurrency(finalTotal)}</span>
              </div>

              {/* CTA */}
              <button onClick={() => navigate('/checkout')}
                style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg,#D6A84F,#F2C66D)', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: '1rem', cursor: 'pointer', marginTop: 16, boxShadow: '0 4px 16px rgba(201,147,58,0.35)', transition: 'transform .15s, box-shadow .15s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 22px rgba(201,147,58,0.45)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 4px 16px rgba(201,147,58,0.35)'; }}>
                Tiến hành thanh toán →
              </button>
            </div>
          </div>

          {/* Trust badges */}
          <div style={{ background: '#FFFFFF', borderRadius: 12, border: '1px solid #E7DDCB', padding: '14px 16px' }}>
            {[
              ['🔒', 'Thanh toán bảo mật 100%'],
              ['🚚', 'Giao hàng toàn quốc 2–5 ngày'],
              ['🔄', 'Đổi trả dễ dàng trong 7 ngày'],
              ['📞', 'Hỗ trợ 24/7 qua hotline'],
            ].map(([icon, text]) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: '0.8rem', color: '#334155' }}>
                <span style={{ fontSize: '0.95rem' }}>{icon}</span>
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Recommended books ── */}
      {recommended.length > 0 && (
        <div style={{ marginTop: 48 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.4rem', color: '#0B1026', marginBottom: 4 }}>Có thể bạn sẽ thích</h2>
              <p style={{ color: '#6B7280', fontSize: '0.85rem' }}>Những cuốn sách nổi bật khác</p>
            </div>
            <Link to="/books" style={{ color: '#D6A84F', fontWeight: 600, textDecoration: 'none', fontSize: '0.88rem' }}>Xem thêm →</Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16 }}>
            {recommended.map(book => (
              <Link key={book.id} to={`/books/${book.id}`} style={{ textDecoration: 'none', background: '#FFFFFF', borderRadius: 12, border: '1px solid #E7DDCB', overflow: 'hidden', transition: 'transform .2s, box-shadow .2s', display: 'block' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(26,10,46,0.12)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
                <div style={{ height: 160, overflow: 'hidden', position: 'relative' }}>
                  <img src={book.image} alt={book.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={e => { e.target.onerror = null; e.target.src = `https://picsum.photos/seed/b${book.id}/200/160`; }} />
                </div>
                <div style={{ padding: '12px 14px' }}>
                  <p style={{ fontFamily: "'Playfair Display',serif", fontSize: '0.88rem', fontWeight: 600, color: '#0B1026', marginBottom: 4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.3 }}>{book.title}</p>
                  <p style={{ fontSize: '0.75rem', color: '#6B7280', marginBottom: 6 }}>✍️ {book.author}</p>
                  <p style={{ fontSize: '0.95rem', fontWeight: 700, color: '#D6A84F' }}>{formatCurrency(book.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
