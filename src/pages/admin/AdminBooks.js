import React, { useEffect, useState } from 'react';
import { booksAPI, categoriesAPI } from '../../utils/api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { useToast } from '../../context/ToastContext';

const EMPTY = { title:'', author:'', categoryId:'', price:'', stock:'', description:'', image:'', publisher:'', pages:'', rating:'', reviewCount:'' };

export default function AdminBooks() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [current, setCurrent] = useState(EMPTY);
  const [search, setSearch] = useState('');
  const [delConfirm, setDelConfirm] = useState(null);
  const toast = useToast();

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    const [b, c] = await Promise.all([booksAPI.getAll(), categoriesAPI.getAll()]);
    setBooks(b.data); setCategories(c.data); setLoading(false);
  };

  const openAdd = () => { setCurrent(EMPTY); setModal('add'); };
  const openEdit = (book) => { setCurrent({ ...book, price: String(book.price), stock: String(book.stock), pages: String(book.pages||''), rating: String(book.rating||''), reviewCount: String(book.reviewCount||'') }); setModal('edit'); };

  const handleSave = async (e) => {
    e.preventDefault();
    const data = { ...current, price: Number(current.price), stock: Number(current.stock), pages: Number(current.pages)||0, rating: parseFloat(current.rating)||0, reviewCount: Number(current.reviewCount)||0 };
    try {
      if (modal === 'add') { await booksAPI.create(data); toast.success('Thêm sách thành công!'); }
      else { await booksAPI.update(current.id, data); toast.success('Cập nhật thành công!'); }
      setModal(null); fetchAll();
    } catch(e) { toast.error('Có lỗi xảy ra!'); }
  };

  const handleDelete = async (id) => {
    try { await booksAPI.delete(id); toast.success('Đã xoá sách!'); fetchAll(); setDelConfirm(null); }
    catch(e) { toast.error('Xoá thất bại!'); }
  };

  const filtered = books.filter(b => !search || b.title.toLowerCase().includes(search.toLowerCase()) || b.author.toLowerCase().includes(search.toLowerCase()));
  const catMap = Object.fromEntries(categories.map(c => [c.id, c.name]));

  const S = {
    inp: { width:'100%', padding:'9px 13px', border:'1.5px solid #E7DDCB', borderRadius:8, fontSize:'0.9rem', background:'#F7F3EA', fontFamily:'inherit', outline:'none', boxSizing:'border-box' },
    lab: { display:'block', marginBottom:4, fontWeight:500, fontSize:'0.84rem', color:'#334155' },
    row: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.7rem', color:'#0B1026' }}>Quản lý sách</h1>
        <button onClick={openAdd} style={{ padding:'10px 20px', background:'#D6A84F', color:'#fff', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>➕ Thêm sách</button>
      </div>

      {/* Search */}
      <div style={{ display:'flex', alignItems:'center', gap:8, background:'#FFFFFF', border:'1.5px solid #E7DDCB', borderRadius:8, padding:'8px 14px', marginBottom:20, maxWidth:380 }}>
        <span>🔍</span>
        <input placeholder="Tìm tên sách, tác giả..." value={search} onChange={e => setSearch(e.target.value)} style={{ border:'none', background:'none', flex:1, outline:'none', fontSize:'0.92rem' }} />
      </div>

      {/* Table */}
      <div style={{ background:'#FFFFFF', borderRadius:14, border:'1px solid #E7DDCB', overflow:'hidden' }}>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.88rem' }}>
            <thead>
              <tr style={{ background:'#0B1026' }}>
                {['Ảnh','Tên sách','Tác giả','Danh mục','Giá','Kho','Ngày thêm','Thao tác'].map(h => (
                  <th key={h} style={{ padding:'11px 14px', textAlign:'left', color:'#F2C66D', fontWeight:600, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign:'center', padding:40, color:'#6B7280' }}>⏳ Đang tải...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign:'center', padding:40, color:'#6B7280' }}>Không có dữ liệu</td></tr>
              ) : filtered.map(book => (
                <tr key={book.id} style={{ borderBottom:'1px solid #E7DDCB' }}
                  onMouseEnter={e => e.currentTarget.style.background='#F2ECDF'}
                  onMouseLeave={e => e.currentTarget.style.background=''}>
                  <td style={{ padding:'10px 14px' }}>
                    <img src={book.image} alt={book.title} style={{ width:36, height:48, objectFit:'cover', borderRadius:5 }}
                      onError={e => { e.target.onerror=null; e.target.src='https://picsum.photos/seed/book/40/55'; }} />
                  </td>
                  <td style={{ padding:'10px 14px', maxWidth:200 }}>
                    <div style={{ fontWeight:600, color:'#0B1026', lineHeight:1.3 }}>{book.title}</div>
                  </td>
                  <td style={{ padding:'10px 14px', color:'#334155' }}>{book.author}</td>
                  <td style={{ padding:'10px 14px' }}>
                    <span style={{ padding:'2px 10px', background:'#f5e6c8', color:'#D6A84F', borderRadius:20, fontSize:'0.78rem', fontWeight:600 }}>{catMap[book.categoryId] || '—'}</span>
                  </td>
                  <td style={{ padding:'10px 14px', fontWeight:700, color:'#D6A84F', whiteSpace:'nowrap' }}>{formatCurrency(book.price)}</td>
                  <td style={{ padding:'10px 14px', color: book.stock <= 10 ? '#b85c38' : '#16a34a', fontWeight:600 }}>{book.stock}</td>
                  <td style={{ padding:'10px 14px', color:'#6B7280', fontSize:'0.8rem', whiteSpace:'nowrap' }}>{formatDate(book.createdAt)}</td>
                  <td style={{ padding:'10px 14px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => openEdit(book)} style={{ padding:'5px 12px', background:'#0B1026', color:'#F2C66D', border:'none', borderRadius:6, cursor:'pointer', fontSize:'0.8rem' }}>✏️ Sửa</button>
                      <button onClick={() => setDelConfirm(book)} style={{ padding:'5px 12px', background:'#fef2f2', color:'#b85c38', border:'1px solid #fecaca', borderRadius:6, cursor:'pointer', fontSize:'0.8rem' }}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add/Edit */}
      {modal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(26,10,46,0.6)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div style={{ background:'#FFFFFF', borderRadius:18, width:'100%', maxWidth:560, maxHeight:'90vh', overflowY:'auto', boxShadow:'0 8px 40px rgba(26,10,46,0.2)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 24px', borderBottom:'1px solid #E7DDCB' }}>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.2rem', color:'#0B1026' }}>{modal==='add' ? '➕ Thêm sách mới' : '✏️ Cập nhật sách'}</h2>
              <button onClick={() => setModal(null)} style={{ width:30, height:30, borderRadius:'50%', background:'#EFE6D6', border:'none', cursor:'pointer', fontSize:'1rem' }}>✕</button>
            </div>
            <form onSubmit={handleSave} style={{ padding:'20px 24px' }}>
              <div style={{ marginBottom:12 }}>
                <label style={S.lab}>Tên sách *</label>
                <input style={S.inp} value={current.title} onChange={e => setCurrent({...current, title:e.target.value})} required />
              </div>
              <div style={{ ...S.row, marginBottom:12 }}>
                <div>
                  <label style={S.lab}>Tác giả *</label>
                  <input style={S.inp} value={current.author} onChange={e => setCurrent({...current, author:e.target.value})} required />
                </div>
                <div>
                  <label style={S.lab}>Danh mục</label>
                  <select style={S.inp} value={current.categoryId} onChange={e => setCurrent({...current, categoryId:e.target.value})}>
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ ...S.row, marginBottom:12 }}>
                <div>
                  <label style={S.lab}>Giá (VNĐ) *</label>
                  <input style={S.inp} type="number" value={current.price} onChange={e => setCurrent({...current, price:e.target.value})} required min={0} />
                </div>
                <div>
                  <label style={S.lab}>Tồn kho *</label>
                  <input style={S.inp} type="number" value={current.stock} onChange={e => setCurrent({...current, stock:e.target.value})} required min={0} />
                </div>
              </div>
              <div style={{ ...S.row, marginBottom:12 }}>
                <div>
                  <label style={S.lab}>NXB</label>
                  <input style={S.inp} value={current.publisher} onChange={e => setCurrent({...current, publisher:e.target.value})} />
                </div>
                <div>
                  <label style={S.lab}>Số trang</label>
                  <input style={S.inp} type="number" value={current.pages} onChange={e => setCurrent({...current, pages:e.target.value})} />
                </div>
              </div>
              <div style={{ marginBottom:12 }}>
                <label style={S.lab}>Link ảnh bìa</label>
                <input style={S.inp} value={current.image} onChange={e => setCurrent({...current, image:e.target.value})} placeholder="https://..." />
              </div>
              <div style={{ marginBottom:16 }}>
                <label style={S.lab}>Mô tả</label>
                <textarea style={{ ...S.inp, height:80, resize:'vertical' }} value={current.description} onChange={e => setCurrent({...current, description:e.target.value})} />
              </div>
              <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
                <button type="button" onClick={() => setModal(null)} style={{ padding:'10px 20px', border:'1.5px solid #E7DDCB', borderRadius:8, cursor:'pointer', background:'none', fontSize:'0.9rem' }}>Huỷ</button>
                <button type="submit" style={{ padding:'10px 24px', background:'#D6A84F', color:'#fff', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer', fontSize:'0.9rem' }}>{modal==='add' ? 'Thêm sách' : 'Lưu thay đổi'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {delConfirm && (
        <div style={{ position:'fixed', inset:0, background:'rgba(26,10,46,0.6)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div style={{ background:'#FFFFFF', borderRadius:16, padding:'28px 32px', maxWidth:380, width:'100%', textAlign:'center' }}>
            <div style={{ fontSize:'2.5rem', marginBottom:12 }}>⚠️</div>
            <h3 style={{ fontFamily:"'Playfair Display',serif", marginBottom:8, color:'#0B1026' }}>Xác nhận xoá?</h3>
            <p style={{ color:'#334155', fontSize:'0.9rem', marginBottom:24 }}>Bạn có chắc muốn xoá sách <strong>"{delConfirm.title}"</strong>?</p>
            <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
              <button onClick={() => setDelConfirm(null)} style={{ padding:'10px 22px', border:'1.5px solid #E7DDCB', borderRadius:8, cursor:'pointer', background:'none' }}>Huỷ</button>
              <button onClick={() => handleDelete(delConfirm.id)} style={{ padding:'10px 22px', background:'#b85c38', color:'#fff', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer' }}>Xoá</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
