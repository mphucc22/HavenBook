import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import { booksAPI, ordersAPI, usersAPI } from '../../utils/api';
import { formatCurrency, formatDate, ORDER_STATUS } from '../../utils/helpers';
import { useToast } from '../../context/ToastContext';

const STATUS_OPTIONS = Object.entries(ORDER_STATUS);
const PAYMENT_OPTIONS = [
  { value: 'cod', label: 'COD' },
  { value: 'banking', label: 'Chuyển khoản' },
  { value: 'momo', label: 'MoMo' }
];

const emptyOrderForm = {
  userId: '',
  receiverName: '',
  receiverPhone: '',
  shippingAddress: '',
  paymentMethod: 'cod',
  status: 'pending',
  note: '',
  items: [{ bookId: '', quantity: 1 }]
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState({});
  const [usersList, setUsersList] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [detailOrder, setDetailOrder] = useState(null);
  const [delConfirm, setDelConfirm] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [orderForm, setOrderForm] = useState(emptyOrderForm);
  const toast = useToast();

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [o, u, b] = await Promise.all([ordersAPI.getAll(), usersAPI.getAll(), booksAPI.getAll()]);
      setOrders(o.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      setUsersList(u.data);
      setBooks(b.data);
      const uMap = {};
      u.data.forEach(user => { uMap[user.id] = user; });
      setUsers(uMap);
    } finally {
      setLoading(false);
    }
  };

  const isStockReservedStatus = (status) => ['confirmed', 'shipping', 'delivered'].includes(status);

  const updateStockByOrderItems = async (items = [], mode = 'decrease') => {
    for (const item of items) {
      const book = books.find(b => String(b.id) === String(item.bookId));
      if (!book) continue;

      const currentStock = Number(book.stock || 0);
      const quantity = Number(item.quantity || 0);

      if (mode === 'decrease') {
        if (currentStock < quantity) {
          throw new Error(`Sách "${item.title}" không đủ tồn kho!`);
        }
        await booksAPI.update(book.id, { ...book, stock: currentStock - quantity });
      } else {
        await booksAPI.update(book.id, { ...book, stock: currentStock + quantity });
      }
    }
  };

  const handleStatusChange = async (order, newStatus) => {
    try {
      const oldReserved = Boolean(order.inventoryAdjusted);
      const newReserved = isStockReservedStatus(newStatus);

      if (!oldReserved && newReserved) {
        await updateStockByOrderItems(order.items || [], 'decrease');
      }

      if (oldReserved && newStatus === 'cancelled') {
        await updateStockByOrderItems(order.items || [], 'increase');
      }

      const inventoryAdjusted = newStatus === 'cancelled' ? false : newReserved;

      await ordersAPI.update(order.id, {
        ...order,
        status: newStatus,
        inventoryAdjusted
      });

      toast.success('Cập nhật trạng thái thành công!');
      fetchAll();
      if (detailOrder?.id === order.id) setDetailOrder({ ...detailOrder, status: newStatus, inventoryAdjusted });
    } catch(e) {
      toast.error(e.message || 'Có lỗi xảy ra!');
    }
  };

  const handleDelete = async (id) => {
    try {
      await ordersAPI.delete(id);
      toast.success('Đã xoá đơn hàng!');
      fetchAll(); setDelConfirm(null); setDetailOrder(null);
    } catch(e) { toast.error('Xoá thất bại!'); }
  };

  const handleOpenAdd = () => {
    setOrderForm(emptyOrderForm);
    setShowAddModal(true);
  };

  const handleUserChange = (userId) => {
    const user = usersList.find(u => String(u.id) === String(userId));
    setOrderForm(f => ({
      ...f,
      userId,
      receiverName: user?.name || '',
      receiverPhone: user?.phone || '',
      shippingAddress: user?.address || ''
    }));
  };

  const updateItem = (index, field, value) => {
    setOrderForm(f => ({
      ...f,
      items: f.items.map((item, i) => i === index ? { ...item, [field]: value } : item)
    }));
  };

  const addItemRow = () => {
    setOrderForm(f => ({ ...f, items: [...f.items, { bookId: '', quantity: 1 }] }));
  };

  const removeItemRow = (index) => {
    setOrderForm(f => ({ ...f, items: f.items.filter((_, i) => i !== index) }));
  };

  const buildOrderItems = () => {
    return orderForm.items.map(item => {
      const book = books.find(b => String(b.id) === String(item.bookId));
      const quantity = Number(item.quantity);
      if (!book || !quantity || quantity <= 0) return null;
      return {
        bookId: book.id,
        title: book.title,
        price: Number(book.price) || 0,
        quantity,
        image: book.image
      };
    }).filter(Boolean);
  };

  const orderTotal = buildOrderItems().reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    const items = buildOrderItems();

    if (!orderForm.userId) return toast.error('Vui lòng chọn khách hàng!');
    if (!orderForm.receiverName.trim()) return toast.error('Vui lòng nhập tên người nhận!');
    if (!orderForm.receiverPhone.trim()) return toast.error('Vui lòng nhập số điện thoại!');
    if (!orderForm.shippingAddress.trim()) return toast.error('Vui lòng nhập địa chỉ giao hàng!');
    if (!items.length) return toast.error('Vui lòng chọn ít nhất 1 sản phẩm hợp lệ!');

    const invalidStock = items.find(item => {
      const book = books.find(b => String(b.id) === String(item.bookId));
      return book && item.quantity > Number(book.stock || 0);
    });
    if (invalidStock) return toast.error(`Sản phẩm "${invalidStock.title}" không đủ tồn kho!`);

    try {
      const shouldReserveStock = isStockReservedStatus(orderForm.status);

      if (shouldReserveStock) {
        await updateStockByOrderItems(items, 'decrease');
      }

      await ordersAPI.create({
        userId: orderForm.userId,
        receiverName: orderForm.receiverName.trim(),
        receiverPhone: orderForm.receiverPhone.trim(),
        shippingAddress: orderForm.shippingAddress.trim(),
        paymentMethod: orderForm.paymentMethod,
        status: orderForm.status,
        note: orderForm.note.trim(),
        items,
        total: orderTotal,
        inventoryAdjusted: shouldReserveStock
      });

      toast.success('Thêm đơn hàng thành công!');
      setShowAddModal(false);
      fetchAll();
    } catch(e) { toast.error(e.message || 'Thêm đơn hàng thất bại!'); }
  };

  const filtered = orders.filter(o => {
    const user = users[o.userId];
    const matchSearch = !search ||
      o.id?.toString().includes(search) ||
      o.receiverName?.toLowerCase().includes(search.toLowerCase()) ||
      user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      user?.email?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !filterStatus || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalRevenue = orders.filter(o => o.status === 'delivered').reduce((s, o) => s + (o.total || 0), 0);

  const S = {
    inp: { padding:'9px 13px', border:'1.5px solid #E7DDCB', borderRadius:8, fontSize:'0.9rem', background:'#F7F3EA', fontFamily:'inherit', outline:'none' },
    label: { display:'block', fontSize:'0.82rem', fontWeight:600, color:'#334155', marginBottom:6 },
    btnGold: { padding:'10px 18px', background:'#D6A84F', color:'#fff', border:'none', borderRadius:8, fontWeight:700, cursor:'pointer' }
  };

  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.7rem', color:'#0B1026' }}>📦 Quản lý đơn hàng</h1>
        <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap' }}>
          <div style={{ background:'#f5e6c8', borderRadius:10, padding:'8px 18px', fontSize:'0.9rem' }}>
            💰 Doanh thu đã giao: <strong style={{ color:'#D6A84F' }}>{formatCurrency(totalRevenue)}</strong>
          </div>
          <button onClick={handleOpenAdd} style={S.btnGold}>➕ Thêm đơn hàng</button>
        </div>
      </div>

      <div style={{ display:'flex', gap:12, marginBottom:20, flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, background:'#FFFFFF', border:'1.5px solid #E7DDCB', borderRadius:8, padding:'8px 14px', flex:1, minWidth:200, maxWidth:360 }}>
          <span>🔍</span>
          <input placeholder="Tìm mã đơn, tên khách..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ border:'none', background:'none', flex:1, outline:'none', fontSize:'0.92rem' }} />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ ...S.inp }}>
          <option value="">Tất cả trạng thái</option>
          {STATUS_OPTIONS.map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      <div style={{ background:'#FFFFFF', borderRadius:14, border:'1px solid #E7DDCB', overflow:'hidden' }}>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.88rem' }}>
            <thead>
              <tr style={{ background:'#0B1026' }}>
                {['Mã đơn', 'Khách hàng', 'Sản phẩm', 'Tổng tiền', 'Thanh toán', 'Trạng thái', 'Ngày đặt', 'Thao tác'].map(h => (
                  <th key={h} style={{ padding:'11px 14px', textAlign:'left', color:'#F2C66D', fontWeight:600, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign:'center', padding:40, color:'#6B7280' }}>⏳ Đang tải...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign:'center', padding:40, color:'#6B7280' }}>Không có đơn hàng nào</td></tr>
              ) : filtered.map(order => {
                const user = users[order.userId];
                const st = ORDER_STATUS[order.status] || { label: order.status, color: '#6B7280' };
                return (
                  <tr key={order.id} style={{ borderBottom:'1px solid #E7DDCB' }}
                    onMouseEnter={e => e.currentTarget.style.background='#F2ECDF'}
                    onMouseLeave={e => e.currentTarget.style.background=''}>
                    <td style={{ padding:'10px 14px', fontFamily:'monospace', fontSize:'0.78rem', color:'#334155' }}>#{String(order.id).slice(-8)}</td>
                    <td style={{ padding:'10px 14px' }}>
                      <div style={{ fontWeight:600, color:'#0B1026' }}>{order.receiverName || user?.name || '—'}</div>
                      <div style={{ fontSize:'0.78rem', color:'#6B7280' }}>{user?.email || ''}</div>
                    </td>
                    <td style={{ padding:'10px 14px', color:'#334155' }}>{order.items?.length || 0} sản phẩm</td>
                    <td style={{ padding:'10px 14px', fontWeight:700, color:'#D6A84F', whiteSpace:'nowrap' }}>{formatCurrency(order.total)}</td>
                    <td style={{ padding:'10px 14px', color:'#334155', fontSize:'0.82rem' }}>{{ cod:'COD', banking:'Chuyển khoản', momo:'MoMo' }[order.paymentMethod] || order.paymentMethod}</td>
                    <td style={{ padding:'10px 14px' }}>
                      <select value={order.status} onChange={e => handleStatusChange(order, e.target.value)}
                        style={{ padding:'4px 8px', borderRadius:6, border:`1.5px solid ${st.color}`, color: st.color, background:'#fff', fontWeight:600, fontSize:'0.8rem', cursor:'pointer', outline:'none' }}>
                        {STATUS_OPTIONS.map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                      </select>
                    </td>
                    <td style={{ padding:'10px 14px', color:'#6B7280', fontSize:'0.8rem', whiteSpace:'nowrap' }}>{formatDate(order.createdAt)}</td>
                    <td style={{ padding:'10px 14px' }}>
                      <div style={{ display:'flex', gap:6 }}>
                        <button onClick={() => setDetailOrder(order)} style={{ padding:'5px 12px', background:'#0B1026', color:'#F2C66D', border:'none', borderRadius:6, cursor:'pointer', fontSize:'0.8rem' }}>👁 Chi tiết</button>
                        <button onClick={() => setDelConfirm(order)} style={{ padding:'5px 12px', background:'#fef2f2', color:'#b85c38', border:'1px solid #fecaca', borderRadius:6, cursor:'pointer', fontSize:'0.8rem' }}>🗑</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && ReactDOM.createPortal(
        <div style={{ position:'fixed', inset:0, background:'rgba(26,10,46,0.6)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <form onSubmit={handleCreateOrder} style={{ background:'#FFFFFF', borderRadius:18, width:'100%', maxWidth:720, maxHeight:'90vh', overflowY:'auto', boxShadow:'0 8px 40px rgba(26,10,46,0.2)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 24px', borderBottom:'1px solid #E7DDCB' }}>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.2rem', color:'#0B1026' }}>➕ Thêm đơn hàng</h2>
              <button type="button" onClick={() => setShowAddModal(false)} style={{ width:30, height:30, borderRadius:'50%', background:'#EFE6D6', border:'none', cursor:'pointer', fontSize:'1rem' }}>✕</button>
            </div>

            <div style={{ padding:'20px 24px' }}>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:14, marginBottom:16 }}>
                <div>
                  <label style={S.label}>Khách hàng *</label>
                  <select value={orderForm.userId} onChange={e => handleUserChange(e.target.value)} style={{ ...S.inp, width:'100%' }}>
                    <option value="">-- Chọn khách hàng --</option>
                    {usersList.filter(u => u.role !== 'admin').map(u => <option key={u.id} value={u.id}>{u.name} - {u.email}</option>)}
                  </select>
                </div>
                <div>
                  <label style={S.label}>Người nhận *</label>
                  <input value={orderForm.receiverName} onChange={e => setOrderForm(f => ({ ...f, receiverName:e.target.value }))} style={{ ...S.inp, width:'100%' }} />
                </div>
                <div>
                  <label style={S.label}>Số điện thoại *</label>
                  <input value={orderForm.receiverPhone} onChange={e => setOrderForm(f => ({ ...f, receiverPhone:e.target.value }))} style={{ ...S.inp, width:'100%' }} />
                </div>
                <div>
                  <label style={S.label}>Thanh toán</label>
                  <select value={orderForm.paymentMethod} onChange={e => setOrderForm(f => ({ ...f, paymentMethod:e.target.value }))} style={{ ...S.inp, width:'100%' }}>
                    {PAYMENT_OPTIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </div>
                <div>
                  <label style={S.label}>Trạng thái</label>
                  <select value={orderForm.status} onChange={e => setOrderForm(f => ({ ...f, status:e.target.value }))} style={{ ...S.inp, width:'100%' }}>
                    {STATUS_OPTIONS.map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
                <div>
                  <label style={S.label}>Ghi chú</label>
                  <input value={orderForm.note} onChange={e => setOrderForm(f => ({ ...f, note:e.target.value }))} style={{ ...S.inp, width:'100%' }} />
                </div>
              </div>

              <div style={{ marginBottom:16 }}>
                <label style={S.label}>Địa chỉ giao hàng *</label>
                <textarea value={orderForm.shippingAddress} onChange={e => setOrderForm(f => ({ ...f, shippingAddress:e.target.value }))} rows={2} style={{ ...S.inp, width:'100%', resize:'vertical' }} />
              </div>

              <h3 style={{ fontSize:'0.95rem', fontWeight:700, color:'#0B1026', marginBottom:10 }}>Sản phẩm</h3>
              <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:16 }}>
                {orderForm.items.map((item, index) => {
                  const book = books.find(b => String(b.id) === String(item.bookId));
                  return (
                    <div key={index} style={{ display:'grid', gridTemplateColumns:'1fr 90px 80px 42px', gap:10, alignItems:'center' }}>
                      <select value={item.bookId} onChange={e => updateItem(index, 'bookId', e.target.value)} style={{ ...S.inp, width:'100%' }}>
                        <option value="">-- Chọn sách --</option>
                        {books.map(b => <option key={b.id} value={b.id}>{b.title} - {formatCurrency(b.price)} - Kho: {b.stock}</option>)}
                      </select>
                      <input type="number" min="1" value={item.quantity} onChange={e => updateItem(index, 'quantity', e.target.value)} style={{ ...S.inp, width:'100%' }} />
                      <div style={{ fontWeight:700, color:'#D6A84F', fontSize:'0.85rem', whiteSpace:'nowrap' }}>{book ? formatCurrency((Number(book.price) || 0) * (Number(item.quantity) || 0)) : '0 đ'}</div>
                      <button type="button" onClick={() => removeItemRow(index)} disabled={orderForm.items.length === 1} style={{ padding:'9px', border:'1px solid #fecaca', background:'#fef2f2', color:'#b85c38', borderRadius:8, cursor: orderForm.items.length === 1 ? 'not-allowed' : 'pointer', opacity: orderForm.items.length === 1 ? 0.5 : 1 }}>🗑</button>
                    </div>
                  );
                })}
              </div>
              <button type="button" onClick={addItemRow} style={{ padding:'8px 14px', background:'#f5e6c8', color:'#9a6a1f', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer', marginBottom:18 }}>➕ Thêm sản phẩm</button>

              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', borderTop:'1px solid #E7DDCB', paddingTop:16 }}>
                <div style={{ fontWeight:700, color:'#0B1026' }}>Tổng tiền: <span style={{ color:'#D6A84F', fontSize:'1.1rem' }}>{formatCurrency(orderTotal)}</span></div>
                <div style={{ display:'flex', gap:10 }}>
                  <button type="button" onClick={() => setShowAddModal(false)} style={{ padding:'10px 20px', border:'1.5px solid #E7DDCB', borderRadius:8, cursor:'pointer', background:'none' }}>Huỷ</button>
                  <button type="submit" style={S.btnGold}>Lưu đơn hàng</button>
                </div>
              </div>
            </div>
          </form>
        </div>,
        document.body
      )}

      {detailOrder && ReactDOM.createPortal(
        <div style={{ position:'fixed', inset:0, background:'rgba(26,10,46,0.6)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div style={{ background:'#FFFFFF', borderRadius:18, width:'100%', maxWidth:560, maxHeight:'90vh', overflowY:'auto', boxShadow:'0 8px 40px rgba(26,10,46,0.2)' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 24px', borderBottom:'1px solid #E7DDCB' }}>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.2rem', color:'#0B1026' }}>📦 Chi tiết đơn hàng</h2>
              <button onClick={() => setDetailOrder(null)} style={{ width:30, height:30, borderRadius:'50%', background:'#EFE6D6', border:'none', cursor:'pointer', fontSize:'1rem' }}>✕</button>
            </div>
            <div style={{ padding:'20px 24px' }}>
              <div style={{ background:'#F2ECDF', borderRadius:10, padding:'14px 16px', marginBottom:16, fontSize:'0.88rem' }}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                  <div><span style={{ color:'#6B7280' }}>Mã đơn:</span> <strong>#{String(detailOrder.id).slice(-8)}</strong></div>
                  <div><span style={{ color:'#6B7280' }}>Ngày đặt:</span> <strong>{formatDate(detailOrder.createdAt)}</strong></div>
                  <div><span style={{ color:'#6B7280' }}>Người nhận:</span> <strong>{detailOrder.receiverName || users[detailOrder.userId]?.name || '—'}</strong></div>
                  <div><span style={{ color:'#6B7280' }}>SĐT:</span> <strong>{detailOrder.receiverPhone || users[detailOrder.userId]?.phone || '—'}</strong></div>
                  <div style={{ gridColumn:'1 / -1' }}><span style={{ color:'#6B7280' }}>Địa chỉ:</span> <strong>{detailOrder.shippingAddress}</strong></div>
                  <div><span style={{ color:'#6B7280' }}>Thanh toán:</span> <strong>{{ cod:'COD', banking:'Chuyển khoản', momo:'MoMo' }[detailOrder.paymentMethod] || detailOrder.paymentMethod}</strong></div>
                  <div><span style={{ color:'#6B7280' }}>Trạng thái: </span><span style={{ fontWeight:700, color: (ORDER_STATUS[detailOrder.status] || {}).color }}>{(ORDER_STATUS[detailOrder.status] || {}).label || detailOrder.status}</span></div>
                  {detailOrder.note && <div style={{ gridColumn:'1 / -1' }}><span style={{ color:'#6B7280' }}>Ghi chú:</span> {detailOrder.note}</div>}
                </div>
              </div>

              <h3 style={{ fontSize:'0.9rem', fontWeight:600, color:'#0B1026', marginBottom:10 }}>Sản phẩm đã đặt</h3>
              <div style={{ border:'1px solid #E7DDCB', borderRadius:10, overflow:'hidden', marginBottom:16 }}>
                {detailOrder.items?.map((item, i) => (
                  <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 14px', borderBottom: i < detailOrder.items.length - 1 ? '1px solid #EFE6D6' : 'none' }}>
                    <img src={item.image} alt={item.title} style={{ width:36, height:48, objectFit:'cover', borderRadius:5 }} onError={e => { e.target.onerror=null; e.target.src='https://picsum.photos/seed/book/40/55'; }} />
                    <div style={{ flex:1 }}><div style={{ fontWeight:600, fontSize:'0.88rem', color:'#0B1026' }}>{item.title}</div><div style={{ fontSize:'0.8rem', color:'#6B7280' }}>x{item.quantity} × {formatCurrency(item.price)}</div></div>
                    <div style={{ fontWeight:700, color:'#D6A84F', fontSize:'0.88rem' }}>{formatCurrency(item.price * item.quantity)}</div>
                  </div>
                ))}
              </div>

              <div style={{ textAlign:'right', fontSize:'1rem', fontWeight:700, color:'#0B1026' }}>Tổng cộng: <span style={{ color:'#D6A84F', fontSize:'1.1rem' }}>{formatCurrency(detailOrder.total)}</span></div>
              <div style={{ marginTop:16, display:'flex', alignItems:'center', gap:10 }}>
                <span style={{ fontSize:'0.88rem', color:'#334155' }}>Cập nhật trạng thái:</span>
                <select value={detailOrder.status} onChange={e => handleStatusChange(detailOrder, e.target.value)} style={{ padding:'7px 12px', borderRadius:8, border:'1.5px solid #E7DDCB', background:'#F7F3EA', fontFamily:'inherit', outline:'none', cursor:'pointer' }}>
                  {STATUS_OPTIONS.map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {delConfirm && ReactDOM.createPortal(
        <div style={{ position:'fixed', inset:0, background:'rgba(26,10,46,0.6)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }}>
          <div style={{ background:'#FFFFFF', borderRadius:16, padding:'28px 32px', maxWidth:380, width:'100%', textAlign:'center' }}>
            <div style={{ fontSize:'2.5rem', marginBottom:12 }}>⚠️</div>
            <h3 style={{ fontFamily:"'Playfair Display',serif", marginBottom:8, color:'#0B1026' }}>Xác nhận xoá?</h3>
            <p style={{ color:'#334155', fontSize:'0.9rem', marginBottom:24 }}>Bạn có chắc muốn xoá đơn hàng <strong>#{String(delConfirm.id).slice(-8)}</strong>?</p>
            <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
              <button onClick={() => setDelConfirm(null)} style={{ padding:'10px 22px', border:'1.5px solid #E7DDCB', borderRadius:8, cursor:'pointer', background:'none' }}>Huỷ</button>
              <button onClick={() => handleDelete(delConfirm.id)} style={{ padding:'10px 22px', background:'#b85c38', color:'#fff', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer' }}>Xoá</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
