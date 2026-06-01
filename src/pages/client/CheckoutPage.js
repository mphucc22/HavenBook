import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ordersAPI, loyaltyAPI } from '../../utils/api';
import { formatCurrency, generateId } from '../../utils/helpers';

export default function CheckoutPage() {
  const { cart, total, itemCount, clearCart } = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1=info, 2=payment, 3=success
  const [orderId, setOrderId] = useState('');
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    note: '',
    paymentMethod: 'cod'
  });

  // Sync form with fresh user data after AuthContext re-fetches from server
  useEffect(() => {
    if (user) {
      setForm(f => ({
        ...f,
        name: user.name || f.name,
        phone: user.phone || f.phone,
        address: user.address || f.address,
      }));
    }
  }, [user?.name, user?.phone, user?.address]);
  const [isStudent, setIsStudent] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [studentIdError, setStudentIdError] = useState('');
  const [loyaltyPhone, setLoyaltyPhone] = useState(user?.phone || '');
  const [earnedPoints, setEarnedPoints] = useState(0);
  const [currentPoints, setCurrentPoints] = useState(0);

  const items = cart?.items || [];
  if (items.length === 0 && step !== 3) { navigate('/cart'); return null; }

  const discount = isStudent ? Math.round(total * 0.1) : 0;
  const finalTotal = total - discount;
  const pointsToEarn = Math.floor(finalTotal / 10000);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address) { toast.error('Vui lòng điền đầy đủ thông tin!'); return; }
    if (isStudent && !studentId.trim()) { setStudentIdError('Vui lòng nhập mã số học sinh / sinh viên'); setLoading(false); return; }
    setLoading(true);
    try {
      const order = {
        id: generateId(),
        userId: user.id,
        items: items,
        total: finalTotal,
        discount: discount,
        isStudent,
        studentId: isStudent ? studentId.trim() : null,
        loyaltyPhone: loyaltyPhone || null,
        status: 'pending',
        shippingAddress: form.address,
        receiverName: form.name,
        receiverPhone: form.phone,
        paymentMethod: form.paymentMethod,
        note: form.note
      };
      const r = await ordersAPI.create(order);
      await clearCart();
      setOrderId(r.data.id);
      setStep(3);
      toast.success('Đặt hàng thành công! 🎉');

      // Tích điểm — lỗi ở đây không ảnh hưởng đơn hàng
      if (loyaltyPhone) {
        try {
          const pts = Math.floor(finalTotal / 10000);
          const existing = await loyaltyAPI.getByPhone(loyaltyPhone);
          if (existing.data.length > 0) {
            const rec = existing.data[0];
            const newPoints = (rec.points || 0) + pts;
            await loyaltyAPI.update(rec.id, { ...rec, points: newPoints, history: [...(rec.history || []), { orderId: r.data.id, points: pts, date: new Date().toISOString() }] });
            setCurrentPoints(newPoints);
          } else {
            await loyaltyAPI.create({ phone: loyaltyPhone, points: pts, history: [{ orderId: r.data.id, points: pts, date: new Date().toISOString() }] });
            setCurrentPoints(pts);
          }
          setEarnedPoints(pts);
        } catch(loyaltyErr) { /* tích điểm thất bại, bỏ qua */ }
      }
    } catch(e) { toast.error('Có lỗi xảy ra, vui lòng thử lại!'); }
    finally { setLoading(false); }
  };

  const S = {
    inp: { width:'100%', padding:'10px 14px', border:'1.5px solid #E7DDCB', borderRadius:8, fontSize:'0.93rem', background:'#F7F3EA', fontFamily:'inherit', outline:'none', boxSizing:'border-box' },
    lab: { display:'block', marginBottom:5, fontWeight:500, fontSize:'0.86rem', color:'#334155' }
  };

  if (step === 3) {
    // Kiểm tra xem khách có chọn thanh toán qua QR không (Banking hoặc Momo)
    const isQR = form.paymentMethod === 'banking' || form.paymentMethod === 'momo';
    
    // Cấu hình thông tin linh hoạt tùy theo phương thức thanh toán
    const bankId = form.paymentMethod === 'banking' ? 'MB' : 'momo';
    const accNo = form.paymentMethod === 'banking' ? '0326624214' : 'PSP2611510300000131'; 
    const bankName = form.paymentMethod === 'banking' ? 'MB Bank' : 'Ví MoMo';
    const themeColor = form.paymentMethod === 'banking' ? '#D6A84F' : '#a50064'; // Vàng cho MB, Hồng cho MoMo
    
    // Tạo link QR Động từ VietQR API
    const qrUrl = `https://img.vietqr.io/image/${bankId}-${accNo}-compact2.png?amount=${finalTotal}&addInfo=Thanh toan don ${orderId}&accountName=PHAN%20THANH%20AN`;

    return (
      <div style={{ maxWidth:500, margin:'60px auto', padding:'0 24px', textAlign:'center' }}>
        <div style={{ background:'#FFFFFF', borderRadius:20, padding:'40px 32px', border:'1px solid #E7DDCB', boxShadow:'0 8px 40px rgba(26,10,46,0.1)' }}>
          <div style={{ fontSize:'4rem', marginBottom:12 }}>🎉</div>
          <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.8rem', color:'#0B1026', marginBottom:10 }}>Đặt hàng thành công!</h2>
          <p style={{ color:'#334155', marginBottom:8 }}>Mã đơn hàng: <strong style={{ color:'#D6A84F' }}>#{orderId}</strong></p>

          {/* Khu vực hiển thị mã QR tự động thay đổi */}
          {isQR && (
            <div style={{ background:'#fff', padding:20, borderRadius:12, border:`2px dashed ${themeColor}`, margin:'20px 0', display:'flex', flexDirection:'column', alignItems:'center' }}>
              <p style={{ fontWeight:700, color:'#0B1026', marginBottom:12, textTransform:'uppercase' }}>Quét mã để thanh toán</p>
              <img src={qrUrl} alt={`QR Thanh toán ${bankName}`} style={{ width:'100%', maxWidth:220, borderRadius:8, marginBottom:12 }} />
              <div style={{ fontSize:'0.88rem', color:'#334155', lineHeight:1.6, textAlign:'left', width:'100%', background:'#F7F3EA', padding:12, borderRadius:8 }}>
                <div>Nơi nhận: <strong style={{ color: themeColor }}>{bankName}</strong></div>
                <div>Chủ tài khoản: <strong>PHAN THÀNH AN</strong></div>
                <div>Số tiền: <strong style={{ color: themeColor, fontSize:'1.05rem' }}>{formatCurrency(finalTotal)}</strong></div>
                <div>Nội dung CK: <strong>Thanh toan don {orderId}</strong></div>
              </div>
            </div>
          )}

          {earnedPoints > 0 && (
            <div style={{ background:'linear-gradient(135deg,#0B1026,#151A33)', borderRadius:12, padding:'14px 20px', margin:'16px 0', display:'flex', alignItems:'center', gap:14 }}>
              <span style={{ fontSize:'2rem' }}>🎁</span>
              <div style={{ textAlign:'left' }}>
                <div style={{ color:'#F2C66D', fontWeight:700, fontSize:'0.95rem' }}>+{earnedPoints} điểm đã được tích lũy!</div>
                <div style={{ color:'rgba(250,246,240,0.75)', fontSize:'0.82rem' }}>SĐT {loyaltyPhone} · Tổng tích lũy: <strong style={{ color:'#F2C66D' }}>{currentPoints} điểm</strong></div>
              </div>
            </div>
          )}
          <p style={{ color:'#6B7280', fontSize:'0.9rem', marginBottom:28 }}>
            {isQR
              ? 'Vui lòng thanh toán để chúng tôi xử lý đơn hàng của bạn.'
              : 'Chúng tôi sẽ liên hệ xác nhận trong vòng 2 giờ.'}
          </p>
          <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
            <button onClick={() => navigate('/orders')} style={{ padding:'11px 24px', background:'#0B1026', color:'#F2C66D', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer' }}>📦 Xem đơn hàng</button>
            <button onClick={() => navigate('/')} style={{ padding:'11px 24px', background:'#D6A84F', color:'#fff', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer' }}>Về trang chủ</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth:960, margin:'0 auto', padding:'40px 24px' }}>
      <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:'2rem', color:'#0B1026', marginBottom:28 }}>💳 Thanh toán</h1>
      <form onSubmit={handleSubmit}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:24, alignItems:'start' }}>
          {/* Left form */}
          <div>
            {/* Loyalty points */}
            <div style={{ background:'linear-gradient(135deg,#0B1026,#151A33)', borderRadius:14, padding:'18px 20px', marginBottom:16, display:'flex', gap:14, alignItems:'center', flexWrap:'wrap' }}>
              <div style={{ flex:1, minWidth:200 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                  <span style={{ fontSize:'1.2rem' }}>🎁</span>
                  <span style={{ color:'#F2C66D', fontWeight:700, fontSize:'0.95rem' }}>Tích điểm thành viên</span>
                </div>
                <p style={{ color:'rgba(250,246,240,0.75)', fontSize:'0.82rem', margin:0 }}>Nhập SĐT để tích điểm. 10.000đ = 1 điểm. Dùng đổi quà & ưu đãi.</p>
              </div>
              <div style={{ display:'flex', gap:8, alignItems:'center', flex:1, minWidth:220 }}>
                <input
                  value={loyaltyPhone}
                  onChange={e => setLoyaltyPhone(e.target.value)}
                  placeholder="Nhập số điện thoại..."
                  style={{ flex:1, padding:'9px 13px', borderRadius:8, border:'1.5px solid rgba(232,185,106,0.4)', background:'rgba(255,255,255,0.1)', color:'#F7F3EA', fontSize:'0.9rem', outline:'none', fontFamily:'inherit' }}
                />
                <div style={{ background:'rgba(201,147,58,0.2)', borderRadius:8, padding:'8px 12px', whiteSpace:'nowrap', color:'#F2C66D', fontSize:'0.82rem', fontWeight:600 }}>
                  +{pointsToEarn} điểm
                </div>
              </div>
            </div>

            <div style={{ background:'#FFFFFF', borderRadius:14, border:'1px solid #E7DDCB', padding:'24px', marginBottom:16 }}>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.15rem', marginBottom:18, color:'#0B1026' }}>📍 Thông tin nhận hàng</h2>
              <div style={{ marginBottom:14 }}>
                <label style={S.lab}>Họ tên người nhận *</label>
                <input style={S.inp} value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="An" required />
              </div>
              <div style={{ marginBottom:14 }}>
                <label style={S.lab}>Số điện thoại *</label>
                <input style={S.inp} value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="0912345678" required />
              </div>
              <div style={{ marginBottom:14 }}>
                <label style={S.lab}>Địa chỉ giao hàng *</label>
                <textarea style={{ ...S.inp, height:80, resize:'vertical' }} value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="Số nhà, đường, phường, quận, thành phố..." required />
              </div>
              <div>
                <label style={S.lab}>Ghi chú</label>
                <textarea style={{ ...S.inp, height:64, resize:'vertical' }} value={form.note} onChange={e => setForm({...form, note: e.target.value})} placeholder="Ghi chú cho người giao hàng..." />
              </div>
            </div>

            <div style={{ background:'#FFFFFF', borderRadius:14, border:'1px solid #E7DDCB', padding:'24px' }}>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.15rem', marginBottom:18, color:'#0B1026' }}>💳 Phương thức thanh toán</h2>
              {[['cod','🚚 Thanh toán khi nhận hàng (COD)'], ['banking','🏦 Chuyển khoản ngân hàng'], ['momo','💜 Ví MoMo']].map(([val, label]) => (
                <div key={val}>
                  <label style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 16px', borderRadius:8, border:'1.5px solid', borderColor: form.paymentMethod===val ? '#D6A84F' : '#E7DDCB', background: form.paymentMethod===val ? '#f5e6c8' : 'transparent', cursor:'pointer', marginBottom: form.paymentMethod===val && val!=='cod' ? 0 : 10, transition:'all .15s', borderBottomLeftRadius: form.paymentMethod===val && val!=='cod' ? 0 : 8, borderBottomRightRadius: form.paymentMethod===val && val!=='cod' ? 0 : 8 }}>
                    <input type="radio" name="payment" value={val} checked={form.paymentMethod===val} onChange={e => setForm({...form, paymentMethod:e.target.value})} style={{ accentColor:'#D6A84F' }} />
                    <span style={{ fontSize:'0.92rem', fontWeight: form.paymentMethod===val ? 600 : 400 }}>{label}</span>
                  </label>

                  {/* QR MB Bank */}
                  {form.paymentMethod==='banking' && val==='banking' && (
                    <div style={{ border:'1.5px solid #D6A84F', borderTop:'none', borderBottomLeftRadius:8, borderBottomRightRadius:8, background:'#FFFFFF', padding:'16px', marginBottom:10, display:'flex', gap:16, alignItems:'center', flexWrap:'wrap' }}>
                      <img
                        src={`https://img.vietqr.io/image/MB-0326624214-compact2.png?amount=${finalTotal}&addInfo=Thanh%20toan%20HavenBook&accountName=PHAN%20THANH%20AN`}
                        alt="QR MB Bank"
                        style={{ width:150, height:150, borderRadius:8, border:'1px solid #E7DDCB' }}
                      />
                      <div style={{ fontSize:'0.86rem', color:'#0B1026', lineHeight:2 }}>
                        <div>🏦 <strong>MB Bank</strong></div>
                        <div>STK: <strong style={{ color:'#D6A84F' }}>0326624214</strong></div>
                        <div>Chủ TK: <strong>PHAN THÀNH AN</strong></div>
                        <div>Số tiền: <strong style={{ color:'#D6A84F' }}>{formatCurrency(finalTotal)}</strong></div>
                        <div style={{ fontSize:'0.78rem', color:'#6B7280' }}>Nội dung: Thanh toan HavenBook</div>
                      </div>
                    </div>
                  )}

                  {/* QR MoMo */}
                  {form.paymentMethod==='momo' && val==='momo' && (
                    <div style={{ border:'1.5px solid #a50064', borderTop:'none', borderBottomLeftRadius:8, borderBottomRightRadius:8, background:'#fff0f8', padding:'16px', marginBottom:10, display:'flex', gap:16, alignItems:'center', flexWrap:'wrap' }}>
                      <img
                        src={`https://img.vietqr.io/image/momo-PSP2611510300000131-compact2.png?amount=${finalTotal}&addInfo=Thanh%20toan%20HavenBook&accountName=PHAN%20THANH%20AN`}
                        alt="QR MoMo"
                        style={{ width:150, height:150, borderRadius:8, border:'1px solid #f9c8e6' }}
                      />
                      <div style={{ fontSize:'0.86rem', color:'#0B1026', lineHeight:2 }}>
                        <div>💜 <strong>Ví MoMo</strong></div>
                        <div>STK: <strong style={{ color:'#a50064' }}>PSP2611510300000131</strong></div>
                        <div>Chủ TK: <strong>PHAN THÀNH AN</strong></div>
                        <div>Số tiền: <strong style={{ color:'#a50064' }}>{formatCurrency(finalTotal)}</strong></div>
                        <div style={{ fontSize:'0.78rem', color:'#6B7280' }}>Nội dung: Thanh toan HavenBook</div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right summary */}
          <div style={{ background:'#FFFFFF', borderRadius:14, border:'1px solid #E7DDCB', padding:'20px', position:'sticky', top:80 }}>
            <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.1rem', marginBottom:16, paddingBottom:12, borderBottom:'1px solid #E7DDCB', color:'#0B1026' }}>Đơn hàng ({itemCount} sản phẩm)</h2>
            {items.map(item => (
              <div key={item.bookId} style={{ display:'flex', gap:10, marginBottom:12, alignItems:'center' }}>
                <img src={item.image} alt={item.title} style={{ width:44, height:58, objectFit:'cover', borderRadius:6, flexShrink:0 }}
                  onError={e => { e.target.onerror=null; e.target.src='https://picsum.photos/seed/book/60/80'; }} />
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:'0.83rem', fontWeight:500, color:'#0B1026', lineHeight:1.3, marginBottom:2 }}>{item.title}</p>
                  <p style={{ fontSize:'0.78rem', color:'#6B7280' }}>x{item.quantity}</p>
                </div>
                <span style={{ fontWeight:700, color:'#D6A84F', fontSize:'0.88rem', flexShrink:0 }}>{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
            <div style={{ borderTop:'1px solid #E7DDCB', paddingTop:12, marginTop:12 }}>
              {/* Student discount toggle */}
              <div style={{ marginBottom:12 }}>
                <label style={{ display:'flex', alignItems:'flex-start', gap:10, padding:'12px 14px', borderRadius: isStudent ? '10px 10px 0 0' : 10, border:'1.5px solid', borderColor: isStudent ? '#D6A84F' : '#E7DDCB', background: isStudent ? '#fef9ef' : '#F7F3EA', cursor:'pointer', transition:'all .2s', borderBottom: isStudent ? 'none' : undefined }}>
                  <input type="checkbox" checked={isStudent} onChange={e => { setIsStudent(e.target.checked); setStudentId(''); setStudentIdError(''); }} style={{ accentColor:'#D6A84F', marginTop:2, flexShrink:0 }} />
                  <div>
                    <div style={{ fontWeight:600, fontSize:'0.9rem', color:'#0B1026' }}>🎓 Tôi là học sinh / sinh viên</div>
                    <div style={{ fontSize:'0.78rem', color: isStudent ? '#D6A84F' : '#6B7280', marginTop:2 }}>
                      {isStudent ? 'Nhập mã số HS/SV để xác nhận giảm 10%' : 'Giảm 10% — cần nhập mã số học sinh / sinh viên'}
                    </div>
                  </div>
                </label>
                {isStudent && (
                  <div style={{ border:'1.5px solid #D6A84F', borderTop:'none', borderRadius:'0 0 10px 10px', background:'#FFFFFF', padding:'12px 14px' }}>
                    <label style={{ display:'block', fontSize:'0.8rem', fontWeight:600, color:'#334155', marginBottom:6 }}>
                      Mã số học sinh / sinh viên *
                    </label>
                    <input
                      value={studentId}
                      onChange={e => { setStudentId(e.target.value); setStudentIdError(''); }}
                      placeholder="VD: SV2024ABCD, HS-123456..."
                      style={{ width:'100%', padding:'9px 12px', border:`1.5px solid ${studentIdError ? '#fca5a5' : '#E7DDCB'}`, borderRadius:7, fontSize:'0.88rem', background:'#F7F3EA', fontFamily:'inherit', outline:'none', boxSizing:'border-box' }}
                    />
                    {studentIdError
                      ? <p style={{ color:'#ef4444', fontSize:'0.75rem', marginTop:5 }}>⚠️ {studentIdError}</p>
                      : <p style={{ color:'#6B7280', fontSize:'0.75rem', marginTop:5 }}>📋 Mã in trên thẻ học sinh / thẻ sinh viên của bạn</p>
                    }
                  </div>
                )}
              </div>

              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.88rem', color:'#7a6a8a', marginBottom:6 }}>
                <span>Tạm tính</span>
                <span>{formatCurrency(total)}</span>
              </div>
              {isStudent && (
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.88rem', color:'#16a34a', fontWeight:600, marginBottom:6 }}>
                  <span>🎓 Ưu đãi HS/SV (-10%)</span>
                  <span>- {formatCurrency(discount)}</span>
                </div>
              )}
              <div style={{ display:'flex', justifyContent:'space-between', fontWeight:800, fontSize:'1.1rem', color:'#0B1026', marginBottom:16, paddingTop:8, borderTop:'1px dashed #E7DDCB' }}>
                <span>Tổng cộng</span>
                <span style={{ color:'#D6A84F' }}>{formatCurrency(finalTotal)}</span>
              </div>
              <button type="submit" disabled={loading} style={{ width:'100%', padding:'13px', background:'#D6A84F', color:'#fff', border:'none', borderRadius:8, fontWeight:600, fontSize:'1rem', cursor:'pointer' }}>
                {loading ? 'Đang xử lý...' : '✅ Xác nhận đặt hàng'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}