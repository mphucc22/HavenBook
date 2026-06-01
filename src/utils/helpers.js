export const formatCurrency = (n) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

export const formatDate = (d) =>
  new Date(d).toLocaleDateString('vi-VN', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' });

export const ORDER_STATUS = {
  pending:   { label: 'Chờ xác nhận', color: '#f59e0b' },
  confirmed: { label: 'Đã xác nhận',  color: '#3b82f6' },
  shipping:  { label: 'Đang giao',    color: '#06b6d4' },
  delivered: { label: 'Đã giao',      color: '#10b981' },
  cancelled: { label: 'Đã huỷ',       color: '#ef4444' }
};

export const PAYMENT_LABELS = {
  cod:     'Thanh toán khi nhận hàng (COD)',
  banking: 'Chuyển khoản ngân hàng',
  momo:    'Ví MoMo'
};

export const generateId = () => Date.now().toString();
