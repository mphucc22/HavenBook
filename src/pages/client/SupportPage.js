import React from 'react';
import { Link, useParams } from 'react-router-dom';

const supportData = {
  'buying-guide': {
    title: 'Hướng dẫn mua hàng',
    subtitle: 'Các bước đặt sách tại HavenBook nhanh chóng và dễ hiểu.',
    sections: [
      ['Bước 1: Tìm sách', 'Sử dụng thanh tìm kiếm, danh mục hoặc trang tất cả sách để chọn cuốn sách bạn muốn mua.'],
      ['Bước 2: Thêm vào giỏ hàng', 'Bấm “+ Giỏ hàng”, kiểm tra số lượng và danh sách sách trong giỏ.'],
      ['Bước 3: Thanh toán', 'Điền thông tin nhận hàng, chọn ưu đãi nếu có và xác nhận đặt hàng.'],
      ['Bước 4: Theo dõi đơn hàng', 'Vào “Đơn hàng của tôi” để xem lịch sử mua hàng và trạng thái xử lý.'],
    ],
  },
  'return-policy': {
    title: 'Chính sách đổi trả',
    subtitle: 'Hỗ trợ đổi trả trong 7 ngày với sách lỗi hoặc hư hỏng khi nhận hàng.',
    sections: [
      ['Điều kiện đổi trả', 'Sách còn đầy đủ hóa đơn/đơn hàng, chưa bị sử dụng quá mức và lỗi phát sinh do vận chuyển hoặc in ấn.'],
      ['Thời gian hỗ trợ', 'Yêu cầu đổi trả cần được gửi trong vòng 7 ngày kể từ khi nhận hàng.'],
      ['Quy trình xử lý', 'Liên hệ HavenBook qua email hoặc số điện thoại, cung cấp mã đơn hàng và hình ảnh tình trạng sách.'],
    ],
  },
  'privacy-policy': {
    title: 'Chính sách bảo mật',
    subtitle: 'HavenBook cam kết bảo vệ thông tin cá nhân của khách hàng.',
    sections: [
      ['Thông tin thu thập', 'Họ tên, email, số điện thoại, địa chỉ giao hàng và lịch sử mua hàng để phục vụ đơn hàng.'],
      ['Mục đích sử dụng', 'Xử lý đơn hàng, chăm sóc khách hàng, gửi thông báo cần thiết và cải thiện trải nghiệm mua sách.'],
      ['Cam kết bảo mật', 'Không bán hoặc chia sẻ thông tin cá nhân cho bên thứ ba ngoài mục đích xử lý đơn hàng.'],
    ],
  },
  terms: {
    title: 'Điều khoản sử dụng',
    subtitle: 'Các quy định cơ bản khi sử dụng website HavenBook.',
    sections: [
      ['Tài khoản người dùng', 'Người dùng chịu trách nhiệm bảo mật tài khoản và thông tin đăng nhập của mình.'],
      ['Thông tin sản phẩm', 'HavenBook cố gắng hiển thị thông tin sách chính xác, tuy nhiên giá và tồn kho có thể thay đổi theo thời điểm.'],
      ['Hành vi không phù hợp', 'Không sử dụng website cho mục đích gian lận, phá hoại dữ liệu hoặc ảnh hưởng đến người dùng khác.'],
    ],
  },
  faq: {
    title: 'Câu hỏi thường gặp',
    subtitle: 'Giải đáp nhanh những thắc mắc phổ biến khi mua sách.',
    sections: [
      ['Tôi có cần đăng nhập để mua hàng không?', 'Có. Bạn cần đăng nhập để thêm sách vào giỏ, thanh toán và xem lịch sử đơn hàng.'],
      ['Bao lâu tôi nhận được sách?', 'Thời gian giao hàng dự kiến từ 2–5 ngày làm việc tùy khu vực.'],
      ['Tôi có thể hủy đơn không?', 'Bạn có thể liên hệ HavenBook để được hỗ trợ nếu đơn hàng chưa chuyển sang trạng thái đang giao.'],
      ['HavenBook có ưu đãi sinh viên không?', 'Có. Website đang có ưu đãi giảm 10% dành cho học sinh/sinh viên.'],
    ],
  },
};

export default function SupportPage() {
  const { slug } = useParams();
  const data = supportData[slug] || supportData['buying-guide'];

  return (
    <div style={{ background: '#F7F3EA', minHeight: '70vh', padding: '56px 24px' }}>
      <div style={{ maxWidth: 980, margin: '0 auto' }}>
        <Link to="/" style={{ color: '#D6A84F', textDecoration: 'none', fontWeight: 600, fontSize: '.9rem' }}>← Về trang chủ</Link>
        <div style={{ marginTop: 22, background: '#FFFFFF', border: '1px solid #E7DDCB', borderRadius: 22, padding: '38px', boxShadow: '0 14px 40px rgba(26,10,46,.08)' }}>
          <div style={{ width: 62, height: 62, borderRadius: 18, overflow: 'hidden', boxShadow: '0 8px 22px rgba(26,10,46,.18)', marginBottom: 18 }}>
            <img src="/havenbook-logo.png" alt="HavenBook" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: '2.2rem', color: '#0B1026', margin: '0 0 8px' }}>{data.title}</h1>
          <p style={{ color: '#7a6a8a', fontSize: '1rem', lineHeight: 1.7, marginBottom: 30 }}>{data.subtitle}</p>
          <div style={{ display: 'grid', gap: 16 }}>
            {data.sections.map(([title, desc], index) => (
              <div key={title} style={{ display: 'grid', gridTemplateColumns: '44px 1fr', gap: 16, padding: '18px', borderRadius: 16, background: 'linear-gradient(135deg, rgba(201,147,58,.08), rgba(255,255,255,.7))', border: '1px solid rgba(201,147,58,.18)' }}>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: '#0B1026', color: '#F2C66D', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{index + 1}</div>
                <div>
                  <h3 style={{ margin: '0 0 6px', color: '#0B1026', fontSize: '1rem' }}>{title}</h3>
                  <p style={{ margin: 0, color: '#6f607d', lineHeight: 1.65, fontSize: '.92rem' }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
