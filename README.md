# HavenBook 2.0

Website bán sách phục vụ bài tập Công nghệ phần mềm, Phân tích thiết kế hướng đối tượng và Kiểm thử phần mềm. Bản này phát triển từ `mphucc22/HavenBook`, commit `b32edcc`, giữ danh mục 60 sách và 12 thể loại của dự án gốc.

Giao diện mới dùng xanh rêu, kem và cam đất, có bố cục cho máy tính và điện thoại. Mã nguồn React đã được định dạng để dễ đọc và chỉnh sửa.

## Chạy nhanh trên Windows

1. Cài **Node.js 22 trở lên** từ https://nodejs.org/ nếu máy chưa có.
2. Giải nén ZIP vào một thư mục riêng, ví dụ `D:\HavenBook-Complete`.
3. Nhấp đúp `CHAY_WEBSITE_WINDOWS.bat`. Lần đầu cần Internet để cài thư viện.
4. Khi cửa sổ hiện `HavenBook: http://localhost:3001`, mở địa chỉ này bằng Cốc Cốc hoặc Chrome.
5. Giữ cửa sổ lệnh mở trong lúc dùng web. Nhấn `Ctrl+C` để dừng.

Không mở `index.html` bằng cách nhấp đúp, và không dùng Live Server để chạy dự án này: website cần API Node đang hoạt động.

## Chạy bằng terminal trong VS Code

```bash
npm ci
npm run build
npm start
```

Mở **http://localhost:3001**. `dist/` có sẵn bản giao diện đã build; vẫn có thể build lại bằng lệnh trên.

Khi sửa code:

```bash
npm run dev
```

Giao diện phát triển: **http://localhost:3000**. API: **http://localhost:3001/api**. Vite chuyển tiếp `/api` nên không phải sửa địa chỉ API trong từng trang.

## Tài khoản mẫu

Trước lần khởi động đầu tiên, sao chép `.env.example` thành `.env` và đặt mật khẩu riêng trong `HAVENBOOK_DEMO_ADMIN_PASSWORD` để tạo tài khoản `admin@havenbook.test`. Đặt `HAVENBOOK_DEMO_READER_PASSWORD` nếu cần tài khoản `reader@havenbook.test`. Khi để trống, tài khoản tương ứng sẽ không được tạo.

Các biến này chỉ dùng khi khởi tạo cơ sở dữ liệu. Nếu đang dùng `db.json` từ bản cũ, hãy đổi mật khẩu của các tài khoản mẫu trong trang tài khoản để vô hiệu hóa mật khẩu cũ.

## Chức năng đã thực hiện

### Khách hàng

- Xem trang chủ, danh mục và chi tiết sách; tìm theo tên hoặc tác giả, lọc giá, sắp xếp, phân trang.
- Đăng ký email, đăng nhập, đăng xuất; xử lý email trùng và mật khẩu không hợp lệ.
- Sửa họ tên, số điện thoại và địa chỉ; đổi mật khẩu có kiểm tra mật khẩu hiện tại.
- Có đường tích hợp Google Identity Services; cần cấu hình Google Client ID để sử dụng.
- Thêm, tăng/giảm số lượng, xóa sách khỏi giỏ; kiểm tra tồn kho trên máy chủ.
- Áp dụng mã ưu đãi theo phần trăm, số tiền hoặc miễn phí vận chuyển; kiểm tra hạn, lượt dùng và đơn tối thiểu.
- Đặt hàng, kiểm tra thông tin giao hàng, xem thông báo thành công.
- Thanh toán COD; mô phỏng MoMo, ZaloPay và thẻ tín dụng với kết quả thành công, thất bại, hủy và thử lại.
- Xem danh sách, chi tiết và lịch sử đơn; tải tóm tắt đơn dạng TXT; hủy đơn khi còn đủ điều kiện.
- Cộng điểm sau khi đơn đã giao. Chưa có đổi điểm thành quà/giảm giá.

### Quản trị

- Tổng quan số sách, tài khoản, đơn và doanh thu từ đơn đã giao; biểu đồ doanh thu 7 ngày.
- Thêm/sửa/ẩn sách; tạo/sửa/xóa danh mục có kiểm tra ràng buộc sách.
- Tạo/sửa/tắt mã ưu đãi.
- Khóa/mở tài khoản, đổi vai trò. Không được tự khóa hay tự hạ quyền tài khoản đang dùng.
- Xem đơn, cập nhật theo chuỗi trạng thái hợp lệ; hủy trước khi giao; xuất đơn hàng CSV.

## Thay đổi phần API so với bản cũ

Bản gốc dùng `json-server` để cung cấp các API đọc/ghi chung. Bản này thay lớp API đó bằng **Express**, nhưng **vẫn lưu dữ liệu bằng JSON**, chưa chuyển sang MySQL. Mục đích là xử lý những quy tắc mà json-server mặc định chưa có:

- Mật khẩu băm bằng scrypt; cookie phiên HttpOnly, SameSite; phiên hết hạn sau 8 giờ.
- Xác thực và kiểm tra quyền ở máy chủ, không chỉ chặn giao diện.
- Không trả mật khẩu hoặc mã băm về trình duyệt.
- Máy chủ tự tính giá, ưu đãi và phí vận chuyển. Giá từ trình duyệt không được tin dùng.
- Đặt hàng giữ tồn kho; hủy đơn hoàn tồn và lượt dùng mã đúng một lần.
- Yêu cầu tạo đơn có khóa chống gửi lặp.
- Chặn số lượng âm, số lẻ và vượt tồn; kiểm soát chuyển trạng thái đơn.
- Mỗi lần thay đổi dữ liệu được kiểm tra trên bản sao rồi ghi một snapshot qua file tạm. Chỉ chạy **một tiến trình máy chủ** trên mỗi file dữ liệu.

Đây là bản bài tập có xử lý nghiệp vụ, không phải hệ thống thương mại đã được kiểm định để vận hành lớn. Phiên đăng nhập lưu trong bộ nhớ; khởi động lại server sẽ yêu cầu đăng nhập lại. Đơn, tài khoản và giỏ hàng vẫn nằm trong `db.json`.

## Google và thanh toán

- **Google:** xem `docs/GOOGLE_VA_THANH_TOAN.md`. Khi chưa cấu hình, nút Google được vô hiệu hóa và có giải thích; không giả vờ đăng nhập thành công.
- **MoMo/ZaloPay/thẻ:** bản này dùng bộ mô phỏng cục bộ, **không phải sandbox chính thức của nhà cung cấp**. Không có giao dịch, chuyển tiền hay hoàn tiền thật. Không nhập thông tin thẻ thật.
- Tạo `.env` từ `.env.example` để cấu hình. Đặt `PAYMENT_DEMO=false` nếu muốn tắt các phương thức trực tuyến mô phỏng.
- Ảnh bìa giữ URL gốc. Khi ảnh không tải được, giao diện hiện bìa chữ minh họa để không vỡ bố cục. Ảnh minh họa không được coi là bìa xuất bản chính thức.

## Quy tắc nghiệp vụ của bản này

1. Phí giao hàng 30.000đ; miễn phí khi tiền sách **trước giảm giá** từ 299.000đ.
2. Mỗi đơn áp dụng một mã ưu đãi. Đơn hủy trả lại lượt dùng mã.
3. Giữ tồn kho ngay khi tạo đơn, kể cả đang chờ thanh toán; chưa có bộ tự động hết hạn đơn. Người dùng hoặc admin cần hủy đơn không tiếp tục.
4. Khách hàng tự hủy khi `awaiting_payment` hoặc `pending`; admin còn được hủy khi `confirmed`.
5. Chuỗi giao hàng: `pending → confirmed → shipping → delivered`. Không nhảy bước hoặc quay ngược.
6. Thanh toán thử nghiệm thất bại/hủy giữ đơn ở `awaiting_payment` để thử lại. Hủy giao dịch không tự hủy đơn.
7. Đơn đã thanh toán thử nghiệm và được hủy có trạng thái hoàn tiền **thử nghiệm**.
8. Điểm: `floor(tổng đơn / 10.000)` sau khi giao hàng. Chưa có chức năng đổi điểm.

## Kiểm thử

Kiểm thử API tự tạo CSDL tạm, không thay đổi dữ liệu đang dùng:

```bash
npm test
```

Kiểm thử giao diện bằng Chromium:

```bash
npx playwright install chromium
npm run build
npm run test:ui
```

Test UI tự chạy server và CSDL tạm, chủ động chặn kết nối ngoài để kiểm tra cả ảnh bìa dự phòng. Kết quả/screenshot nằm trong `test-results/`. Xem `docs/KET_QUA_KIEM_THU.md` để biết phần đã chạy và phần chưa xác minh.

## Cấu trúc chính

```text
HavenBook-Complete/
  src/                    Giao diện React
    App.jsx               Điều hướng, đầu trang, chân trang, bảo vệ trang
    core.jsx              API, trạng thái ứng dụng và thành phần dùng chung
    catalog.jsx           Trang chủ, tìm kiếm, danh mục, chi tiết sách
    shopping.jsx          Tài khoản, giỏ hàng, đặt hàng và thanh toán
    admin.jsx             Các màn hình quản trị
    styles.css            Màu sắc, bố cục và responsive
  server/
    index.cjs             API, xác thực, phân quyền và nghiệp vụ
    seed.json             Dữ liệu sản phẩm mẫu của bản gốc
  tests/                  Test API và test trình duyệt
  docs/                   Hướng dẫn và hồ sơ kiểm thử
  dist/                   Bản giao diện đã build
  db.json                 Tự tạo ở lần chạy đầu; dữ liệu làm việc
  .env.example            Mẫu cấu hình
```

## Lưu ý khi nộp bài

Đề OSS của bạn mô tả cửa hàng điện tử; HavenBook vẫn là cửa hàng sách. Cần giảng viên chấp nhận đổi mặt hàng và mức mô phỏng thanh toán. Mã nguồn không thay thế các sản phẩm Y1–Y5: nhóm vẫn cần Test Plan theo template lớp, phân công thật, Jira, Test Case, kết quả thực thi và log bug. Các tài liệu trong `docs/` là tài liệu dự án và bộ kịch bản tham khảo để nhóm tiếp tục hoàn thiện.
