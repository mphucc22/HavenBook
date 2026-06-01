import React, { useEffect, useState } from 'react';
import { usersAPI } from '../../utils/api';
import { formatDate } from '../../utils/helpers';
import { useToast } from '../../context/ToastContext';

const EMPTY = { name:'', email:'', password:'', phone:'', address:'', role:'user' };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [current, setCurrent] = useState(EMPTY);
  const [search, setSearch] = useState('');
  const [delConfirm, setDelConfirm] = useState(null);
  const toast = useToast();

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    const r = await usersAPI.getAll();
    setUsers(r.data);
    setLoading(false);
  };

  const openAdd = () => { setCurrent(EMPTY); setModal('add'); };
  const openEdit = (u) => { setCurrent({ ...u }); setModal('edit'); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (modal === 'add') {
        const exists = users.find(u => u.email === current.email);
        if (exists) { toast.error('Email đã tồn tại!'); return; }
        await usersAPI.create(current);
        toast.success('Thêm người dùng thành công!');
      } else {
        await usersAPI.update(current.id, current);
        toast.success('Cập nhật thành công!');
      }
      setModal(null); fetchAll();
    } catch(e) { toast.error('Có lỗi xảy ra!'); }
  };

  const handleDelete = async (id) => {
    try {
      await usersAPI.delete(id);
      toast.success('Đã xoá người dùng!');
      fetchAll(); setDelConfirm(null);
    } catch(e) { toast.error('Xoá thất bại!'); }
  };

  const filtered = users.filter(u =>
    !search ||
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const S = {
    inp: { width:'100%', padding:'9px 13px', border:'1.5px solid #E7DDCB', borderRadius:8, fontSize:'0.9rem', background:'#F7F3EA', fontFamily:'inherit', outline:'none', boxSizing:'border-box' },
    lab: { display:'block', marginBottom:4, fontWeight:500, fontSize:'0.84rem', color:'#334155' },
    row: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.7rem', color:'#0B1026' }}>👥 Quản lý người dùng</h1>
        <button onClick={openAdd} style={{ padding:'10px 20px', background:'#D6A84F', color:'#fff', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer', display:'flex', alignItems:'center', gap:6 }}>➕ Thêm người dùng</button>
      </div>

      {/* Search */}
      <div style={{ display:'flex', alignItems:'center', gap:8, background:'#FFFFFF', border:'1.5px solid #E7DDCB', borderRadius:8, padding:'8px 14px', marginBottom:20, maxWidth:380 }}>
        <span>🔍</span>
        <input placeholder="Tìm tên, email..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ border:'none', background:'none', flex:1, outline:'none', fontSize:'0.92rem' }} />
      </div>

      {/* Table */}
      <div style={{ background:'#FFFFFF', borderRadius:14, border:'1px solid #E7DDCB', overflow:'hidden' }}>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.88rem' }}>
            <thead>
              <tr style={{ background:'#0B1026' }}>
                {['Tên', 'Email', 'Điện thoại', 'Vai trò', 'Địa chỉ', 'Ngày tạo', 'Thao tác'].map(h => (
                  <th key={h} style={{ padding:'11px 14px', textAlign:'left', color:'#F2C66D', fontWeight:600, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign:'center', padding:40, color:'#6B7280' }}>⏳ Đang tải...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign:'center', padding:40, color:'#6B7280' }}>Không có dữ liệu</td></tr>
              ) : filtered.map(u => (
                <tr key={u.id} style={{ borderBottom:'1px solid #E7DDCB' }}
                  onMouseEnter={e => e.currentTarget.style.background='#F2ECDF'}
                  onMouseLeave={e => e.currentTarget.style.background=''}>
                  <td style={{ padding:'10px 14px', fontWeight:600, color:'#0B1026' }}>{u.name}</td>
                  <td style={{ padding:'10px 14px', color:'#334155' }}>{u.email}</td>
                  <td style={{ padding:'10px 14px', color:'#334155' }}>{u.phone || '—'}</td>
                  <td style={{ padding:'10px 14px' }}>
                    <span style={{
                      padding:'2px 10px', borderRadius:20, fontSize:'0.78rem', fontWeight:600,
                      background: u.role === 'admin' ? '#0B1026' : '#f5e6c8',
                      color: u.role === 'admin' ? '#F2C66D' : '#D6A84F'
                    }}>{u.role === 'admin' ? '👑 Admin' : '👤 User'}</span>
                  </td>
                  <td style={{ padding:'10px 14px', color:'#334155', maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{u.address || '—'}</td>
                  <td style={{ padding:'10px 14px', color:'#6B7280', fontSize:'0.8rem', whiteSpace:'nowrap' }}>{formatDate(u.createdAt)}</td>
                  <td style={{ padding:'10px 14px' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => openEdit(u)} style={{ padding:'5px 12px', background:'#0B1026', color:'#F2C66D', border:'none', borderRadius:6, cursor:'pointer', fontSize:'0.8rem' }}>✏️ Sửa</button>
                      <button onClick={() => setDelConfirm(u)} style={{ padding:'5px 12px', background:'#fef2f2', color:'#b85c38', border:'1px solid #fecaca', borderRadius:6, cursor:'pointer', fontSize:'0.8rem' }}>🗑</button>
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
          <div style={{ background:'#FFFFFF', borderRadius:18, width:'100%', maxWidth:500, maxHeight:'90vh', overflowY:'auto', boxShadow:'0 8px 40px rgba(26,10,46,0.2)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 24px', borderBottom:'1px solid #E7DDCB' }}>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.2rem', color:'#0B1026' }}>{modal === 'add' ? '➕ Thêm người dùng' : '✏️ Cập nhật người dùng'}</h2>
              <button onClick={() => setModal(null)} style={{ width:30, height:30, borderRadius:'50%', background:'#EFE6D6', border:'none', cursor:'pointer', fontSize:'1rem' }}>✕</button>
            </div>
            <form onSubmit={handleSave} style={{ padding:'20px 24px' }}>
              <div style={{ ...S.row, marginBottom:12 }}>
                <div>
                  <label style={S.lab}>Họ tên *</label>
                  <input style={S.inp} value={current.name} onChange={e => setCurrent({...current, name:e.target.value})} required />
                </div>
                <div>
                  <label style={S.lab}>Email *</label>
                  <input style={S.inp} type="email" value={current.email} onChange={e => setCurrent({...current, email:e.target.value})} required />
                </div>
              </div>
              <div style={{ ...S.row, marginBottom:12 }}>
                <div>
                  <label style={S.lab}>Mật khẩu {modal === 'edit' && <span style={{ color:'#6B7280', fontWeight:400 }}>(để trống = không đổi)</span>}</label>
                  <input style={S.inp} type="text" value={current.password} onChange={e => setCurrent({...current, password:e.target.value})} required={modal === 'add'} />
                </div>
                <div>
                  <label style={S.lab}>Điện thoại</label>
                  <input style={S.inp} value={current.phone || ''} onChange={e => setCurrent({...current, phone:e.target.value})} />
                </div>
              </div>
              <div style={{ marginBottom:12 }}>
                <label style={S.lab}>Địa chỉ</label>
                <input style={S.inp} value={current.address || ''} onChange={e => setCurrent({...current, address:e.target.value})} />
              </div>
              <div style={{ marginBottom:16 }}>
                <label style={S.lab}>Vai trò</label>
                <select style={S.inp} value={current.role} onChange={e => setCurrent({...current, role:e.target.value})}>
                  <option value="user">👤 User</option>
                  <option value="admin">👑 Admin</option>
                </select>
              </div>
              <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
                <button type="button" onClick={() => setModal(null)} style={{ padding:'10px 20px', border:'1.5px solid #E7DDCB', borderRadius:8, cursor:'pointer', background:'none', fontSize:'0.9rem' }}>Huỷ</button>
                <button type="submit" style={{ padding:'10px 24px', background:'#D6A84F', color:'#fff', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer', fontSize:'0.9rem' }}>{modal === 'add' ? 'Thêm' : 'Lưu thay đổi'}</button>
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
            <p style={{ color:'#334155', fontSize:'0.9rem', marginBottom:24 }}>Bạn có chắc muốn xoá người dùng <strong>"{delConfirm.name}"</strong>?</p>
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
