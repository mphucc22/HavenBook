# Cấu hình Google và giới hạn thanh toán

## Google Identity Services

Code giao diện và API xác minh token đã có, nhưng cần OAuth Client ID của người chạy. Đăng nhập thật chưa được kiểm thử trong bản bàn giao vì chưa có Client ID được cấu hình.

1. Tạo/chọn dự án tại Google Cloud Console, cấu hình màn hình đồng ý OAuth theo giao diện của Google.
2. Tạo OAuth Client thuộc loại Web application.
3. Thêm Authorized JavaScript origins phù hợp với địa chỉ thực sự dùng:
   - `http://localhost:3000` khi chạy `npm run dev`.
   - `http://localhost:3001` khi chạy `npm start` sau build.
   - Chỉ thêm `http://127.0.0.1:3001` nếu thực sự truy cập bằng 127.0.0.1.
4. Nếu Google app ở chế độ thử nghiệm, thêm người dùng thử theo cấu hình của dự án Google.
5. Sao chép `.env.example` thành `.env`, đặt `GOOGLE_CLIENT_ID=<client-id>.apps.googleusercontent.com`.
6. Khởi động lại server và tải lại trang đăng nhập.

Dự án dùng nút Google với JavaScript callback. Server tạo nonce, kiểm tra nonce và xác minh ID token bằng `google-auth-library` với audience là Client ID. Danh tính Google được gắn với `sub`, không dùng email làm mã định danh Google. Nếu email trùng một tài khoản mật khẩu đã có, hệ thống yêu cầu dùng mật khẩu; chưa có chức năng liên kết hai kiểu tài khoản.

Không đặt Client Secret trong React. Bản tích hợp này không cần Client Secret trong trình duyệt. Google Client ID là cấu hình công khai; credential người dùng vẫn được xác minh phía server.

Tài liệu chính thức:
- https://developers.google.com/identity/gsi/web/guides/display-button
- https://developers.google.com/identity/gsi/web/guides/verify-google-id-token

Các ca phải thực hiện sau khi có cấu hình: tài khoản Google mới, tài khoản đã tồn tại, hủy popup, hết hạn nonce, token sai audience, token hết hạn, trùng email tài khoản mật khẩu, tài khoản bị khóa. Không đánh dấu các ca này Passed chỉ vì nút hiển thị được.

## Thanh toán cục bộ phục vụ kiểm thử

Bốn lựa chọn ở checkout:

| Phương thức | Cách xử lý |
| --- | --- |
| COD | Tạo đơn chờ xác nhận; ghi nhận đã thu tiền khi admin đánh dấu đã giao |
| MoMo | Tạo đơn chờ thanh toán và mở màn hình mô phỏng |
| ZaloPay | Tạo đơn chờ thanh toán và mở màn hình mô phỏng |
| Thẻ tín dụng | Tạo đơn chờ thanh toán và mở màn hình mô phỏng; không thu thập số thẻ |

Màn hình mô phỏng cho phép thành công, thất bại hoặc hủy. Thành công chuyển đơn sang chờ xác nhận; hai kết quả còn lại cho phép thử lại. Mọi thông tin đều có nhãn thử nghiệm.

Đây không phải kết nối PSP thật hay sandbox chính thức của MoMo/ZaloPay/ngân hàng. Muốn tích hợp thật cần tài khoản đơn vị chấp nhận thanh toán, thông tin cấu hình, API của nhà cung cấp, xác minh chữ ký webhook, chống xử lý lặp và đối soát. Không dùng nút mô phỏng để xác nhận các giao dịch tiền thật.
