# Bộ kịch bản kiểm thử tham khảo

Các dòng dưới đây tương ứng nhóm kiểm tra trong `tests/api.test.cjs`. Khi nhập vào template của lớp, tách các biến thể thành test case riêng, bổ sung người thực hiện, ngày chạy, tiền điều kiện, dữ liệu và ảnh thực tế. Trạng thái Đạt là kết quả lần chạy tự động của bản bàn giao.

| ID | Thao tác / Dữ liệu chính | Kết quả mong đợi | Bản bàn giao |
| --- | --- | --- | --- |
| API01 | GET catalog khi chưa đăng nhập | 60 sách, 12 danh mục ban đầu | Đạt |
| API02 | Truy cập me/cart/admin khi chưa đăng nhập | HTTP 401 | Đạt |
| API03 | Đăng ký mật khẩu ngắn, thiếu đồng ý hoặc email sai | HTTP 400 | Đạt |
| API04 | Đăng ký hợp lệ | HTTP 201, user; lưu hash, không trả mật khẩu | Đạt |
| API05 | Đăng ký lại email có khoảng trắng/chữ hoa | HTTP 409 | Đạt |
| API06 | Đăng nhập sai mật khẩu | HTTP 401 | Đạt |
| API07 | Khách truy cập dữ liệu/thêm sách quản trị | HTTP 403 | Đạt |
| API08 | Sửa hồ sơ; thử số điện thoại sai; đổi mật khẩu | Lưu đúng, từ chối sai; phiên cũ hết hiệu lực | Đạt |
| API09 | Admin thêm sách hợp lệ, thử giá âm | Tạo sách; từ chối giá âm | Đạt |
| API10 | Thêm số lượng -1, 1.5, vượt kho; sách không có | HTTP 400/404 | Đạt |
| API11 | Thêm cùng sách nhiều lần | Gộp số lượng, không vượt tồn | Đạt |
| API12 | 2 cuốn × 100.000đ, HAVEN10 | Tiền sách 200.000đ, giảm 20.000đ, phí 30.000đ, tổng 210.000đ | Đạt |
| API13 | Mã không tồn tại hoặc đã hết hạn | HTTP 400 | Đạt |
| API14 | SĐT sai; sau đó đặt hợp lệ với total giả bằng 1 | Từ chối SĐT sai; tổng lấy từ server, trừ tồn và xóa giỏ | Đạt |
| API15 | Gửi lại cùng Idempotency-Key | Trả đơn cũ, không thêm đơn/trừ tồn lần nữa | Đạt |
| API16 | Tài khoản B đọc/hủy đơn của A | HTTP 403 | Đạt |
| API17 | Hủy đơn rồi hủy lần nữa | Hoàn tồn/lượt mã một lần, lần hai 409 | Đạt |
| API18 | MoMo mô phỏng lỗi → hủy lượt → thử lại thành công | Hai lần đầu giữ chờ thanh toán; thành công chuyển chờ xác nhận | Đạt |
| API19 | Hủy đơn đã thanh toán thử nghiệm | refunded_demo và hoàn kho | Đạt |
| API20 | Hai người đặt cùng cuốn cuối | Một đơn 201, một yêu cầu 409; không âm kho | Đạt |
| API21 | Nhảy pending → delivered, rồi chuyển đúng từng bước | Chặn nhảy bước; giao thành công và cộng điểm một lần | Đạt |
| API22 | Xóa danh mục có sách; admin tự khóa/hạ quyền | HTTP 409/400 | Đạt |
| API23 | Thêm sách đã bị ẩn | HTTP 404 | Đạt |
| API24 | Logout rồi dùng lại cookie cũ | HTTP 401 | Đạt |
| API25 | Mutation khác Origin hoặc thiếu header dự án | HTTP 403 | Đạt |
| API26 | Google khi thiếu Client ID | Cấu hình rỗng, endpoint trả 503 | Đạt |
| API27 | Đặt ZaloPay và thẻ, mô phỏng thành công | paid_demo | Đạt |
| API28 | Chèn role=admin lúc đăng ký/sửa hồ sơ | Vai trò vẫn user | Đạt |
| API29 | Admin khóa tài khoản đang có phiên | Phiên hết hiệu lực; không đăng nhập được | Đạt |
| API30 | Sai mật khẩu liên tục 10 lần rồi tiếp tục | HTTP 429 trong thời gian khóa tạm | Đạt |

## Những ca nhóm nên bổ sung vào đợt kiểm thử môn học

Các mục dưới đây **chưa được đánh dấu đã chạy** trong hồ sơ bàn giao:

- Biên tiền sách 298.999đ, 299.000đ, 299.001đ; mã miễn phí vận chuyển và mã giảm tiền lớn hơn tiền sách.
- Biên hạn mã ngay trước, đúng và sau thời điểm hết hạn; mã chạm giới hạn lượt dùng.
- Máy chủ ngừng hoạt động lúc lưu giỏ, lúc lưu hồ sơ hoặc ngay sau tạo đơn.
- Nhiều tab của một tài khoản cập nhật giỏ đồng thời; mất kết nối rồi gửi lại đơn với cùng khóa.
- Google thật: mới/cũ, hủy, token sai/hết hạn, nonce sai, email trùng tài khoản mật khẩu.
- Thanh toán thật/sandbox chính thức nếu giảng viên yêu cầu; xác minh webhook và đối soát cần được triển khai trước.
- Chrome/Cốc Cốc/Edge trên Windows và Safari trên iOS thực tế.
- Chỉ dùng bàn phím, phóng to 200%, công cụ đọc màn hình; các kích thước màn hình ngoài phạm vi đã kiểm tra.

Khi ghi bug, cần mô tả bước tái hiện, mong đợi, thực tế, mức độ, môi trường, phiên bản và minh chứng. Không suy ra “không có lỗi” chỉ từ các test đã đạt.
