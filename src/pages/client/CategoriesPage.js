import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoriesAPI, booksAPI } from '../../utils/api';


function CategoryIcon({ type, color = '#0B1026' }) {
  const common = { width: 44, height: 44, viewBox: '0 0 24 24', fill: 'none', stroke: color, strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const icons = {
    literature: <svg {...common}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/><path d="M8 6h8"/><path d="M8 10h6"/></svg>,
    economy: <svg {...common}><path d="M3 21h18"/><path d="M7 17V9"/><path d="M12 17V5"/><path d="M17 17v-7"/><path d="m6 9 4-4 4 4 5-5"/><path d="M15 4h4v4"/></svg>,
    psychology: <svg {...common}><path d="M8 5a3 3 0 0 0-3 3v1a3 3 0 0 0 0 6v1a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M16 5a3 3 0 0 1 3 3v1a3 3 0 0 1 0 6v1a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z"/><path d="M8 9h3"/><path d="M13 9h3"/><path d="M8 14h3"/><path d="M13 14h3"/></svg>,
    history: <svg {...common}><path d="M3 21h18"/><path d="M5 21V10"/><path d="M19 21V10"/><path d="M9 21V10"/><path d="M15 21V10"/><path d="M12 3 3 8h18l-9-5Z"/></svg>,
    technology: <svg {...common}><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M8 21h8"/><path d="M12 16v5"/></svg>,
    children: <svg {...common}><circle cx="12" cy="8" r="3"/><path d="M6.5 21a5.5 5.5 0 0 1 11 0"/><path d="M5 10.5 3.8 9"/><path d="M19 10.5 20.2 9"/><path d="M9.5 8h.01"/><path d="M14.5 8h.01"/></svg>,
    philosophy: <svg {...common}><path d="M12 21s-6-4-6-10a6 6 0 1 1 12 0c0 6-6 10-6 10Z"/><path d="M12 7v4l2.5 2"/></svg>,
    music: <svg {...common}><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>,
    health: <svg {...common}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/><path d="M8 12h2l1-2 2 4 1-2h2"/></svg>,
    food: <svg {...common}><path d="M4 10h16"/><path d="M6 10a6 6 0 0 1 12 0"/><path d="M5 14h14"/><path d="M7 18h10"/><path d="M12 4V2"/></svg>,
    manga: <svg {...common}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>,
    language: <svg {...common}><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18"/><path d="M12 3a15 15 0 0 0 0 18"/></svg>,
  };
  return icons[type] || icons.literature;
}

const CAT_CONFIG = {
  1: { icon: 'literature', color: '#5b4bb2', bg: 'linear-gradient(135deg,#f5f1ff,#FFFFFF)', desc: 'Tiểu thuyết, truyện ngắn, thơ văn và các tác phẩm kinh điển' },
  2: { icon: 'economy', color: '#c98721', bg: 'linear-gradient(135deg,#fff7e8,#FFFFFF)', desc: 'Đầu tư tài chính, kinh doanh, quản trị và khởi nghiệp' },
  3: { icon: 'psychology', color: '#c84d7f', bg: 'linear-gradient(135deg,#fff0f4,#fffafa)', desc: 'Tâm lý học, kỹ năng sống, phát triển bản thân' },
  4: { icon: 'history', color: '#3f7a45', bg: 'linear-gradient(135deg,#f0faef,#fbfff9)', desc: 'Lịch sử thế giới, địa lý và văn hóa các dân tộc' },
  5: { icon: 'technology', color: '#356aa8', bg: 'linear-gradient(135deg,#eef6ff,#fbfdff)', desc: 'Khoa học tự nhiên, công nghệ, AI và tương lai' },
  6: { icon: 'children', color: '#c26b28', bg: 'linear-gradient(135deg,#fff3e8,#fffaf5)', desc: 'Sách tranh, truyện kể và giáo dục cho trẻ em' },
  7: { icon: 'philosophy', color: '#6652b5', bg: 'linear-gradient(135deg,#f7f3ff,#FFFFFF)', desc: 'Triết học Đông Tây, tư tưởng và lý luận' },
  8: { icon: 'music', color: '#b64b75', bg: 'linear-gradient(135deg,#fff1f5,#fffafa)', desc: 'Hội họa, âm nhạc, nhiếp ảnh và các bộ môn nghệ thuật' },
  9: { icon: 'health', color: '#168a9a', bg: 'linear-gradient(135deg,#eefcff,#fbffff)', desc: 'Sức khỏe, dinh dưỡng, thể dục và y tế' },
  10: { icon: 'food', color: '#c99028', bg: 'linear-gradient(135deg,#fff8e7,#fffdf8)', desc: 'Công thức nấu ăn, ẩm thực Việt Nam và quốc tế' },
  11: { icon: 'manga', color: '#b45f3c', bg: 'linear-gradient(135deg,#fff2ec,#fffaf7)', desc: 'Manga Nhật Bản, truyện tranh và light novel' },
  12: { icon: 'language', color: '#394ea0', bg: 'linear-gradient(135deg,#f0f3ff,#fbfcff)', desc: 'Học tiếng Anh, IELTS, TOEIC và ngoại ngữ khác' },
};

export default function CategoriesPage() {
  const [cats, setCats] = useState([]);
  const [bookCounts, setBookCounts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([categoriesAPI.getAll(), booksAPI.getAll()]).then(([catRes, bookRes]) => {
      setCats(catRes.data);
      const counts = {};
      bookRes.data.forEach(b => {
        counts[b.categoryId] = (counts[b.categoryId] || 0) + 1;
      });
      setBookCounts(counts);
      setLoading(false);
    });
  }, []);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 40, textAlign: 'center' }}>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: '2.2rem', color: '#0B1026', marginBottom: 10 }}>
          Danh mục sách
        </h1>
        <p style={{ color: '#6B7280', fontSize: '1rem', maxWidth: 500, margin: '0 auto' }}>
          Khám phá {cats.length} danh mục với hàng trăm đầu sách đa dạng
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
          {[1,2,3,4,5,6].map(i => (
            <div key={i} style={{ height: 180, background: '#EFE6D6', borderRadius: 16, animation: 'pulse 1.5s infinite' }} />
          ))}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
          {cats.map(cat => {
            const cfg = CAT_CONFIG[cat.id] || { icon: 'literature', color: '#D6A84F', bg: 'linear-gradient(135deg,#fff7e8,#FFFFFF)', desc: cat.description };
            const count = bookCounts[cat.id] || 0;
            return (
              <Link
                key={cat.id}
                to={`/books?categoryId=${cat.id}`}
                style={{ position: 'relative', borderRadius: 18, overflow: 'hidden', textDecoration: 'none', display: 'block', transition: 'transform .25s, box-shadow .25s, border-color .25s', boxShadow: '0 8px 24px rgba(26,10,46,0.06)', border: `1px solid ${cfg.color}22`, background: '#FFFFFF' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 14px 34px rgba(26,10,46,0.12)'; e.currentTarget.style.borderColor = `${cfg.color}55`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 8px 24px rgba(26,10,46,0.06)'; e.currentTarget.style.borderColor = `${cfg.color}22`; }}>

                {/* Gradient background */}
                <div style={{ background: cfg.bg, padding: '28px 24px 20px', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: '50%', background: `${cfg.color}12` }} />
                  <div style={{ position: 'absolute', bottom: -10, left: 60, width: 60, height: 60, borderRadius: '50%', background: `${cfg.color}0C` }} />

                  <div style={{ width: 76, height: 76, borderRadius: '50%', background: 'rgba(255,255,255,.72)', border: `1px solid ${cfg.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, boxShadow: '0 8px 20px rgba(26,10,46,.07)', position: 'relative' }}><CategoryIcon type={cfg.icon} color={cfg.color} /></div>
                  <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.2rem', fontWeight: 700, color: '#0B1026', marginBottom: 0, position: 'relative' }}>
                    {cat.name}
                  </h3>
                </div>

                {/* Description footer */}
                <div style={{ background: '#FFFFFF', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <p style={{ fontSize: '0.8rem', color: '#7a6a8a', lineHeight: 1.5, flex: 1, marginRight: 10, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {cfg.desc}
                  </p>
                  <div style={{ flexShrink: 0, textAlign: 'center' }}>
                    <div style={{ fontSize: '1rem', fontWeight: 800, color: '#D6A84F' }}>{count}</div>
                    <div style={{ fontSize: '0.68rem', color: '#6B7280', whiteSpace: 'nowrap' }}>cuốn sách</div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Bottom CTA */}
      <div style={{ marginTop: 48, textAlign: 'center', background: 'linear-gradient(135deg,#0B1026,#151A33)', borderRadius: 18, padding: '40px 32px' }}>
        
        <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.5rem', color: '#F7F3EA', marginBottom: 10 }}>Không tìm thấy danh mục bạn muốn?</h3>
        <p style={{ color: 'rgba(250,246,240,0.7)', marginBottom: 20, fontSize: '0.9rem' }}>Hãy tìm kiếm trực tiếp theo tên sách, tác giả hoặc chủ đề</p>
        <Link to="/books" style={{ display: 'inline-block', padding: '12px 30px', background: '#D6A84F', color: '#0B1026', borderRadius: 10, textDecoration: 'none', fontWeight: 700 }}>
          Tìm kiếm tất cả sách →
        </Link>
      </div>
    </div>
  );
}
