import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { booksAPI, categoriesAPI } from '../../utils/api';
import { formatCurrency } from '../../utils/helpers';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

const iconPaths = {
  tag: 'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z M7 7h.01',
  pen: 'M12 20h9 M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z',
  truck: 'M3 7h11v10H3z M14 10h4l3 3v4h-7z M7 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M17 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4',
  refresh: 'M21 12a9 9 0 0 1-15.5 6.2L3 16 M3 16v5h5 M3 12a9 9 0 0 1 15.5-6.2L21 8 M21 8V3h-5',
  lock: 'M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z',
  share: 'M18 8a3 3 0 1 0-2.83-4H15a3 3 0 0 0 .17 1L8.9 8.6a3 3 0 1 0 0 2.8l6.27 3.6A3 3 0 1 0 16 13.8l-6.27-3.6',
  cart: 'M6 6h15l-1.5 9h-12z M6 6L5 2H2 M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2z M18 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  zap: 'M13 2L3 14h8l-1 8 11-13h-8l1-7z',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z',
  clipboard: 'M9 4h6 M9 2h6v4H9z M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2',
  box: 'M21 16V8a2 2 0 0 0-1-1.73L13 2.27a2 2 0 0 0-2 0L4 6.27A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z M3.3 7L12 12l8.7-5 M12 22V12',
  star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  gift: 'M20 12v10H4V12 M2 7h20v5H2z M12 22V7 M12 7H7.5A2.5 2.5 0 1 1 10 4.5c0 1.8 2 2.5 2 2.5z M12 7h4.5A2.5 2.5 0 1 0 14 4.5c0 1.8-2 2.5-2 2.5z',
  home: 'M3 11l9-8 9 8 M5 10v11h14V10 M9 21v-6h6v6',
  check: 'M20 6L9 17l-5-5'
};

function Icon({ name, size = 18, color = 'currentColor', style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, ...style }}>
      <path d={iconPaths[name]} />
    </svg>
  );
}

const cardStyle = {
  background: '#FFFFFF',
  border: '1px solid #e8ddcd',
  borderRadius: 18,
  boxShadow: '0 12px 36px rgba(26,10,46,0.07)'
};

export default function BookDetailPage() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [category, setCategory] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('hb_wishlist') || '[]'));
  const [tab, setTab] = useState('desc');
  const { addItem } = useCart();
  const toast = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setLoading(true);
    (async () => {
      try {
        const r = await booksAPI.getById(id);
        setBook(r.data);
        const [cats, allBooks] = await Promise.all([
          categoriesAPI.getById(r.data.categoryId),
          booksAPI.getAll()
        ]);
        setCategory(cats.data);
        setRelated(allBooks.data.filter(b => b.categoryId === r.data.categoryId && b.id !== r.data.id).slice(0, 6));
      } catch (e) { toast.error('Không tìm thấy sách!'); navigate('/books'); }
      finally { setLoading(false); }
    })();
  }, [id]);

  const handleAddCart = async () => {
    if (!user) { toast.error('Vui lòng đăng nhập!'); navigate('/login'); return; }
    await addItem(book, qty);
    toast.success(`Đã thêm ${qty} cuốn "${book.title}" vào giỏ!`);
  };

  const handleBuyNow = async () => {
    if (!user) { toast.error('Vui lòng đăng nhập!'); navigate('/login'); return; }
    await addItem(book, qty);
    navigate('/cart');
  };

  const toggleWishlist = () => {
    const next = wishlist.includes(book.id) ? wishlist.filter(w => w !== book.id) : [...wishlist, book.id];
    setWishlist(next);
    localStorage.setItem('hb_wishlist', JSON.stringify(next));
    toast.info(wishlist.includes(book.id) ? 'Đã xoá khỏi yêu thích' : 'Đã thêm vào yêu thích!');
  };

  if (loading) return (
    <div style={{ maxWidth: 1100, margin: '80px auto', padding: '0 24px', display: 'grid', gridTemplateColumns: '300px 1fr', gap: 48 }}>
      {[300, '100%'].map((w, i) => (
        <div key={i} style={{ background: '#EFE6D6', borderRadius: 16, height: i === 0 ? 400 : 500, width: w, animation: 'pulse 1.5s ease-in-out infinite' }} />
      ))}
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}`}</style>
    </div>
  );
  if (!book) return null;

  const stars = '★'.repeat(Math.round(book.rating || 0)) + '☆'.repeat(5 - Math.round(book.rating || 0));
  const inWishlist = wishlist.includes(book.id);
  const detailRows = [
    ['Mã hàng', book.barcode],
    ['Tên Nhà Cung Cấp', book.supplier],
    ['Tác giả', book.author],
    ['Người Dịch', book.translator],
    ['NXB', book.publisher],
    ['Năm XB', book.publishYear],
    ['Ngôn Ngữ', book.language],
    ['Trọng lượng (gr)', book.weight],
    ['Kích Thước Bao Bì', book.size],
    ['Số trang', book.pages],
    ['Hình thức', book.format],
    ['Sản phẩm bán chạy nhất', category?.name ? `Top 100 sản phẩm ${category.name} bán chạy của tháng` : 'Top 100 sản phẩm bán chạy của tháng']
  ].filter(([, value]) => value !== undefined && value !== null && value !== '');

  return (
    <div style={{ background: 'linear-gradient(180deg,#F7F3EA 0%,#f5eee5 100%)', minHeight: '60vh' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '36px 24px' }}>
        <nav style={{ fontSize: '0.83rem', color: '#6B7280', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Link to="/" style={{ color: '#D6A84F', textDecoration: 'none' }}>Trang chủ</Link>
          <span>›</span>
          <Link to="/books" style={{ color: '#D6A84F', textDecoration: 'none' }}>Sách</Link>
          {category && <><span>›</span><Link to={`/books?categoryId=${category.id}`} style={{ color: '#D6A84F', textDecoration: 'none' }}>{category.name}</Link></>}
          <span>›</span>
          <span style={{ color: '#334155' }}>{book.title}</span>
        </nav>

        <div style={{ display: 'grid', gridTemplateColumns: '290px 1fr', gap: 44, alignItems: 'start', marginBottom: 32 }}>
          <div>
            <div style={{ position: 'relative', borderRadius: 18, overflow: 'hidden', boxShadow: '0 12px 48px rgba(26,10,46,0.18)', border: '1px solid #E7DDCB', background: '#fff' }}>
              <img src={book.image} alt={book.title}
                style={{ width: '100%', display: 'block', maxHeight: 420, objectFit: 'cover' }}
                onError={e => { e.target.onerror = null; e.target.src = `https://picsum.photos/seed/b${book.id}/300/420`; }} />
              {book.stock <= 5 && book.stock > 0 && (
                <div style={{ position: 'absolute', top: 12, left: 12, background: '#e8443a', color: '#fff', fontSize: '0.72rem', fontWeight: 700, padding: '4px 10px', borderRadius: 6 }}>
                  Chỉ còn {book.stock} cuốn!
                </div>
              )}
              {book.stock === 0 && (
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(26,10,46,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: '#fff', fontWeight: 700, fontSize: '1.1rem' }}>Hết hàng</span>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button onClick={toggleWishlist} style={{ flex: 1, padding: '10px', background: inWishlist ? '#fff0f0' : '#FFFFFF', border: `1.5px solid ${inWishlist ? '#fecaca' : '#E7DDCB'}`, borderRadius: 10, cursor: 'pointer', fontSize: '0.85rem', color: inWishlist ? '#b85c38' : '#334155', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
                <Icon name="heart" size={17} color={inWishlist ? '#b85c38' : '#6B7280'} /> {inWishlist ? 'Yêu thích' : 'Thêm yêu thích'}
              </button>
              <button onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.info('Đã sao chép link!'); }}
                style={{ padding: '10px 14px', background: '#FFFFFF', border: '1.5px solid #E7DDCB', borderRadius: 10, cursor: 'pointer', fontSize: '0.85rem', color: '#334155', display: 'flex', alignItems: 'center' }}>
                <Icon name="share" size={17} />
              </button>
            </div>

            <div style={{ marginTop: 16, background: '#FFFFFF', borderRadius: 14, padding: '14px 16px', border: '1px solid #e8ddcd' }}>
              {[
                ['shield', 'Sách chính hãng 100%'],
                ['truck', 'Freeship đơn từ 299K'],
                ['refresh', 'Đổi trả trong 7 ngày'],
                ['lock', 'Thanh toán bảo mật']
              ].map(([icon, text]) => (
                <div key={text} style={{ display: 'flex', gap: 9, marginBottom: 9, fontSize: '0.82rem', color: '#334155', alignItems: 'center' }}>
                  <Icon name={icon} size={16} color="#D6A84F" /><span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            {category && (
              <Link to={`/books?categoryId=${category.id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 14px', background: '#f5e6c8', color: '#D6A84F', borderRadius: 20, fontSize: '0.8rem', fontWeight: 700, textDecoration: 'none', marginBottom: 14, border: '1px solid #e8d0a0' }}>
                <Icon name="tag" size={14} /> {category.name}
              </Link>
            )}

            <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: '2rem', color: '#0B1026', lineHeight: 1.25, marginBottom: 10 }}>{book.title}</h1>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 20px', color: '#334155', fontSize: '0.92rem', marginBottom: 16 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}><Icon name="pen" size={15} color="#D6A84F" /> Tác giả: <strong style={{ color: '#0B1026' }}>{book.author}</strong></span>
              <span>Nhà xuất bản: <strong style={{ color: '#0B1026' }}>{book.publisher}</strong></span>
              <span>Nhà cung cấp: <strong style={{ color: '#0B1026' }}>{book.supplier}</strong></span>
              <span>Hình thức: <strong style={{ color: '#0B1026' }}>{book.format}</strong></span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, padding: '12px 16px', background: '#FFFFFF', borderRadius: 12, border: '1px solid #E7DDCB', width: 'fit-content' }}>
              <span style={{ color: '#f59e0b', fontSize: '1.15rem', letterSpacing: 2 }}>{stars}</span>
              <span style={{ fontWeight: 700, color: '#0B1026', fontSize: '1rem' }}>{book.rating}</span>
              <span style={{ color: '#6B7280', fontSize: '0.85rem' }}>({(book.reviewCount || 0).toLocaleString()} đánh giá)</span>
              {book.reviewCount > 1000 && <span style={{ background: '#e8f4e8', color: '#2d6a4f', fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: 10 }}>Bán chạy</span>}
            </div>

            <div style={{ marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#D6A84F', lineHeight: 1 }}>{formatCurrency(book.price)}</div>
                <span style={{ background: '#e8443a', color: '#fff', padding: '4px 9px', borderRadius: 7, fontSize: '0.78rem', fontWeight: 800 }}>-{book.discountPercent || 10}%</span>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#6B7280', marginTop: 5 }}>
                HS/SV chỉ: <strong style={{ color: '#2d6a4f' }}>{formatCurrency(Math.round(book.price * 0.9))}</strong> (–10%)
              </div>
            </div>

            <div style={{ ...cardStyle, padding: '16px 18px', marginBottom: 16 }}>
              <h3 style={{ margin: '0 0 10px', color: '#0B1026', fontSize: '1rem' }}>Thông tin vận chuyển</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#334155', fontSize: '0.88rem', marginBottom: 8 }}>
                <Icon name="truck" size={18} color="#2d6a4f" /> Giao hàng tiêu chuẩn · Dự kiến giao từ 2 - 4 ngày
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#334155', fontSize: '0.88rem' }}>
                <Icon name="home" size={18} color="#D6A84F" /> Gửi từ: {book.shippingFrom || 'HavenBook Hà Nội'}
              </div>
            </div>

            <div style={{ ...cardStyle, padding: '16px 18px', marginBottom: 20 }}>
              <h3 style={{ margin: '0 0 10px', color: '#0B1026', fontSize: '1rem' }}>Ưu đãi liên quan</h3>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 10px', border: '1px dashed #D6A84F', borderRadius: 10, background: '#fff8e8', color: '#7c5b1d', fontSize: '0.82rem', fontWeight: 600 }}><Icon name="gift" size={15} /> Giảm 10K đơn từ 199K</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 10px', border: '1px dashed #D6A84F', borderRadius: 10, background: '#fff8e8', color: '#7c5b1d', fontSize: '0.82rem', fontWeight: 600 }}><Icon name="gift" size={15} /> Freeship từ 299K</span>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid #E7DDCB', marginBottom: 16 }}>
                {[[ 'desc', <><Icon name="book" size={15} /> Mô tả</>], [ 'specs', <><Icon name="clipboard" size={15} /> Thông tin</>]].map(([t, label]) => (
                  <button key={t} onClick={() => setTab(t)}
                    style={{ padding: '8px 20px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.88rem', fontWeight: tab === t ? 700 : 500, color: tab === t ? '#D6A84F' : '#6B7280', borderBottom: tab === t ? '2px solid #D6A84F' : '2px solid transparent', marginBottom: -2, transition: 'all .18s', display: 'flex', alignItems: 'center', gap: 6 }}>
                    {label}
                  </button>
                ))}
              </div>

              {tab === 'desc' ? (
                <p style={{ color: '#334155', lineHeight: 1.75, fontSize: '0.95rem' }}>{book.description}</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 28px' }}>
                  {[[ 'NXB', book.publisher], ['Số trang', book.pages && `${book.pages} trang`], ['Tồn kho', `${book.stock} cuốn`], ['Đánh giá', `${book.rating}/5 (${(book.reviewCount||0).toLocaleString()} lượt)`], ['Danh mục', category?.name], ['Giá', formatCurrency(book.price)]].map(([k, v]) => v && (
                    <div key={k} style={{ display: 'flex', gap: 8, padding: '8px 0', borderBottom: '1px solid #EFE6D6', fontSize: '0.88rem' }}>
                      <span style={{ color: '#6B7280', minWidth: 86 }}>{k}</span>
                      <span style={{ fontWeight: 500, color: '#0B1026' }}>{v}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {user?.role !== 'admin' && book.stock > 0 && (
              <div style={{ ...cardStyle, padding: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                  <span style={{ fontSize: '0.88rem', color: '#334155', fontWeight: 600 }}>Số lượng:</span>
                  <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #E7DDCB', borderRadius: 8, overflow: 'hidden' }}>
                    <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 40, height: 40, background: '#EFE6D6', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#0B1026' }}>−</button>
                    <span style={{ width: 48, textAlign: 'center', fontWeight: 700, fontSize: '1rem', color: '#0B1026' }}>{qty}</span>
                    <button onClick={() => setQty(Math.min(book.stock, qty + 1))} style={{ width: 40, height: 40, background: '#EFE6D6', border: 'none', fontSize: '1.2rem', cursor: 'pointer', color: '#0B1026' }}>+</button>
                  </div>
                  <span style={{ fontSize: '0.82rem', color: '#6B7280' }}>Còn {book.stock} cuốn</span>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={handleAddCart} style={{ flex: 1, padding: '13px', background: '#0B1026', color: '#F2C66D', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer', transition: 'all .2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                    onMouseEnter={e => e.currentTarget.style.background = '#151A33'}
                    onMouseLeave={e => e.currentTarget.style.background = '#0B1026'}>
                    <Icon name="cart" size={18} /> Thêm vào giỏ
                  </button>
                  <button onClick={handleBuyNow} style={{ flex: 1, padding: '13px', background: 'linear-gradient(135deg,#D6A84F,#F2C66D)', color: '#0B1026', border: 'none', borderRadius: 10, fontWeight: 800, fontSize: '0.95rem', cursor: 'pointer', boxShadow: '0 4px 16px rgba(201,147,58,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <Icon name="zap" size={18} /> Mua ngay
                  </button>
                </div>
                <div style={{ textAlign: 'center', fontSize: '0.8rem', color: '#6B7280', marginTop: 10 }}>
                  Tổng: <strong style={{ color: '#D6A84F' }}>{formatCurrency(book.price * qty)}</strong>
                  {qty >= 2 && <span> · Tiết kiệm với đơn nhiều sách!</span>}
                </div>
              </div>
            )}
          </div>
        </div>

        <section style={{ ...cardStyle, padding: '24px 28px', marginBottom: 18 }}>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.35rem', color: '#0B1026', margin: '0 0 18px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Icon name="clipboard" size={22} color="#D6A84F" /> Thông tin chi tiết
          </h2>
          <div>
            {detailRows.map(([label, value]) => (
              <div key={label} style={{ display: 'grid', gridTemplateColumns: '220px 1fr', padding: '12px 0', borderBottom: '1px solid #eee3d4', fontSize: '0.92rem', alignItems: 'start' }}>
                <span style={{ color: '#8b7b68' }}>{label}</span>
                <strong style={{ color: label.includes('bán chạy') ? '#0d8aff' : '#0B1026', fontWeight: 600 }}>{value}</strong>
              </div>
            ))}
            {category && (
              <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', padding: '12px 0', fontSize: '0.92rem', alignItems: 'start' }}>
                <span style={{ color: '#8b7b68' }}>Sản phẩm hiển thị trong</span>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Link to={`/books?supplier=${encodeURIComponent(book.supplier || '')}`} style={{ color: '#0d8aff', textDecoration: 'none', fontWeight: 600 }}>{book.supplier}</Link>
                  <span style={{ color: '#6B7280' }}>•</span>
                  <Link to={`/books?categoryId=${category.id}`} style={{ color: '#0d8aff', textDecoration: 'none', fontWeight: 600 }}>{category.name}</Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <section style={{ ...cardStyle, padding: '24px 28px', marginBottom: 42 }}>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.35rem', color: '#0B1026', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Icon name="book" size={22} color="#D6A84F" /> Mô tả sản phẩm
          </h2>
          {(book.fullDescription || book.description || '').split('\n').filter(Boolean).map((paragraph, index) => (
            <p key={index} style={{ color: '#4b3f5c', lineHeight: 1.9, fontSize: '0.98rem', textAlign: 'justify', margin: index === 0 ? '0 0 14px' : '14px 0 0' }}>
              {paragraph}
            </p>
          ))}
        </section>

        {related.length > 0 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.5rem', color: '#0B1026' }}>Sách cùng danh mục</h2>
              <Link to={`/books?categoryId=${book.categoryId}`} style={{ color: '#D6A84F', fontSize: '0.88rem', fontWeight: 600, textDecoration: 'none' }}>Xem tất cả →</Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 }}>
              {related.map(b => (
                <Link key={b.id} to={`/books/${b.id}`} style={{ textDecoration: 'none' }}>
                  <div style={{ background: '#FFFFFF', borderRadius: 12, overflow: 'hidden', border: '1px solid #E7DDCB', transition: 'all .2s' }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(26,10,46,0.12)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
                    <img src={b.image} alt={b.title} style={{ width: '100%', height: 170, objectFit: 'cover', background: '#EFE6D6' }}
                      onError={e => { e.target.onerror = null; e.target.src = `https://picsum.photos/seed/b${b.id}/160/170`; }} />
                    <div style={{ padding: '10px 12px' }}>
                      <h4 style={{ fontFamily: "'Playfair Display',serif", fontSize: '0.85rem', color: '#0B1026', marginBottom: 4, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{b.title}</h4>
                      <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#D6A84F' }}>{formatCurrency(b.price)}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
