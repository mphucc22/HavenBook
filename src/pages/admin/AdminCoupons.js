import React, { useState, useEffect, useCallback } from 'react';
import { couponsAPI } from '../../utils/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate } from '../../utils/helpers';

const COUPON_TYPES = [
  { value: 'percent', label: 'Giảm theo %', icon: '%' },
  { value: 'fixed', label: 'Giảm số tiền cố định', icon: '₫' },
  { value: 'shipping', label: 'Miễn phí vận chuyển', icon: '🚚' },
];

const empty = {
  code: '', type: 'percent', value: 10, label: '',
  minOrder: 0, maxUses: 100, active: true, expiresAt: ''
};

function StatBadge({ count, active }) {
  return (
    <span style={{
      padding: '3px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700,
      background: active ? '#dcfce720' : '#f1f5f920',
      color: active ? '#16a34a' : '#6B7280',
      border: `1px solid ${active ? '#bbf7d0' : '#E7DDCB'}`
    }}>{count}</span>
  );
}

function TypeTag({ type }) {
  const map = {
    percent: { bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe', text: '% Phần trăm' },
    fixed: { bg: '#fff7ed', color: '#ea580c', border: '#fed7aa', text: '₫ Cố định' },
    shipping: { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0', text: '🚚 Miễn ship' },
  };
  const t = map[type] || map.percent;
  return (
    <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700, background: t.bg, color: t.color, border: `1px solid ${t.border}` }}>
      {t.text}
    </span>
  );
}

function ProgressBar({ used, max }) {
  const pct = max > 0 ? Math.min((used / max) * 100, 100) : 0;
  const color = pct >= 100 ? '#ef4444' : pct >= 75 ? '#f59e0b' : '#22c55e';
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#6B7280', marginBottom: 4 }}>
        <span>{used} đã dùng</span><span>{max} tổng</span>
      </div>
      <div style={{ height: 6, background: '#EFE6D6', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 4, transition: 'width .4s ease' }} />
      </div>
    </div>
  );
}

export default function AdminCoupons() {
  const toast = useToast();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await couponsAPI.getAll();
      setCoupons(r.data || []);
    } catch { toast.error('Không tải được danh sách mã giảm giá'); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const filtered = coupons.filter(c => {
    const matchSearch = c.code.toLowerCase().includes(search.toLowerCase()) ||
      (c.label || '').toLowerCase().includes(search.toLowerCase());
    const now = new Date();
    const expired = c.expiresAt && new Date(c.expiresAt) < now;
    const exhausted = c.maxUses > 0 && c.usedCount >= c.maxUses;
    const isActive = c.active && !expired && !exhausted;
    if (filterStatus === 'active') return matchSearch && isActive;
    if (filterStatus === 'inactive') return matchSearch && !isActive;
    return matchSearch;
  });

  const openAdd = () => { setEditItem(null); setForm(empty); setModalOpen(true); };
  const openEdit = (c) => {
    setEditItem(c);
    setForm({
      code: c.code, type: c.type, value: c.value, label: c.label,
      minOrder: c.minOrder || 0, maxUses: c.maxUses || 0, active: c.active,
      expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : ''
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.code.trim()) { toast.error('Vui lòng nhập mã coupon'); return; }
    if (!form.label.trim()) { toast.error('Vui lòng nhập mô tả mã'); return; }
    if (form.type !== 'shipping' && (!form.value || form.value <= 0)) {
      toast.error('Giá trị giảm phải lớn hơn 0'); return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        code: form.code.trim().toUpperCase(),
        value: Number(form.value),
        minOrder: Number(form.minOrder),
        maxUses: Number(form.maxUses),
        expiresAt: form.expiresAt ? new Date(form.expiresAt + 'T23:59:59').toISOString() : null,
      };
      if (editItem) {
        await couponsAPI.update(editItem.id, { ...editItem, ...payload });
        toast.success('Cập nhật mã giảm giá thành công!');
      } else {
        const exists = coupons.find(c => c.code === payload.code);
        if (exists) { toast.error('Mã coupon này đã tồn tại!'); setSaving(false); return; }
        await couponsAPI.create(payload);
        toast.success('Thêm mã giảm giá thành công!');
      }
      setModalOpen(false);
      load();
    } catch { toast.error('Lưu thất bại, vui lòng thử lại'); }
    finally { setSaving(false); }
  };

  const handleToggle = async (c) => {
    try {
      await couponsAPI.update(c.id, { ...c, active: !c.active });
      toast.success(`Đã ${!c.active ? 'kích hoạt' : 'tắt'} mã ${c.code}`);
      load();
    } catch { toast.error('Cập nhật thất bại'); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await couponsAPI.delete(deleteId);
      toast.success('Đã xoá mã giảm giá');
      setDeleteId(null); load();
    } catch { toast.error('Xoá thất bại'); }
  };

  const activeCoupons = coupons.filter(c => {
    const expired = c.expiresAt && new Date(c.expiresAt) < new Date();
    return c.active && !expired && !(c.maxUses > 0 && c.usedCount >= c.maxUses);
  });

  const isExpired = (c) => c.expiresAt && new Date(c.expiresAt) < new Date();
  const isExhausted = (c) => c.maxUses > 0 && c.usedCount >= c.maxUses;
  const getStatus = (c) => {
    if (!c.active) return { label: 'Đã tắt', color: '#6B7280', bg: '#F2ECDF', border: '#E7DDCB' };
    if (isExpired(c)) return { label: 'Hết hạn', color: '#ef4444', bg: '#fef2f2', border: '#fecaca' };
    if (isExhausted(c)) return { label: 'Hết lượt', color: '#f59e0b', bg: '#fffbeb', border: '#EAD39A' };
    return { label: 'Đang hoạt động', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' };
  };

  return (
    <div>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 14 }}>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: '1.75rem', color: '#0B1026', marginBottom: 6 }}>
            🏷️ Quản lý mã giảm giá
          </h1>
          <p style={{ color: '#6B7280', fontSize: '0.88rem' }}>
            Tạo và quản lý các mã khuyến mãi cho khách hàng
          </p>
        </div>
        <button onClick={openAdd} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '11px 22px', background: 'linear-gradient(135deg,#0B1026,#151A33)',
          color: '#F2C66D', border: 'none', borderRadius: 12, cursor: 'pointer',
          fontWeight: 700, fontSize: '0.92rem', boxShadow: '0 4px 14px rgba(26,10,46,0.22)',
          transition: 'transform .15s'
        }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
          onMouseLeave={e => e.currentTarget.style.transform = ''}>
          <span style={{ fontSize: '1.1rem' }}>+</span> Tạo mã mới
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(170px,1fr))', gap: 14, marginBottom: 26 }}>
        {[
          { label: 'Tổng mã', value: coupons.length, icon: '🏷️', color: '#0B1026', bg: 'linear-gradient(135deg,#F2ECDF,#FFFFFF)' },
          { label: 'Đang hoạt động', value: activeCoupons.length, icon: '✅', color: '#16a34a', bg: 'linear-gradient(135deg,#f0fdf4,#dcfce7)' },
          { label: 'Đã tắt/hết hạn', value: coupons.length - activeCoupons.length, icon: '⏸️', color: '#6B7280', bg: 'linear-gradient(135deg,#f9f7f5,#F2ECDF)' },
          { label: 'Lượt dùng', value: coupons.reduce((s, c) => s + (c.usedCount || 0), 0), icon: '🎟️', color: '#D6A84F', bg: 'linear-gradient(135deg,#fffbef,#fef9ec)' },
        ].map(s => (
          <div key={s.label} style={{ background: s.bg, borderRadius: 14, padding: '18px 20px', border: '1px solid #E7DDCB', boxShadow: '0 2px 8px rgba(26,10,46,0.04)' }}>
            <div style={{ fontSize: '1.6rem', marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontSize: '1.7rem', fontWeight: 800, color: s.color, fontFamily: "'Playfair Display',serif", lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: '0.78rem', color: '#6B7280', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#6B7280', fontSize: '0.9rem' }}>🔍</span>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Tìm theo mã hoặc mô tả..."
            style={{ width: '100%', padding: '10px 14px 10px 36px', border: '1.5px solid #E7DDCB', borderRadius: 10, fontSize: '0.88rem', background: '#FFFFFF', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' }}
          />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {[['all', 'Tất cả'], ['active', 'Đang hoạt động'], ['inactive', 'Không hoạt động']].map(([v, l]) => (
            <button key={v} onClick={() => setFilterStatus(v)} style={{
              padding: '9px 16px', borderRadius: 10, border: '1.5px solid',
              borderColor: filterStatus === v ? '#D6A84F' : '#E7DDCB',
              background: filterStatus === v ? '#FFF5DC' : '#FFFFFF',
              color: filterStatus === v ? '#D6A84F' : '#7a6a8a',
              fontSize: '0.84rem', fontWeight: filterStatus === v ? 700 : 500, cursor: 'pointer'
            }}>{l}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#6B7280' }}>
          <div style={{ fontSize: '2rem', marginBottom: 12, animation: 'spin 1s linear infinite' }}>⏳</div>
          <p>Đang tải dữ liệu...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', background: '#FFFFFF', borderRadius: 16, border: '1px solid #E7DDCB' }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>🏷️</div>
          <p style={{ color: '#6B7280', fontSize: '0.95rem' }}>
            {search ? 'Không tìm thấy mã phù hợp' : 'Chưa có mã giảm giá nào'}
          </p>
          {!search && <button onClick={openAdd} style={{ marginTop: 16, padding: '10px 24px', background: '#0B1026', color: '#F2C66D', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 600 }}>+ Tạo mã đầu tiên</button>}
        </div>
      ) : (
        <div style={{ background: '#FFFFFF', borderRadius: 16, border: '1px solid #E7DDCB', overflow: 'hidden', boxShadow: '0 2px 12px rgba(26,10,46,0.05)' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg,#F2ECDF,#ede8df)' }}>
                  {['Mã coupon', 'Loại giảm', 'Giá trị', 'Điều kiện', 'Lượt sử dụng', 'Hạn sử dụng', 'Trạng thái', 'Hành động'].map(h => (
                    <th key={h} style={{ padding: '13px 16px', textAlign: 'left', fontWeight: 700, color: '#334155', whiteSpace: 'nowrap', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, idx) => {
                  const st = getStatus(c);
                  return (
                    <tr key={c.id} style={{
                      borderBottom: idx < filtered.length - 1 ? '1px solid #EFE6D6' : 'none',
                      transition: 'background .15s'
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = '#F7F3EA'}
                      onMouseLeave={e => e.currentTarget.style.background = ''}>

                      {/* Code */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            background: 'linear-gradient(135deg,#0B1026,#151A33)',
                            color: '#F2C66D', borderRadius: 8, padding: '4px 10px',
                            fontFamily: 'monospace', fontWeight: 800, fontSize: '0.88rem', letterSpacing: 1
                          }}>{c.code}</div>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#6B7280', marginTop: 4, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.label}</div>
                      </td>

                      {/* Type */}
                      <td style={{ padding: '14px 16px' }}><TypeTag type={c.type} /></td>

                      {/* Value */}
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: '#D6A84F', fontSize: '0.95rem' }}>
                        {c.type === 'percent' ? `${c.value}%` : c.type === 'fixed' ? formatCurrency(c.value) : 'Miễn ship'}
                      </td>

                      {/* Min order */}
                      <td style={{ padding: '14px 16px', color: '#7a6a8a', fontSize: '0.82rem' }}>
                        {c.minOrder > 0 ? `Tối thiểu ${formatCurrency(c.minOrder)}` : <span style={{ color: '#6B7280' }}>Không yêu cầu</span>}
                      </td>

                      {/* Uses */}
                      <td style={{ padding: '14px 16px', minWidth: 140 }}>
                        <ProgressBar used={c.usedCount || 0} max={c.maxUses || 0} />
                      </td>

                      {/* Expires */}
                      <td style={{ padding: '14px 16px', fontSize: '0.82rem', color: isExpired(c) ? '#ef4444' : '#7a6a8a' }}>
                        {c.expiresAt ? (
                          <div>
                            <div style={{ fontWeight: 600 }}>{formatDate(c.expiresAt)}</div>
                            {isExpired(c) && <div style={{ fontSize: '0.72rem', color: '#ef4444' }}>Đã hết hạn</div>}
                          </div>
                        ) : <span style={{ color: '#6B7280' }}>Không giới hạn</span>}
                      </td>

                      {/* Status */}
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 700, background: st.bg, color: st.color, border: `1px solid ${st.border}` }}>
                          {st.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <button onClick={() => handleToggle(c)} title={c.active ? 'Tắt mã' : 'Bật mã'} style={{
                            padding: '6px 10px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600,
                            background: c.active ? '#fff7ed' : '#f0fdf4',
                            color: c.active ? '#ea580c' : '#16a34a',
                            transition: 'opacity .15s'
                          }}>
                            {c.active ? '⏸ Tắt' : '▶ Bật'}
                          </button>
                          <button onClick={() => openEdit(c)} style={{
                            padding: '6px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
                            background: '#eff6ff', color: '#2563eb', fontSize: '0.8rem', fontWeight: 600
                          }}>✏️ Sửa</button>
                          <button onClick={() => setDeleteId(c.id)} style={{
                            padding: '6px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
                            background: '#fef2f2', color: '#dc2626', fontSize: '0.8rem', fontWeight: 600
                          }}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '10px 16px', borderTop: '1px solid #EFE6D6', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: '#6B7280' }}>
            <span>Hiển thị {filtered.length} / {coupons.length} mã giảm giá</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <StatBadge count={`${activeCoupons.length} hoạt động`} active />
              <StatBadge count={`${coupons.length - activeCoupons.length} không hoạt động`} active={false} />
            </div>
          </div>
        </div>
      )}

      {/* ── Add/Edit Modal ── */}
      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,10,46,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
          <div style={{ background: '#FFFFFF', borderRadius: 20, width: '100%', maxWidth: 560, maxHeight: '90vh', overflow: 'auto', boxShadow: '0 24px 64px rgba(26,10,46,0.28)' }}>
            {/* Modal Header */}
            <div style={{ background: 'linear-gradient(135deg,#0B1026,#151A33)', padding: '20px 26px', borderRadius: '20px 20px 0 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontFamily: "'Playfair Display',serif", color: '#F2C66D', fontSize: '1.2rem', margin: 0 }}>
                {editItem ? '✏️ Chỉnh sửa mã giảm giá' : '✨ Tạo mã giảm giá mới'}
              </h2>
              <button onClick={() => setModalOpen(false)} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', color: '#F2C66D', width: 34, height: 34, borderRadius: '50%', cursor: 'pointer', fontSize: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
            </div>

            <div style={{ padding: '26px' }}>
              {/* Code + Active toggle */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 14, marginBottom: 18 }}>
                <div>
                  <label style={lbl}>Mã coupon *</label>
                  <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                    placeholder="Ví dụ: SUMMER20"
                    style={{ ...inp, fontFamily: 'monospace', letterSpacing: 2, fontWeight: 700, fontSize: '1rem' }} />
                  <p style={{ fontSize: '0.73rem', color: '#6B7280', marginTop: 4 }}>Chỉ dùng chữ in hoa và số, không dấu cách</p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, paddingTop: 28 }}>
                  <span style={{ fontSize: '0.75rem', color: '#7a6a8a', fontWeight: 600 }}>Kích hoạt</span>
                  <button onClick={() => setForm(f => ({ ...f, active: !f.active }))} style={{
                    width: 52, height: 28, borderRadius: 14, border: 'none', cursor: 'pointer',
                    background: form.active ? 'linear-gradient(135deg,#22c55e,#16a34a)' : '#E7DDCB',
                    position: 'relative', transition: 'background .2s'
                  }}>
                    <span style={{
                      position: 'absolute', top: 3, width: 22, height: 22, borderRadius: '50%', background: '#fff',
                      transition: 'left .2s', left: form.active ? 27 : 3,
                      boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
                    }} />
                  </button>
                </div>
              </div>

              {/* Label */}
              <div style={{ marginBottom: 18 }}>
                <label style={lbl}>Mô tả mã *</label>
                <input value={form.label} onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
                  placeholder="Ví dụ: Giảm 20% dịp hè"
                  style={inp} />
              </div>

              {/* Type */}
              <div style={{ marginBottom: 18 }}>
                <label style={lbl}>Loại giảm giá *</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
                  {COUPON_TYPES.map(t => (
                    <button key={t.value} onClick={() => setForm(f => ({ ...f, type: t.value }))} style={{
                      padding: '11px 8px', borderRadius: 10, border: '2px solid',
                      borderColor: form.type === t.value ? '#D6A84F' : '#E7DDCB',
                      background: form.type === t.value ? '#FFF5DC' : '#F7F3EA',
                      cursor: 'pointer', textAlign: 'center', transition: 'all .15s'
                    }}>
                      <div style={{ fontSize: '1.1rem', marginBottom: 4 }}>{t.icon}</div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600, color: form.type === t.value ? '#D6A84F' : '#7a6a8a' }}>{t.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Value + Min order */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 18 }}>
                <div>
                  <label style={lbl}>{form.type === 'percent' ? 'Phần trăm giảm (%)' : form.type === 'fixed' ? 'Số tiền giảm (₫)' : 'Giá trị (để 0)'}</label>
                  <input type="number" value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))}
                    disabled={form.type === 'shipping'}
                    min={0} max={form.type === 'percent' ? 100 : undefined}
                    placeholder={form.type === 'percent' ? '10' : '50000'}
                    style={{ ...inp, opacity: form.type === 'shipping' ? 0.5 : 1 }} />
                </div>
                <div>
                  <label style={lbl}>Đơn hàng tối thiểu (₫)</label>
                  <input type="number" value={form.minOrder} onChange={e => setForm(f => ({ ...f, minOrder: e.target.value }))}
                    min={0} placeholder="0 = không yêu cầu" style={inp} />
                </div>
              </div>

              {/* Max uses + Expiry */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 24 }}>
                <div>
                  <label style={lbl}>Số lượt dùng tối đa</label>
                  <input type="number" value={form.maxUses} onChange={e => setForm(f => ({ ...f, maxUses: e.target.value }))}
                    min={0} placeholder="0 = không giới hạn" style={inp} />
                </div>
                <div>
                  <label style={lbl}>Ngày hết hạn</label>
                  <input type="date" value={form.expiresAt} onChange={e => setForm(f => ({ ...f, expiresAt: e.target.value }))}
                    min={new Date().toISOString().slice(0, 10)} style={inp} />
                </div>
              </div>

              {/* Preview */}
              {form.code && (
                <div style={{ background: 'linear-gradient(135deg,#0B1026,#151A33)', borderRadius: 12, padding: '14px 18px', marginBottom: 22, display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ background: 'rgba(232,185,106,0.15)', borderRadius: 8, padding: '6px 14px', fontFamily: 'monospace', fontWeight: 800, color: '#F2C66D', fontSize: '1rem', letterSpacing: 2 }}>{form.code}</div>
                  <div>
                    <div style={{ color: '#F7F3EA', fontWeight: 600, fontSize: '0.88rem' }}>{form.label || 'Mô tả mã...'}</div>
                    <div style={{ color: '#6B7280', fontSize: '0.75rem' }}>
                      {form.type === 'percent' ? `Giảm ${form.value}%` : form.type === 'fixed' ? `Giảm ${formatCurrency(Number(form.value) || 0)}` : 'Miễn phí vận chuyển'}
                      {form.minOrder > 0 && ` · Tối thiểu ${formatCurrency(Number(form.minOrder))}`}
                    </div>
                  </div>
                </div>
              )}

              {/* Buttons */}
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setModalOpen(false)} style={{ flex: 1, padding: '12px', background: '#F2ECDF', color: '#7a6a8a', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem' }}>Huỷ</button>
                <button onClick={handleSave} disabled={saving} style={{
                  flex: 2, padding: '12px', background: saving ? '#E7DDCB' : 'linear-gradient(135deg,#D6A84F,#F2C66D)',
                  color: saving ? '#6B7280' : '#fff', border: 'none', borderRadius: 10, cursor: saving ? 'default' : 'pointer',
                  fontWeight: 700, fontSize: '0.9rem', boxShadow: saving ? 'none' : '0 4px 14px rgba(201,147,58,0.35)'
                }}>
                  {saving ? '⏳ Đang lưu...' : editItem ? '💾 Cập nhật' : '✨ Tạo mã'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm ── */}
      {deleteId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,10,46,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001, padding: 20 }}>
          <div style={{ background: '#FFFFFF', borderRadius: 18, padding: '32px', maxWidth: 380, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(26,10,46,0.25)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 14 }}>🗑️</div>
            <h3 style={{ fontFamily: "'Playfair Display',serif", color: '#0B1026', fontSize: '1.2rem', marginBottom: 10 }}>Xoá mã giảm giá?</h3>
            <p style={{ color: '#6B7280', fontSize: '0.88rem', marginBottom: 24, lineHeight: 1.6 }}>Hành động này không thể hoàn tác. Mã sẽ bị xoá vĩnh viễn.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setDeleteId(null)} style={{ flex: 1, padding: '11px', background: '#F2ECDF', color: '#7a6a8a', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 600 }}>Huỷ</button>
              <button onClick={handleDelete} style={{ flex: 1, padding: '11px', background: 'linear-gradient(135deg,#dc2626,#ef4444)', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 700 }}>Xoá</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const lbl = { display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' };
const inp = { width: '100%', padding: '10px 14px', border: '1.5px solid #E7DDCB', borderRadius: 9, fontSize: '0.9rem', background: '#F7F3EA', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', color: '#0B1026' };
