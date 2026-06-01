import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { booksAPI, usersAPI, ordersAPI, categoriesAPI, couponsAPI } from '../../utils/api';
import { formatCurrency, formatDate, ORDER_STATUS } from '../../utils/helpers';


function AdminIcon({ type, size=24, color='currentColor' }) {
  const c={width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:color,strokeWidth:1.9,strokeLinecap:'round',strokeLinejoin:'round'};
  const icons={
    dashboard:<svg {...c}><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/></svg>,
    book:<svg {...c}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/><path d="M8 6h8"/><path d="M8 10h6"/></svg>,
    users:<svg {...c}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    package:<svg {...c}><path d="m21 8-9-5-9 5 9 5 9-5Z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>,
    money:<svg {...c}><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/></svg>,
    tag:<svg {...c}><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r=".8"/></svg>,
    plus:<svg {...c}><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>,
    grid:<svg {...c}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>,
    user:<svg {...c}><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></svg>,
    clipboard:<svg {...c}><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4a3 3 0 0 1 6 0"/><path d="M9 12h6M9 16h6"/></svg>,
    trophy:<svg {...c}><path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M5 5H3v2a4 4 0 0 0 4 4"/><path d="M19 5h2v2a4 4 0 0 1-4 4"/></svg>,
    lightning:<svg {...c}><path d="M13 2 4 14h7l-1 8 10-13h-7l0-7Z"/></svg>,
    loader:<svg {...c}><path d="M21 12a9 9 0 1 1-6.2-8.56"/></svg>
  };
  return icons[type]||icons.dashboard;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({ books:0, users:0, orders:0, revenue:0, coupons:0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [b, u, o, c, cp] = await Promise.all([booksAPI.getAll(), usersAPI.getAll(), ordersAPI.getAll(), categoriesAPI.getAll(), couponsAPI.getAll()]);
      const revenue = o.data.filter(x => x.status === 'delivered').reduce((s,x) => s+x.total, 0);
      const activeCoupons = (cp.data || []).filter(c => c.active && (!c.expiresAt || new Date(c.expiresAt) > new Date())).length;
      setStats({ books: b.data.length, users: u.data.length, orders: o.data.length, revenue, categories: c.data.length, coupons: activeCoupons });
      setRecentOrders(o.data.sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5));


      setLoading(false);
    })();
  }, []);

  if (loading) return (
    <div style={{ textAlign:'center', padding:80, color:'#6B7280' }}>
      <div style={{ marginBottom:14, display:'flex', justifyContent:'center' }}><AdminIcon type="loader" size={42} color="#D6A84F"/></div>
      <p style={{ fontSize:'0.95rem' }}>Đang tải dữ liệu...</p>
    </div>
  );

  const statCards = [
    { icon:<AdminIcon type="book" size={26}/>, label:'Tổng sách', value: stats.books, link:'/admin/books', accent:'#D6A84F' },
    { icon:<AdminIcon type="users" size={26}/>, label:'Tài khoản', value: stats.users, link:'/admin/users', accent:'#D6A84F' },
    { icon:<AdminIcon type="package" size={26}/>, label:'Đơn hàng', value: stats.orders, link:'/admin/orders', accent:'#D6A84F' },
    { 
      icon:(
        <span style={{
          width:26,
          height:26,
          borderRadius:'50%',
          display:'inline-flex',
          alignItems:'center',
          justifyContent:'center',
          fontSize:18,
          fontWeight:800,
          color:'#D6A84F',
          border:'2px solid #D6A84F',
          lineHeight:1
        }}>
          $
        </span>
      ), 
      label:'Doanh thu', 
      value: formatCurrency(stats.revenue), 
      link:'/admin/orders', 
      accent:'#D6A84F' 
    },
    { icon:<AdminIcon type="tag" size={26}/>, label:'Mã đang hoạt động', value: stats.coupons, link:'/admin/coupons', accent:'#D6A84F' },
  ];

  return (
    <div>
      <div style={{ marginBottom:30 }}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.9rem', color:'#0B1026', marginBottom:6 }}><span style={{display:'inline-flex',alignItems:'center',gap:10}}><AdminIcon type="dashboard" size={28} color="#D6A84F"/> Tổng quan hệ thống</span></h1>
        <p style={{ color:'#6B7280', fontSize:'0.88rem' }}>Chào mừng trở lại! Đây là tóm tắt hoạt động của cửa hàng.</p>
      </div>

      {/* Stat Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(190px,1fr))', gap:16, marginBottom:30 }}>
        {statCards.map(s => (
          <Link key={s.label} to={s.link} style={{
            background: '#FFFFFF', borderRadius:16, padding:'22px 20px',
            textDecoration:'none', display:'flex', flexDirection:'column', gap:8,
            transition:'transform .2s, box-shadow .2s, border-color .2s', border:'1px solid #E7DDCB',
            boxShadow:'0 4px 14px rgba(26,10,46,0.06)'
          }}
            onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 10px 28px rgba(26,10,46,0.14)'; e.currentTarget.style.borderColor='#D6A84F'; }}
            onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 4px 14px rgba(26,10,46,0.06)'; e.currentTarget.style.borderColor='#E7DDCB'; }}>
            <span style={{ width:48,height:48,borderRadius:14,display:'flex',alignItems:'center',justifyContent:'center',background:'#FFF5DC',border:'1px solid #EAD39A',color:s.accent }}>{s.icon}</span>
            <span style={{ fontSize:'1.75rem', fontWeight:800, color:'#0B1026', fontFamily:"'Inter',sans-serif", lineHeight:1 }}>{s.value}</span>
            <span style={{ fontSize:'0.8rem', color:'#6B7280', fontWeight:500 }}>{s.label}</span>
          </Link>
        ))}
      </div>

      {/* Quick links */}
      <div style={{ marginBottom:30 }}>
        <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.05rem', color:'#0B1026', marginBottom:14 }}><span style={{display:'inline-flex',alignItems:'center',gap:8}}><AdminIcon type="lightning" size={20} color="#D6A84F"/> Truy cập nhanh</span></h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(150px,1fr))', gap:10 }}>
          {[
            {to:'/admin/books',icon:<AdminIcon type="plus" size={22}/>,label:'Thêm sách mới', sub:'Quản lý kho sách'},
            {to:'/admin/categories',icon:<AdminIcon type="grid" size={22}/>,label:'Danh mục', sub:'Phân loại sách'},
            {to:'/admin/users',icon:<AdminIcon type="user" size={22}/>,label:'Người dùng', sub:'Quản lý tài khoản'},
            {to:'/admin/orders',icon:<AdminIcon type="clipboard" size={22}/>,label:'Đơn hàng', sub:'Xem & cập nhật'},
            {to:'/admin/coupons',icon:<AdminIcon type="tag" size={22}/>,label:'Mã giảm giá', sub:'Tạo & quản lý mã'},
          ].map(q => (
            <Link key={q.label} to={q.to} style={{
              background:'#FFFFFF', color:'#0B1026', borderRadius:13, padding:'16px 14px',
              textDecoration:'none', fontSize:'0.85rem', fontWeight:600,
              display:'flex', flexDirection:'column', gap:4, alignItems:'flex-start',
              border:'1.5px solid #E7DDCB',
              transition:'all .18s', boxShadow:'0 2px 8px rgba(26,10,46,0.05)'
            }}
              onMouseEnter={e => { e.currentTarget.style.background='#0B1026'; e.currentTarget.style.color='#F2C66D'; e.currentTarget.style.borderColor='#0B1026'; e.currentTarget.style.boxShadow='0 6px 20px rgba(26,10,46,0.18)'; }}
              onMouseLeave={e => { e.currentTarget.style.background='#FFFFFF'; e.currentTarget.style.color='#0B1026'; e.currentTarget.style.borderColor='#E7DDCB'; e.currentTarget.style.boxShadow='0 2px 8px rgba(26,10,46,0.05)'; }}>
              <span style={{ width:42,height:42,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',background:'linear-gradient(135deg,#FFF5DC,#FFFFFF)',border:'1px solid #EAD39A',color:'#D6A84F' }}>{q.icon}</span>
              <span style={{ fontWeight:700 }}>{q.label}</span>
              <span style={{ fontSize:'0.72rem', opacity:0.6 }}>{q.sub}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent orders */}

      <div style={{ background:'#FFFFFF', borderRadius:16, border:'1px solid #E7DDCB', overflow:'hidden', boxShadow:'0 2px 12px rgba(26,10,46,0.05)' }}>
        <div style={{ padding:'18px 22px', borderBottom:'1px solid #E7DDCB', display:'flex', justifyContent:'space-between', alignItems:'center', background:'linear-gradient(135deg,#FFFFFF,#F7F3EA)' }}>
          <div>
            <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.15rem', color:'#0B1026', marginBottom:2 }}><span style={{display:'inline-flex',alignItems:'center',gap:8}}><AdminIcon type="package" size={20} color="#D6A84F"/> Đơn hàng gần đây</span></h2>
            <p style={{ fontSize:'0.78rem', color:'#6B7280' }}>5 đơn hàng mới nhất</p>
          </div>
          <Link to="/admin/orders" style={{ fontSize:'0.84rem', color:'#D6A84F', fontWeight:700, textDecoration:'none', padding:'7px 16px', background:'#FFF5DC', borderRadius:8, border:'1px solid #EAD39A' }}>Xem tất cả →</Link>
        </div>
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.875rem' }}>
            <thead>
              <tr style={{ background:'#F2ECDF' }}>
                {['Mã đơn','Khách hàng','Tổng tiền','Trạng thái','Ngày đặt'].map(h => (
                  <th key={h} style={{ padding:'11px 16px', textAlign:'left', fontWeight:700, color:'#334155', whiteSpace:'nowrap', fontSize:'0.78rem', textTransform:'uppercase', letterSpacing:'0.04em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o, idx) => {
                const st = ORDER_STATUS[o.status] || { label:o.status, color:'#666' };
                return (
                  <tr key={o.id} style={{ borderBottom: idx < recentOrders.length-1 ? '1px solid #EFE6D6' : 'none', transition:'background .15s' }}
                    onMouseEnter={e => e.currentTarget.style.background='#F7F3EA'}
                    onMouseLeave={e => e.currentTarget.style.background=''}>
                    <td style={{ padding:'13px 16px' }}>
                      <span style={{ fontWeight:700, color:'#0B1026', fontFamily:'monospace', fontSize:'0.82rem', background:'#F2ECDF', padding:'3px 8px', borderRadius:6 }}>#{String(o.id).slice(-8)}</span>
                    </td>
                    <td style={{ padding:'13px 16px', color:'#334155' }}>
                      <div style={{ fontWeight:500 }}>{o.receiverName || `User #${o.userId}`}</div>
                      {o.receiverPhone && <div style={{ fontSize:'0.75rem', color:'#6B7280' }}>{o.receiverPhone}</div>}
                    </td>
                    <td style={{ padding:'13px 16px', fontWeight:700, color:'#D6A84F', fontSize:'0.95rem' }}>{formatCurrency(o.total)}</td>
                    <td style={{ padding:'13px 16px' }}>
                      <span style={{ padding:'4px 12px', borderRadius:20, fontSize:'0.74rem', fontWeight:700, background:st.color+'18', color:st.color, border:`1px solid ${st.color}30` }}>{st.label}</span>
                    </td>
                    <td style={{ padding:'13px 16px', color:'#6B7280', fontSize:'0.8rem' }}>{formatDate(o.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


