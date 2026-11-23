# Đối chiếu chức năng với đề OSS

| Nhóm yêu cầu | Thực hiện trong HavenBook | Giới hạn |
| --- | --- | --- |
| Đăng ký email/mật khẩu | Có form, API, email duy nhất, băm mật khẩu | Không xác minh email qua hộp thư |
| Đăng ký/đăng nhập Google | Có tích hợp Google Identity Services và xác minh token | Cần Client ID; chưa chạy E2E với tài khoản Google thật |
| Chỉnh sửa account | Sửa tên, điện thoại, địa chỉ; đổi mật khẩu | Email cố định; chưa có quên mật khẩu qua email |
| Đăng nhập thường | Email và mật khẩu, phiên cookie | Dùng email làm định danh đăng nhập; đề ghi “id” cần thống nhất |
| Giỏ hàng | Thêm, sửa số lượng, xóa; kiểm tra tồn | Chỉ dành cho người đã đăng nhập |
| Đặt hàng | Lưu đơn, kiểm tra dữ liệu, tồn và tổng tiền; thông báo thành công | Đơn online chờ thanh toán giữ tồn cho đến khi hủy |
| Hủy đơn | Khách hủy khi chờ thanh toán/xác nhận, admin hủy trước giao | Không tự hủy sau một khoảng thời gian |
| Thanh toán tiền mặt | COD | Trạng thái thu tiền do admin ghi nhận khi giao |
| Ví MoMo/ZaloPay | Mô phỏng đủ success/failure/cancel/retry | Không gọi PSP thật |
| Thẻ tín dụng | Mô phỏng | Không gửi hoặc lưu số thẻ thật |
| Đăng xuất | Xóa phiên phía server và cookie, mất quyền truy cập trang riêng | Không bắt buộc tự đăng xuất ngay khi đặt hàng; người dùng chủ động đăng xuất |
| Y1–Y2 Test Plan | Tài liệu kiến trúc/quy tắc và phạm vi kiểm thử kèm theo | Nhóm phải lập Test Plan đúng template, vai trò thật và lịch thật |
| Y3 Test Case | Có mã kiểm thử API/UI và bộ kịch bản Markdown | Chuyển vào template của lớp, bổ sung dữ liệu/tiền điều kiện cụ thể |
| Y4 Thực thi | Có kết quả chạy cục bộ và mã test chạy lại | Google thật và PSP thật chưa chạy |
| Y5 Log bug/Jira | Có log thay đổi, minh chứng sửa lỗi | Nhóm phải tạo Jira, mời thành viên và quản lý lỗi theo yêu cầu lớp |

Không coi phần chưa triển khai là Passed. Khi giảng viên yêu cầu chức năng ngoài phạm vi hiện có, ghi nhận thiếu chức năng và bổ sung kế hoạch. Loại hàng vẫn là sách; chưa chuyển sang đồ điện tử.
