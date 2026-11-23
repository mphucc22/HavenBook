# Thiết kế và nghiệp vụ HavenBook

## Kiến trúc

React chạy trong trình duyệt, gửi yêu cầu JSON đến các endpoint `/api`. Express kiểm tra phiên và quyền, xác thực dữ liệu đầu vào, áp dụng quy tắc nghiệp vụ, sau đó lưu snapshot vào `db.json`. Khi chạy bản build, Express phục vụ cả giao diện và API ở cùng địa chỉ.

File JSON là phương án dễ chạy cho bài tập. Các phép cập nhật dữ liệu thực hiện đồng bộ trong một tiến trình để tránh hai yêu cầu cùng lấy tồn kho cũ; không có hỗ trợ nhiều tiến trình hoặc nhiều máy chủ cùng ghi một file. Muốn nâng cấp quy mô cần CSDL có giao dịch và cơ chế khóa phù hợp.

## Các nhóm dữ liệu

- `users`: danh tính, passwordHash hoặc googleSub, vai trò, hồ sơ, trạng thái, điểm.
- `books`: thuộc tính sách, giá hiện hành, tồn khả dụng, danh mục, ảnh, trạng thái hiển thị.
- `categories`: tên và mô tả thể loại.
- `carts`: userId và danh sách bookId/quantity; giá giỏ được đọc từ sách hiện hành.
- `coupons`: loại ưu đãi, giá trị, đơn tối thiểu, hạn và số lượt sử dụng.
- `orders`: dòng hàng chụp tại lúc mua, người nhận, địa chỉ, tổng tiền, trạng thái giao/thu tiền, lịch sử và khóa chống gửi lặp.

Không giữ tài khoản, đơn hoặc địa chỉ người dùng cũ của repo trong gói phát hành. Dữ liệu sản phẩm gốc được giữ trong `server/seed.json`; tài khoản demo tạo lúc chạy.

## Công thức tổng tiền

`subtotal = tổng(giá máy chủ × số lượng)`

`shipping = subtotal >= 299000 ? 0 : 30000`

`total = subtotal + shipping - discount - shippingDiscount`

Mã phần trăm làm tròn đến đồng; mã số tiền không giảm quá tiền sách; mã giao hàng chỉ giảm phần phí giao hàng đang có. Mỗi đơn một mã. Ưu đãi sinh viên tự khai của bản cũ được bỏ để tránh xác nhận không có căn cứ và hai công thức giá khác nhau; thay bằng mã ưu đãi do admin quản lý.

## Quyền

- Người chưa đăng nhập: xem sách, tìm kiếm, xem chính sách, đăng ký/đăng nhập.
- Khách hàng: hồ sơ/giỏ/đơn của mình, tạo đơn, hủy khi còn điều kiện, thực hiện mô phỏng thanh toán của mình.
- Quản trị: danh mục, sách, mã, tài khoản và tất cả đơn; kiểm tra chuyển trạng thái tại API.

Đổi vai trò/khóa tài khoản chấm dứt các phiên của tài khoản đó. Đổi mật khẩu kết thúc các phiên cũ và cấp lại phiên cho phiên đang thực hiện. Khởi động lại server làm hết mọi phiên nhưng không xóa dữ liệu.

## Endpoint chính

| Phương thức và đường dẫn | Chức năng |
| --- | --- |
| GET /api/catalog | Sách đang bán, danh mục, ưu đãi còn hiệu lực |
| POST /api/auth/register | Đăng ký |
| POST /api/auth/login | Đăng nhập mật khẩu |
| GET /api/auth/google-challenge | Tạo nonce Google |
| POST /api/auth/google | Xác minh credential Google |
| POST /api/auth/logout | Đăng xuất |
| GET /api/auth/me | Hồ sơ người đang đăng nhập |
| PATCH /api/profile | Sửa hồ sơ |
| POST /api/profile/password | Đổi/tạo mật khẩu |
| GET, POST /api/cart | Xem/thêm giỏ |
| PATCH, DELETE /api/cart/:id | Sửa/xóa sách trong giỏ |
| POST /api/checkout/quote | Tính tiền ở server |
| GET, POST /api/orders | Xem/tạo đơn của mình |
| GET /api/orders/:id | Xem một đơn |
| POST /api/orders/:id/cancel | Hủy đơn |
| POST /api/orders/:id/payment-demo | Kết quả thanh toán cục bộ |
| GET /api/admin/data | Dữ liệu quản trị đã loại trường mật khẩu |
| POST, PUT, DELETE /api/admin/books[/id] | Quản lý sách |
| POST, PUT, DELETE /api/admin/categories[/id] | Quản lý danh mục |
| POST, PUT, DELETE /api/admin/coupons[/id] | Quản lý ưu đãi |
| PATCH /api/admin/users/:id | Vai trò và trạng thái tài khoản |
| PATCH /api/admin/orders/:id | Chuyển trạng thái đơn |

Các yêu cầu ghi dùng header `X-HavenBook-Client: web`. Tạo đơn cần thêm `Idempotency-Key` khác nhau cho mỗi ý định mua hàng. Dùng lại khóa khi thử gửi lại cùng yêu cầu.

## Điểm còn có thể phát triển

CSDL quan hệ, quên mật khẩu/xác minh email, thời hạn giữ tồn, kết nối thanh toán sandbox thực, đổi trả, quản lý phí theo địa chỉ, lưu phiên bền vững và giám sát vận hành. Các mục này chưa được tuyên bố là đã có trong bản bàn giao.
