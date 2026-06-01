# HavenBook - Website bán sách

HavenBook là website bán sách trực tuyến được xây dựng bằng ReactJS. Dự án sử dụng json-server để tạo fake REST API và lưu dữ liệu trong file `db.json`.

## Công nghệ sử dụng

* ReactJS
* React Router DOM
* Axios
* json-server
* CSS inline style

## Chức năng chính

### Client

* Đăng ký tài khoản
* Đăng nhập / đăng xuất
* Xem danh sách sách
* Xem chi tiết sách
* Lọc sách theo danh mục
* Tìm kiếm sách
* Thêm sách vào giỏ hàng
* Cập nhật số lượng trong giỏ hàng
* Thanh toán
* Xem lịch sử mua hàng
* Xem các trang hỗ trợ

### Admin

* Xem tổng quan hệ thống
* Quản lý sách: thêm, sửa, xoá, xem danh sách
* Quản lý danh mục: thêm, sửa, xoá, xem danh sách
* Quản lý tài khoản người dùng
* Quản lý đơn hàng
* Cập nhật trạng thái đơn hàng
* Quản lý mã giảm giá

## Cách chạy project

Cài đặt thư viện:

```bash
npm install
```

Chạy frontend và fake API:

```bash
npm run dev
```

Đường dẫn sử dụng:

```text
Giao diện website: http://localhost:3000
Fake API json-server: http://localhost:3001
```

Một số API mẫu:

```text
http://localhost:3001/books
http://localhost:3001/users
http://localhost:3001/categories
http://localhost:3001/orders
http://localhost:3001/coupons
```

## Dữ liệu

Dữ liệu của website được lưu trong file:

```text
db.json
```

File này chứa dữ liệu về sách, danh mục, người dùng, đơn hàng, giỏ hàng và mã giảm giá.

## Ghi chú

Đây là project phục vụ bài tập lớn môn học. Website sử dụng json-server để fake API, chưa kết nối với cơ sở dữ liệu thật.
