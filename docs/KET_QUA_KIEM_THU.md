# Kết quả kiểm thử bản bàn giao

Bản nguồn phát triển từ HavenBook `b32edcc`. Kiểm tra thực hiện trên Linux, Node.js 24.19.0 và Chromium 153, với dữ liệu tạm tách biệt. Đây là kết quả của lần chạy trong môi trường xây dựng bản bàn giao, không phải kết quả trên máy Windows của nhóm.

| Hạng mục | Kết quả |
| --- | --- |
| Build giao diện bằng Vite | Đạt |
| 30 kịch bản tích hợp API | 30 đạt, 0 lỗi |
| Bộ chạy Node test | 31 test đạt: 30 kịch bản con và 1 test cha |
| 14 kịch bản trình duyệt | 14 đạt, không có ngoại lệ JavaScript trong trình duyệt |
| Đăng nhập và duy trì cookie qua Vite proxy | HTTP 200 cho cả hai yêu cầu |
| Bố cục máy tính | Đã xem ảnh trang chủ, giỏ hàng, đơn hàng, quản trị |
| Màn hình 390 × 844 | Các trang chính và quản trị không tràn ngang trong kiểm tra DOM |
| Google đăng nhập thật | Chưa thực thi, cần Client ID |
| Thanh toán MoMo/ZaloPay/thẻ thật | Chưa tích hợp; chỉ kiểm tra bộ mô phỏng cục bộ |
| Chạy file BAT trên Windows | Chưa thực thi trên Windows; có hướng dẫn lệnh tương đương |
| Kiểm thử tải hoặc đánh giá bảo mật toàn diện | Chưa thực hiện |

## Những gì được kiểm tra ở API

Danh mục; bảo vệ API; đăng ký; email trùng; mật khẩu; cập nhật hồ sơ; phân quyền; dữ liệu sách; giỏ hàng; lượng âm/lẻ/vượt kho; mã ưu đãi; giá do máy chủ tính; dữ liệu nhận hàng; chống tạo đơn lặp; quyền sở hữu đơn; hoàn kho/hoàn lượt mã đúng một lần; mô phỏng thanh toán thất bại/hủy/thử lại/thành công; hoàn tiền mô phỏng; hai người cùng mua cuốn cuối; chuyển trạng thái; cộng điểm đúng một lần; ràng buộc danh mục; bảo vệ tài khoản admin; ẩn sách; đăng xuất; yêu cầu khác nguồn; cấu hình Google thiếu; ZaloPay/thẻ mô phỏng; ngăn nâng quyền; tài khoản bị khóa và giới hạn đăng nhập sai.

## Những gì được kiểm tra qua trình duyệt

1. Trang chủ và ảnh bìa dự phòng khi ngắt nguồn ảnh ngoài.
2. Tìm kiếm và lọc danh mục.
3. Đăng ký khách hàng.
4. Lưu hồ sơ, đổi mật khẩu.
5. Thêm sách, tăng số lượng, áp mã.
6. Giữ tổng tiền giữa giỏ và checkout, đặt COD thành công.
7. Hộp thoại hủy đơn và cập nhật trạng thái.
8. Thẻ mô phỏng thất bại, sau đó thử lại thành công.
9. Các trang khách hàng tại chiều rộng 390px.
10. Menu điện thoại, đăng xuất và đăng nhập quản trị.
11. Tổng quan quản trị và trang tủ sách.
12. Tạo và sửa giá sách trong quản trị.
13. Quản trị xác nhận đơn.
14. Các trang quản trị tại chiều rộng 390px.

Ảnh và kết quả máy đọc được nằm trong `test-results/`. Test UI chặn kết nối ngoài có chủ đích, nên screenshot hiển thị bìa minh họa dự phòng. Các thao tác và giá trị trong ảnh là dữ liệu kiểm thử.

## Cách chạy lại

```bash
npm ci
npm run build
npm test
npx playwright install chromium
npm run test:ui
```

Giữ kết quả của lần chạy của nhóm làm minh chứng nộp bài. Không đổi trạng thái test chưa chạy thành Passed. Cấu hình Google thật và thanh toán nhà cung cấp cần đợt kiểm thử riêng.
