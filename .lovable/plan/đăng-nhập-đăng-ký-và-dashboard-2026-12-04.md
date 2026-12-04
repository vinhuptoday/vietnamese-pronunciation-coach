# Đăng nhập, đăng ký và dashboard

## Giao diện
- Tạo trang `/auth` theo phong cách Mầm Thanh: khu vực giới thiệu bên trái, biểu mẫu bên phải; chuyển mượt giữa đăng nhập và đăng ký, có hiện/ẩn mật khẩu, thông báo lỗi rõ ràng.
- Thêm đăng nhập Google và Sign in with Lovable cùng email/mật khẩu.
- Tạo `/reset-password` công khai để người dùng đặt mật khẩu mới từ liên kết email.
- Tạo `/dashboard` sau đăng nhập: tổng quan tiến bộ, chuỗi ngày luyện, mục tiêu tuần, bài luyện hôm nay, kết quả các nhóm âm và hoạt động gần đây. Dữ liệu luyện tập ban đầu là nội dung minh họa, không lưu hồ sơ cá nhân.
- Cập nhật nút Đăng nhập và các nút kiểm tra trên trang chủ để dẫn đúng trang; dashboard có đăng xuất và liên kết về trang chủ.

## Xác thực
- Bật email/mật khẩu, Google và Lovable trong Lovable Cloud.
- Dùng bảo vệ tuyến do tích hợp quản lý cho `/dashboard`; không tạo bảng hồ sơ theo lựa chọn của bạn.
- Đăng ký có xác nhận email; sau khi gửi biểu mẫu hiển thị hướng dẫn kiểm tra hộp thư.
- Quên mật khẩu gửi email và có trang đặt lại riêng; đăng xuất xóa dữ liệu tạm và chuyển về `/auth`.
- Cập nhật trạng thái đăng nhập ngay khi phiên thay đổi.

## Kiểm tra
- Thêm kiểm tra định tuyến cho `/auth`, `/reset-password` và `/dashboard`.
- Kiểm tra biểu mẫu, điều hướng và bố cục bằng trình duyệt; thử luồng tài khoản thật nếu môi trường cho phép.
- Đảm bảo bản GitHub Pages vẫn có đường dẫn tài nguyên đúng.
