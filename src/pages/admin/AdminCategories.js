import React, { useEffect, useState } from 'react';
import { categoriesAPI } from '../../utils/api';
import { formatDate } from '../../utils/helpers';
import { useToast } from '../../context/ToastContext';

const EMPTY = { name:'', description:'' };

export default function AdminCategories() {
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [current, setCurrent] = useState(EMPTY);
  const [delConfirm, setDelConfirm] = useState(null);
  const toast = useToast();

  useEffect(() => { fetch(); }, []);
  const fetch = async () => { setLoading(true); const r = await categoriesAPI.getAll(); setCats(r.data); setLoading(false); };

  const openAdd = () => { setCurrent(EMPTY); setModal('add'); };
  const openEdit = (c) => { setCurrent(c); setModal('edit'); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (modal === 'add') { await categoriesAPI.create(current); toast.success('Thêm danh mục thành công!'); }
      else { await categoriesAPI.update(current.id, current); toast.success('Cập nhật thành công!'); }
      setModal(null); fetch();
    } catch(e) { toast.error('Có lỗi xảy ra!'); }
  };

  const handleDelete = async (id) => {
    try { await categoriesAPI.delete(id); toast.success('Đã xoá danh mục!'); fetch(); setDelConfirm(null); }
    catch(e) { toast.error('Xoá thất bại!'); }
  };

  const S = {
    inp: { width:'100%', padding:'9px 13px', border:'1.5px solid #E7DDCB', borderRadius:8, fontSize:'0.9rem', background:'#F7F3EA', fontFamily:'inherit', outline:'none', boxSizing:'border-box' },
    lab: { display:'block', marginBottom:4, fontWeight:500, fontSize:'0.85rem', color:'#334155' }
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.7rem', color:'#0B1026' }}>🏷 Quản lý danh mục</h1>
        <button onClick={openAdd} style={{ padding:'10px 20px', background:'#D6A84F', color:'#fff', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer' }}>➕ Thêm danh mục</button>
      </div>

      <div style={{ background:'#FFFFFF', borderRadius:14, border:'1px solid #E7DDCB', overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.9rem' }}>
          <thead>
            <tr style={{ background:'#0B1026' }}>
              {['#','Tên danh mục','Mô tả','Ngày tạo','Thao tác'].map(h => (
                <th key={h} style={{ padding:'11px 16px', textAlign:'left', color:'#F2C66D', fontWeight:600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={5} style={{ textAlign:'center', padding:40, color:'#6B7280' }}>⏳ Đang tải...</td></tr>
            : cats.map((cat, idx) => (
              <tr key={cat.id} style={{ borderBottom:'1px solid #E7DDCB' }}
                onMouseEnter={e => e.currentTarget.style.background='#F2ECDF'}
                onMouseLeave={e => e.currentTarget.style.background=''}>
                <td style={{ padding:'12px 16px', color:'#6B7280', fontWeight:500 }}>{idx+1}</td>
                <td style={{ padding:'12px 16px', fontWeight:600, color:'#0B1026' }}>{cat.name}</td>
                <td style={{ padding:'12px 16px', color:'#334155', maxWidth:280 }}>{cat.description}</td>
                <td style={{ padding:'12px 16px', color:'#6B7280', fontSize:'0.82rem' }}>{formatDate(cat.createdAt)}</td>
                <td style={{ padding:'12px 16px' }}>
                  <div style={{ display:'flex', gap:6 }}>
                    <button onClick={() => openEdit(cat)} style={{ padding:'5px 12px', background:'#0B1026', color:'#F2C66D', border:'none', borderRadius:6, cursor:'pointer', fontSize:'0.8rem' }}>✏️ Sửa</button>
                    <button onClick={() => setDelConfirm(cat)} style={{ padding:'5px 12px', background:'#fef2f2', color:'#b85c38', border:'1px solid #fecaca', borderRadius:6, cursor:'pointer', fontSize:'0.8rem' }}>🗑</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div style={{ position:'fixed', inset:0, background:'rgba(26,10,46,0.6)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div style={{ background:'#FFFFFF', borderRadius:18, width:'100%', maxWidth:460, boxShadow:'0 8px 40px rgba(26,10,46,0.2)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 24px', borderBottom:'1px solid #E7DDCB' }}>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.2rem', color:'#0B1026' }}>{modal==='add' ? '➕ Thêm danh mục' : '✏️ Cập nhật danh mục'}</h2>
              <button onClick={() => setModal(null)} style={{ width:30, height:30, borderRadius:'50%', background:'#EFE6D6', border:'none', cursor:'pointer' }}>✕</button>
            </div>
            <form onSubmit={handleSave} style={{ padding:'20px 24px' }}>
              <div style={{ marginBottom:14 }}>
                <label style={S.lab}>Tên danh mục *</label>
                <input style={S.inp} value={current.name} onChange={e => setCurrent({...current, name:e.target.value})} required />
              </div>
              <div style={{ marginBottom:20 }}>
                <label style={S.lab}>Mô tả</label>
                <textarea style={{ ...S.inp, height:80, resize:'vertical' }} value={current.description} onChange={e => setCurrent({...current, description:e.target.value})} />
              </div>
              <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
                <button type="button" onClick={() => setModal(null)} style={{ padding:'10px 20px', border:'1.5px solid #E7DDCB', borderRadius:8, cursor:'pointer', background:'none' }}>Huỷ</button>
                <button type="submit" style={{ padding:'10px 24px', background:'#D6A84F', color:'#fff', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer' }}>{modal==='add' ? 'Thêm' : 'Lưu'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {delConfirm && (
        <div style={{ position:'fixed', inset:0, background:'rgba(26,10,46,0.6)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div style={{ background:'#FFFFFF', borderRadius:16, padding:'28px 32px', maxWidth:360, width:'100%', textAlign:'center' }}>
            <div style={{ fontSize:'2.5rem', marginBottom:12 }}>⚠️</div>
            <h3 style={{ fontFamily:"'Playfair Display',serif", marginBottom:8 }}>Xác nhận xoá?</h3>
            <p style={{ color:'#334155', fontSize:'0.9rem', marginBottom:24 }}>Xoá danh mục <strong>"{delConfirm.name}"</strong>?</p>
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
