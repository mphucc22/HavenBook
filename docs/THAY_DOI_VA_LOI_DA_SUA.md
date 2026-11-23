# Các thay đổi và lỗi đã xử lý

| Mục | Vấn đề ở bản gốc hoặc khi xây dựng | Cách xử lý | Minh chứng |
| --- | --- | --- | --- |
| HB01 | Tổng tiền giỏ và checkout dùng hai công thức, không mang ưu đãi/phí sang đơn | Cùng endpoint báo giá, server tính lại lúc tạo đơn | API12, API14; UI05–06 |
| HB02 | API dữ liệu chung chưa kiểm tra phiên và quyền | API nghiệp vụ riêng, cookie phiên, kiểm tra quyền sở hữu và admin | API02, API07, API16, API24, API28–29 |
| HB03 | So khớp mật khẩu trực tiếp từ dữ liệu | Băm scrypt, không trả hash về giao diện | API04, API06, API08 |
| HB04 | Bỏ qua lỗi ghi giỏ, giao diện có thể hiển thị như đã lưu | Chỉ cập nhật state sau khi API thành công, hiện lỗi khi API thất bại | Kiểm tra code; thử mất mạng thủ công vẫn cần nhóm thực hiện |
| HB05 | Chưa có khách hàng tự sửa hồ sơ, đổi mật khẩu, hủy đơn | Thêm màn hình/API và điều kiện hủy | API08, API17; UI04, UI07 |
| HB06 | Trừ tồn/hoàn tồn phụ thuộc nhiều thao tác tách rời | Một lần cập nhật snapshot cho tạo/hủy đơn, kiểm tra stock phía server | API17, API20 |
| HB07 | Chưa có các kết quả thanh toán có thể kiểm thử | Bộ mô phỏng thành công/thất bại/hủy/thử lại có nhãn rõ | API18–19, API27; UI08 |
| HB08 | Khi xây mới, nhãn mật khẩu bị lẫn với lời gợi ý | Gắn label, id và aria-describedby riêng | UI03–04 |
| HB09 | Khi xây mới, thiếu import biểu tượng trên dashboard | Bổ sung import | UI10–14, không còn browser exception |
| HB10 | Vite proxy đổi Host làm kiểm tra Origin từ chối đăng nhập | Đặt changeOrigin=false, giữ Host của giao diện | Smoke test: login 200 và me 200 |

Các dòng trên là nhật ký kỹ thuật của bản phát triển, không phải Jira được tạo thay nhóm. Hồ sơ nộp lớp cần thông tin thành viên, ngày thực thi, mức ưu tiên và vòng đời bug theo template giảng viên.
