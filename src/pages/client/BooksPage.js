import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { booksAPI, categoriesAPI } from '../../utils/api';
import { formatCurrency } from '../../utils/helpers';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

const SORT_OPTIONS = [
  { value: 'newest', label: '🆕 Mới nhất' },
  { value: 'price_asc', label: '💰 Giá tăng dần' },
  { value: 'price_desc', label: '💰 Giá giảm dần' },
  { value: 'rating', label: '⭐ Đánh giá cao' },
  { value: 'popular', label: '🔥 Phổ biến nhất' },
];

function SkeletonCard() {
  return (
    <div style={{ background: '#FFFFFF', borderRadius: 14, overflow: 'hidden', border: '1px solid #E7DDCB' }}>
      <div style={{ width: '100%', height: 210, background: 'linear-gradient(90deg,#EFE6D6 25%,#F7F3EA 50%,#EFE6D6 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
      <div style={{ padding: 14 }}>
        {[90, 60, 50].map(w => (
          <div key={w} style={{ height: 12, background: '#EFE6D6', borderRadius: 6, marginBottom: 10, width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid'); // grid | list
  const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('hb_wishlist') || '[]'));
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [search, setSearch] = useState(params.get('q') || '');
  const [selectedCat, setSelectedCat] = useState(params.get('categoryId') || '');
  const [sort, setSort] = useState(params.get('sort') || 'newest');
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const { addItem } = useCart();
  const toast = useToast();
  const { user } = useAuth();

  useEffect(() => {
    categoriesAPI.getAll().then(r => setCategories(r.data));
    fetchBooks();
  }, []);

  // Sync filters/sort from URL params when navigating from header/footer
  useEffect(() => {
    setSearch(params.get('q') || '');
    setSelectedCat(params.get('categoryId') || '');
    setSort(params.get('sort') || 'newest');
  }, [params]);

  const fetchBooks = async () => {
    setLoading(true);
    const r = await booksAPI.getAll();
    setBooks(r.data);
    setLoading(false);
  };

  const toggleWishlist = (bookId) => {
    const next = wishlist.includes(bookId)
      ? wishlist.filter(id => id !== bookId)
      : [...wishlist, bookId];
    setWishlist(next);
    localStorage.setItem('hb_wishlist', JSON.stringify(next));
    toast.info(wishlist.includes(bookId) ? 'Đã xoá khỏi yêu thích' : '❤️ Đã thêm vào yêu thích!');
  };

  const handleAddCart = async (book) => {
    if (!user) { toast.error('Vui lòng đăng nhập để mua hàng!'); return; }
    await addItem(book, 1);
    toast.success(`Đã thêm "${book.title}" vào giỏ!`);
  };

  const clearFilters = () => { setSearch(''); setSelectedCat(''); setPriceMin(''); setPriceMax(''); setSort('newest'); };
  const hasFilter = search || selectedCat || priceMin || priceMax;

  const filtered = books
    .filter(b => {
      const matchSearch = !search || b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase());
      const matchCat = !selectedCat || b.categoryId === selectedCat;
      const matchMin = !priceMin || b.price >= Number(priceMin);
      const matchMax = !priceMax || b.price <= Number(priceMax);
      return matchSearch && matchCat && matchMin && matchMax;
    })
    .sort((a, b) => {
      if (sort === 'price_asc') return a.price - b.price;
      if (sort === 'price_desc') return b.price - a.price;
      if (sort === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (sort === 'popular') return (b.reviewCount || 0) - (a.reviewCount || 0);
      return (b.id || '').localeCompare(a.id || ''); // newest
    });

  const stars = (r) => '★'.repeat(Math.round(r || 0)) + '☆'.repeat(5 - Math.round(r || 0));

  const BookGridCard = ({ book }) => (
    <div style={{ background: '#FFFFFF', borderRadius: 14, overflow: 'hidden', boxShadow: '0 2px 12px rgba(26,10,46,0.06)', border: '1px solid #E7DDCB', transition: 'all .22s', position: 'relative', display: 'flex', flexDirection: 'column' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 10px 32px rgba(102,126,234,0.22)'; e.currentTarget.style.borderColor='#667eea55'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 12px rgba(26,10,46,0.06)'; e.currentTarget.style.borderColor='#E7DDCB'; }}>

      {/* Wishlist button */}
      <button onClick={() => toggleWishlist(book.id)}
        style={{ position: 'absolute', top: 10, right: 10, zIndex: 2, width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.92)', border: 'none', cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.12)', transition: 'transform .18s' }}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.15)'}
        onMouseLeave={e => e.currentTarget.style.transform = ''}>
        {wishlist.includes(book.id) ? '❤️' : '🤍'}
      </button>

      {/* Category badge */}
      {book.categoryId && categories.find(c => c.id === book.categoryId) && (
        <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 2, background: 'rgba(26,10,46,0.75)', color: '#F2C66D', fontSize: '0.65rem', fontWeight: 600, padding: '3px 8px', borderRadius: 6, backdropFilter: 'blur(4px)' }}>
          {categories.find(c => c.id === book.categoryId)?.name}
        </div>
      )}

      <Link to={`/books/${book.id}`} style={{ textDecoration: 'none', display: 'block' }}>
        <div style={{ position: 'relative', overflow: 'hidden' }}>
          <img src={book.image} alt={book.title}
            style={{ width: '100%', height: 210, objectFit: 'cover', background: '#EFE6D6', display: 'block', transition: 'transform .3s' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
            onMouseLeave={e => e.currentTarget.style.transform = ''}
            onError={e => { e.target.onerror = null; e.target.src = `https://picsum.photos/seed/b${book.id}/300/210`; }} />
        </div>
      </Link>

      <div style={{ padding: '14px 14px 16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Link to={`/books/${book.id}`} style={{ textDecoration: 'none' }}>
          <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: '0.97rem', fontWeight: 600, color: '#0B1026', marginBottom: 4, lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{book.title}</h3>
        </Link>
        <p style={{ fontSize: '0.8rem', color: '#6B7280', marginBottom: 8 }}>✍️ {book.author}</p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontWeight: 700, color: '#D6A84F', fontSize: '1.05rem' }}>{formatCurrency(book.price)}</span>
          <span style={{ color: '#f59e0b', fontSize: '0.78rem' }}>{stars(book.rating)}</span>
        </div>
        <div style={{ fontSize: '0.75rem', color: '#b0a0c0', marginBottom: 12 }}>{(book.reviewCount || 0).toLocaleString()} đánh giá</div>

        <div style={{ display: 'flex', gap: 6, marginTop: 'auto' }}>
          <Link to={`/books/${book.id}`} style={{ flex: 1, padding: '8px', background: '#0B1026', color: '#F2C66D', border: 'none', borderRadius: 8, fontSize: '0.78rem', fontWeight: 600, textDecoration: 'none', textAlign: 'center' }}>Chi tiết</Link>
          {user?.role !== 'admin' && (
            <button onClick={() => handleAddCart(book)} style={{ flex: 1, padding: '8px', background: 'linear-gradient(135deg,#D6A84F,#F2C66D)', color: '#0B1026', border: 'none', borderRadius: 8, fontSize: '0.78rem', fontWeight: 800, cursor: 'pointer', boxShadow:'0 3px 10px rgba(214,168,79,0.32)' }}>🛒 Thêm</button>
          )}
        </div>
      </div>
    </div>
  );

  const BookListCard = ({ book }) => (
    <div style={{ background: '#FFFFFF', borderRadius: 14, border: '1px solid #E7DDCB', display: 'flex', gap: 0, overflow: 'hidden', transition: 'box-shadow .2s' }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = '0 6px 24px rgba(26,10,46,0.1)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = ''}>
      <Link to={`/books/${book.id}`} style={{ flexShrink: 0 }}>
        <img src={book.image} alt={book.title}
          style={{ width: 110, height: 150, objectFit: 'cover', background: '#EFE6D6', display: 'block' }}
          onError={e => { e.target.onerror = null; e.target.src = `https://picsum.photos/seed/b${book.id}/110/150`; }} />
      </Link>
      <div style={{ flex: 1, padding: '16px 18px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
            <Link to={`/books/${book.id}`} style={{ textDecoration: 'none' }}>
              <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1rem', fontWeight: 600, color: '#0B1026', marginBottom: 4, lineHeight: 1.35 }}>{book.title}</h3>
            </Link>
            <button onClick={() => toggleWishlist(book.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.1rem', flexShrink: 0 }}>
              {wishlist.includes(book.id) ? '❤️' : '🤍'}
            </button>
          </div>
          <p style={{ fontSize: '0.83rem', color: '#6B7280', marginBottom: 6 }}>✍️ {book.author} · {categories.find(c => c.id === book.categoryId)?.name}</p>
          <p style={{ fontSize: '0.82rem', color: '#7a6a8a', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{book.description}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
          <div>
            <div style={{ fontWeight: 700, color: '#D6A84F', fontSize: '1.1rem' }}>{formatCurrency(book.price)}</div>
            <div style={{ fontSize: '0.75rem', color: '#b0a0c0' }}>{stars(book.rating)} {(book.reviewCount || 0).toLocaleString()} đánh giá</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to={`/books/${book.id}`} style={{ padding: '8px 16px', background: '#0B1026', color: '#F2C66D', borderRadius: 8, fontSize: '0.83rem', fontWeight: 600, textDecoration: 'none' }}>Chi tiết</Link>
            {user?.role !== 'admin' && (
              <button onClick={() => handleAddCart(book)} style={{ padding: '8px 16px', background: 'linear-gradient(135deg,#D6A84F,#F2C66D)', color: '#0B1026', border: 'none', borderRadius: 8, fontSize: '0.83rem', fontWeight: 600, cursor: 'pointer' }}>🛒 Thêm</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '36px 24px' }}>
      <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>

      {/* Page header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: '2rem', color: '#0B1026', marginBottom: 6 }}>Kho sách</h1>
        <p style={{ color: '#6B7280', fontSize: '0.92rem' }}>
          {loading ? 'Đang tải...' : `Tìm thấy ${filtered.length} đầu sách${search ? ` cho "${search}"` : ''}`}
        </p>
      </div>

      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>

        {/* SIDEBAR FILTER */}
        <aside style={{ width: 230, flexShrink: 0, position: 'sticky', top: 80 }}>
          <div style={{ background: '#FFFFFF', borderRadius: 14, border: '1px solid #E7DDCB', overflow: 'hidden' }}>
            <div style={{ padding: '14px 16px', background: 'linear-gradient(135deg,#0B1026,#4f46e5)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#F2C66D', fontWeight: 700, fontSize: '0.9rem' }}>🔍 Bộ lọc tìm kiếm</span>
              {hasFilter && <button onClick={clearFilters} style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer', color: '#fff', fontSize: '0.75rem', borderRadius:6, padding:'3px 8px', fontWeight:600 }}>✕ Xoá</button>}
            </div>

            <div style={{ padding: '16px' }}>
              {/* Search */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 8 }}>TÌM KIẾM</label>
                <div style={{ display: 'flex', alignItems: 'center', background: '#F7F3EA', border: '1.5px solid #E7DDCB', borderRadius: 8, padding: '7px 10px', gap: 6 }}>
                  <span style={{ fontSize: '0.85rem' }}>🔍</span>
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tên sách, tác giả..."
                    style={{ flex: 1, border: 'none', background: 'none', outline: 'none', fontSize: '0.85rem', color: '#0B1026' }} />
                </div>
              </div>

              {/* Category */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 8 }}>DANH MỤC</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 7, cursor: 'pointer', background: !selectedCat ? '#f5e6c8' : 'transparent', fontSize: '0.85rem', color: '#0B1026' }}>
                    <input type="radio" name="cat" value="" checked={!selectedCat} onChange={() => setSelectedCat('')} style={{ accentColor: '#D6A84F' }} />
                    Tất cả ({books.length})
                  </label>
                  {categories.map(c => (
                    <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 7, cursor: 'pointer', background: selectedCat === c.id ? '#f5e6c8' : 'transparent', fontSize: '0.85rem', color: '#0B1026' }}>
                      <input type="radio" name="cat" value={c.id} checked={selectedCat === c.id} onChange={() => setSelectedCat(c.id)} style={{ accentColor: '#D6A84F' }} />
                      {c.name} ({books.filter(b => b.categoryId === c.id).length})
                    </label>
                  ))}
                </div>
              </div>

              {/* Price range */}
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: 8 }}>GIÁ (VNĐ)</label>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <input type="number" placeholder="Từ" value={priceMin} onChange={e => setPriceMin(e.target.value)}
                    style={{ flex: 1, padding: '7px 8px', border: '1.5px solid #E7DDCB', borderRadius: 7, fontSize: '0.82rem', background: '#F7F3EA', outline: 'none', width: 0 }} />
                  <span style={{ color: '#6B7280', fontSize: '0.8rem' }}>—</span>
                  <input type="number" placeholder="Đến" value={priceMax} onChange={e => setPriceMax(e.target.value)}
                    style={{ flex: 1, padding: '7px 8px', border: '1.5px solid #E7DDCB', borderRadius: 7, fontSize: '0.82rem', background: '#F7F3EA', outline: 'none', width: 0 }} />
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                  {[['0', '50000', 'Dưới 50K'], ['50000', '100000', '50K-100K'], ['100000', '200000', '100K-200K'], ['200000', '', 'Trên 200K']].map(([min, max, label]) => (
                    <button key={label} onClick={() => { setPriceMin(min); setPriceMax(max); }}
                      style={{ padding: '4px 8px', borderRadius: 6, border: `1px solid ${priceMin === min && priceMax === max ? '#D6A84F' : '#E7DDCB'}`, background: priceMin === min && priceMax === max ? '#f5e6c8' : 'transparent', cursor: 'pointer', fontSize: '0.72rem', color: '#334155' }}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Wishlist count */}
          {wishlist.length > 0 && (
            <div style={{ marginTop: 12, background: '#fff0f0', borderRadius: 10, padding: '12px 14px', border: '1px solid #fecaca', fontSize: '0.85rem', color: '#b85c38' }}>
              ❤️ <strong>{wishlist.length}</strong> sách yêu thích
            </div>
          )}
        </aside>

        {/* MAIN CONTENT */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Sort + View toggle bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.85rem', color: '#6B7280' }}>Sắp xếp:</span>
              <select value={sort} onChange={e => setSort(e.target.value)}
                style={{ padding: '8px 14px', border: '1.5px solid #D6A84F', borderRadius: 8, background: 'linear-gradient(135deg,#FFFFFF,#FFF5DC)', fontSize: '0.88rem', outline: 'none', cursor: 'pointer', color: '#0B1026', fontWeight:600 }}>
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.82rem', color: '#6B7280' }}>{filtered.length} sách</span>
              <div style={{ display: 'flex', borderRadius: 8, border: '1.5px solid #E7DDCB', overflow: 'hidden' }}>
                {[['grid', '⊞'], ['list', '☰']].map(([v, icon]) => (
                  <button key={v} onClick={() => setView(v)}
                    style={{ padding: '6px 12px', background: view === v ? '#0B1026' : '#FFFFFF', color: view === v ? '#F2C66D' : '#6B7280', border: 'none', cursor: 'pointer', fontSize: '1rem', transition: 'all .15s' }}>
                    {icon}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Books */}
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))', gap: 18 }}>
              {Array(12).fill(0).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 20px' }}>
              <div style={{ fontSize: '3.5rem', marginBottom: 14 }}>😔</div>
              <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.3rem', color: '#334155', marginBottom: 8 }}>Không tìm thấy sách</h3>
              <p style={{ color: '#6B7280', marginBottom: 20 }}>Thử thay đổi từ khóa, danh mục hoặc khoảng giá</p>
              <button onClick={clearFilters} style={{ padding: '10px 24px', background: '#0B1026', color: '#F2C66D', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Xoá bộ lọc</button>
            </div>
          ) : view === 'grid' ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))', gap: 18 }}>
              {filtered.map(book => <BookGridCard key={book.id} book={book} />)}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {filtered.map(book => <BookListCard key={book.id} book={book} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

