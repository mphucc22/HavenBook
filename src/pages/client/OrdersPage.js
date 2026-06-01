import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ordersAPI } from '../../utils/api';
import { formatCurrency, formatDate, ORDER_STATUS, PAYMENT_LABELS } from '../../utils/helpers';

const STATUS_STEPS = ['pending', 'confirmed', 'shipping', 'delivered'];

function StatusTimeline({ status }) {
  const currentIdx = STATUS_STEPS.indexOf(status);
  if (status === 'cancelled') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 12 }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#ef4444', background: '#fee2e2', padding: '4px 12px', borderRadius: 20 }}>
          ❌ Đã huỷ đơn
        </span>
      </div>
    );
  }
  const labels = [
    { key: 'pending', icon: '📋', label: 'Đặt hàng' },
    { key: 'confirmed', icon: '✅', label: 'Xác nhận' },
    { key: 'shipping', icon: '🚚', label: 'Đang giao' },
    { key: 'delivered', icon: '📦', label: 'Đã nhận' },
  ];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginTop: 14, overflowX: 'auto', paddingBottom: 4 }}>
      {labels.map((step, i) => {
        const done = i <= currentIdx;
        const active = i === currentIdx;
        return (
          <React.Fragment key={step.key}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
              <div style={{
                width: 34, height: 34, borderRadius: '50%',
                background: done ? (active ? 'linear-gradient(135deg,#D6A84F,#F2C66D)' : '#D6A84F') : '#EFE6D6',
                border: `2px solid ${done ? '#D6A84F' : '#E7DDCB'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.85rem',
                boxShadow: active ? '0 0 0 4px rgba(201,147,58,0.2)' : 'none',
                transition: 'all .3s'
              }}>
                {done ? (active ? step.icon : '✓') : <span style={{ color: '#ccc', fontSize: '0.7rem' }}>○</span>}
              </div>
              <span style={{ fontSize: '0.7rem', marginTop: 4, color: done ? '#D6A84F' : '#6B7280', fontWeight: done ? 700 : 400, whiteSpace: 'nowrap' }}>{step.label}</span>
            </div>
            {i < labels.length - 1 && (
              <div style={{ flex: 1, height: 2, background: i < currentIdx ? '#D6A84F' : '#E7DDCB', minWidth: 24, margin: '0 0 18px', transition: 'background .3s' }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    ordersAPI.getByUser(user.id).then(r => {
      setOrders(r.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      setLoading(false);
    });
  }, [user.id]);

  const filtered = filterStatus ? orders.filter(o => o.status === filterStatus) : orders;

  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  if (loading) return (
    <div style={{ maxWidth: 820, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ height: 40, background: '#EFE6D6', borderRadius: 8, width: 280, marginBottom: 24, animation: 'pulse 1.5s infinite' }} />
      {[1, 2, 3].map(i => (
        <div key={i} style={{ background: '#FFFFFF', borderRadius: 14, border: '1px solid #E7DDCB', padding: 20, marginBottom: 14 }}>
          <div style={{ height: 20, background: '#EFE6D6', borderRadius: 6, width: '60%', marginBottom: 10, animation: 'pulse 1.5s infinite' }} />
          <div style={{ height: 14, background: '#EFE6D6', borderRadius: 6, width: '40%', animation: 'pulse 1.5s infinite' }} />
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.9rem', color: '#0B1026', marginBottom: 6 }}>
          📦 Đơn hàng của tôi
        </h1>
        <p style={{ color: '#6B7280', fontSize: '0.9rem' }}>
          Theo dõi và quản lý tất cả đơn hàng của bạn
        </p>
      </div>

      {/* Stats bar */}
      {orders.length > 0 && (
        <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
          <button onClick={() => setFilterStatus('')}
            style={{ padding: '7px 16px', borderRadius: 20, border: `1.5px solid ${!filterStatus ? '#D6A84F' : '#E7DDCB'}`, background: !filterStatus ? '#f5e6c8' : '#FFFFFF', color: !filterStatus ? '#D6A84F' : '#7a6a8a', fontWeight: !filterStatus ? 700 : 400, fontSize: '0.82rem', cursor: 'pointer' }}>
            Tất cả ({orders.length})
          </button>
          {Object.entries(ORDER_STATUS).map(([key, val]) => {
            if (!statusCounts[key]) return null;
            return (
              <button key={key} onClick={() => setFilterStatus(key)}
                style={{ padding: '7px 16px', borderRadius: 20, border: `1.5px solid ${filterStatus === key ? val.color : '#E7DDCB'}`, background: filterStatus === key ? val.color + '18' : '#FFFFFF', color: filterStatus === key ? val.color : '#7a6a8a', fontWeight: filterStatus === key ? 700 : 400, fontSize: '0.82rem', cursor: 'pointer' }}>
                {val.label} ({statusCounts[key]})
              </button>
            );
          })}
        </div>
      )}

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 40px', background: '#FFFFFF', borderRadius: 18, border: '1px solid #E7DDCB' }}>
          <div style={{ fontSize: '4rem', marginBottom: 16 }}>📭</div>
          <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.4rem', color: '#0B1026', marginBottom: 8 }}>
            {filterStatus ? 'Không có đơn hàng nào' : 'Chưa có đơn hàng nào'}
          </h3>
          <p style={{ color: '#6B7280', marginBottom: 24 }}>
            {filterStatus ? `Bạn chưa có đơn nào với trạng thái này` : 'Hãy mua sắm để thấy đơn hàng tại đây!'}
          </p>
          <Link to="/books" style={{ display: 'inline-block', padding: '11px 28px', background: '#D6A84F', color: '#fff', borderRadius: 9, textDecoration: 'none', fontWeight: 600 }}>
            Mua sách ngay
          </Link>
        </div>
      ) : (
        filtered.map(order => {
          const st = ORDER_STATUS[order.status] || { label: order.status, color: '#666' };
          const isOpen = expanded === order.id;
          return (
            <div key={order.id} style={{ background: '#FFFFFF', borderRadius: 16, border: `1px solid ${isOpen ? '#D6A84F' : '#E7DDCB'}`, marginBottom: 14, overflow: 'hidden', transition: 'border-color .2s, box-shadow .2s', boxShadow: isOpen ? '0 4px 20px rgba(201,147,58,0.1)' : '0 1px 6px rgba(26,10,46,0.04)' }}>
              {/* Order header row */}
              <div onClick={() => setExpanded(isOpen ? null : order.id)}
                style={{ padding: '16px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                {/* Icon */}
                <div style={{ width: 44, height: 44, borderRadius: 10, background: 'linear-gradient(135deg,#0B1026,#151A33)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                  📦
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, color: '#0B1026', fontSize: '0.9rem', fontFamily: 'monospace' }}>
                      #{String(order.id).slice(-10)}
                    </span>
                    <span style={{ padding: '2px 10px', borderRadius: 12, fontSize: '0.75rem', fontWeight: 700, background: st.color + '18', color: st.color }}>
                      {st.label}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#6B7280' }}>
                    🕒 {formatDate(order.createdAt)}
                    {' · '}
                    {order.items?.length || 0} sản phẩm
                    {' · '}
                    {{cod: 'COD', banking: 'Chuyển khoản', momo: 'MoMo'}[order.paymentMethod] || order.paymentMethod}
                  </div>
                </div>

                {/* Total & chevron */}
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontWeight: 800, color: '#D6A84F', fontSize: '1.1rem' }}>{formatCurrency(order.total)}</div>
                  {order.discount > 0 && <div style={{ fontSize: '0.75rem', color: '#16a34a' }}>Đã tiết kiệm {formatCurrency(order.discount)}</div>}
                </div>
                <span style={{ color: '#D6A84F', fontSize: '1rem', flexShrink: 0 }}>{isOpen ? '▲' : '▼'}</span>
              </div>

              {/* Expanded detail */}
              {isOpen && (
                <div style={{ borderTop: '1px solid #E7DDCB', background: '#F7F3EA' }}>
                  {/* Timeline */}
                  <div style={{ padding: '16px 24px', borderBottom: '1px solid #E7DDCB' }}>
                    <StatusTimeline status={order.status} />
                  </div>

                  {/* Delivery info */}
                  <div style={{ padding: '14px 24px', borderBottom: '1px solid #E7DDCB' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '8px 24px', fontSize: '0.84rem' }}>
                      <div>
                        <span style={{ color: '#6B7280' }}>👤 Người nhận: </span>
                        <strong style={{ color: '#0B1026' }}>{order.receiverName || '—'}</strong>
                      </div>
                      <div>
                        <span style={{ color: '#6B7280' }}>📱 SĐT: </span>
                        <strong style={{ color: '#0B1026' }}>{order.receiverPhone || '—'}</strong>
                      </div>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <span style={{ color: '#6B7280' }}>📍 Địa chỉ: </span>
                        <strong style={{ color: '#0B1026' }}>{order.shippingAddress}</strong>
                      </div>
                      {order.note && (
                        <div style={{ gridColumn: '1 / -1' }}>
                          <span style={{ color: '#6B7280' }}>📝 Ghi chú: </span>
                          <span style={{ color: '#334155' }}>{order.note}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Items */}
                  <div style={{ padding: '14px 24px 0' }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Sản phẩm đã đặt</div>
                    {order.items.map(item => (
                      <div key={item.bookId} style={{ display: 'flex', gap: 12, marginBottom: 12, alignItems: 'center' }}>
                        <img src={item.image} alt={item.title}
                          style={{ width: 48, height: 64, objectFit: 'cover', borderRadius: 6, flexShrink: 0, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                          onError={e => { e.target.onerror = null; e.target.src = `https://picsum.photos/seed/b${item.bookId}/60/80`; }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <Link to={`/books/${item.bookId}`} style={{ fontWeight: 600, fontSize: '0.88rem', color: '#0B1026', textDecoration: 'none', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {item.title}
                          </Link>
                          <div style={{ fontSize: '0.78rem', color: '#6B7280', marginTop: 2 }}>
                            x{item.quantity} × {formatCurrency(item.price)}
                          </div>
                        </div>
                        <span style={{ fontWeight: 700, color: '#D6A84F', fontSize: '0.9rem', flexShrink: 0 }}>{formatCurrency(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Summary footer */}
                  <div style={{ padding: '12px 24px 16px', borderTop: '1px dashed #E7DDCB' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                      <div style={{ fontSize: '0.85rem', color: '#334155' }}>
                        {order.isStudent && <span style={{ background: '#f5e6c8', color: '#D6A84F', borderRadius: 6, padding: '2px 8px', fontSize: '0.78rem', fontWeight: 600, marginRight: 8 }}>🎓 HS/SV -10%</span>}
                        {order.loyaltyPhone && <span style={{ background: '#e8f5e9', color: '#2e7d32', borderRadius: 6, padding: '2px 8px', fontSize: '0.78rem', fontWeight: 600 }}>🎁 Tích điểm</span>}
                      </div>
                      <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0B1026' }}>
                        Tổng: <span style={{ color: '#D6A84F', fontSize: '1.1rem' }}>{formatCurrency(order.total)}</span>
                      </div>
                    </div>
                    {/* Rebuy button */}
                    <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                      <Link to="/books" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 18px', background: '#0B1026', color: '#F2C66D', borderRadius: 8, textDecoration: 'none', fontSize: '0.82rem', fontWeight: 600 }}>
                        🔄 Mua lại
                      </Link>
                      {order.status === 'delivered' && (
                        <Link to="/books" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 18px', background: '#f5e6c8', color: '#D6A84F', borderRadius: 8, textDecoration: 'none', fontSize: '0.82rem', fontWeight: 600 }}>
                          ⭐ Đánh giá sách
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Footer tip */}
      {orders.length > 0 && (
        <div style={{ textAlign: 'center', marginTop: 24, padding: '16px', background: '#FFFFFF', borderRadius: 12, border: '1px solid #E7DDCB', fontSize: '0.85rem', color: '#6B7280' }}>
          💡 Cần hỗ trợ? Liên hệ chúng tôi qua hotline hoặc email
        </div>
      )}
    </div>
  );
}
