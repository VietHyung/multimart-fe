# MultiMart Storefront (`multimart-fe`)

Giao diện mua sắm dành riêng cho khách hàng trên nền tảng thương mại điện tử **MultiMart**, xây dựng bằng **React 18**, **Vite 6**, **Tailwind CSS** và **Axios**.  
*(Phần quản trị Admin đã được tách hoàn toàn sang ứng dụng riêng `multimart-admin` tại cổng `5174` để đảm bảo bảo mật và trải nghiệm tách biệt).*

---

## 1. Tính Năng Chính Trên Storefront

- **Trang Chủ & Khám Phá Sản Phẩm**:
  - Lọc sản phẩm theo danh mục, tìm kiếm theo từ khóa, xem chi tiết sản phẩm kèm **đánh giá & nhận xét (`ProductDetailModal`)** từ người mua thực tế.
  - **Flash Sale Countdown**: Thanh đếm ngược thời gian thực, hiển thị thanh tiến độ tồn kho chớp nhoáng và đặt hàng trực tiếp hoặc theo dõi tiến trình xử lý (`OrderProgressModal`).
- **Luồng Mua Hàng Đa Trang Chuyên Biệt (`src/pages/`)**:
  - **`CartPage`**: Giỏ hàng riêng đồng bộ DB, tăng/giảm số lượng, xóa sản phẩm, chọn sản phẩm thanh toán.
  - **`CheckoutPage`**: Chọn hoặc thêm địa chỉ giao hàng từ Sổ địa chỉ, hỗ trợ **tách kiện giao hàng tới nhiều địa chỉ**, áp dụng **Voucher giảm giá**, chọn phương thức thanh toán (`COD`, `MOMO`, `VNPAY`).
  - **`PaymentPage`**: Hiển thị mã **VietQR động** đúng số tiền & nội dung chuyển khoản (`MM <orderCode>`), tự động polling trạng thái thanh toán (hỗ trợ đối soát qua SePay API hoặc nút kiểm tra giao dịch).
  - **`OrderSuccessPage`**: Màn hình xác nhận đặt hàng/thanh toán thành công hiển thị mã đơn hàng và điều hướng nhanh sang chi tiết đơn hoặc trang chủ.
- **Theo Dõi Đơn Hàng & Thanh Trạng Thái Kiểu Shopee**:
  - **`OrdersPage`**: Danh sách lịch sử đơn hàng & trạng thái thanh toán / giao nhận.
  - **`OrderDetailPage`**: Tích hợp **`OrderTimelineStepper`** 5 bước trực quan (`Đặt Hàng` → `Đã/Xác Nhận Thanh Toán` → `Đã Đóng Gói` → `Đang Giao Hàng` → `Hoàn Tất`), hiển thị chi tiết từng kiện vận chuyển (`Shipment`), hủy đơn hoặc hủy từng kiện khi còn ở trạng thái cho phép.
- **Trung Tâm Tài Khoản (`AccountPage`)**:
  - Xem & chỉnh sửa thông tin cá nhân, sổ địa chỉ giao hàng, đổi mật khẩu, xem điểm thưởng và tự xóa tài khoản (soft-delete).

---

## 2. Cấu Trúc Thư Mục

```text
multimart-fe/
├── vite.config.js                 # Proxy /api & /uploads sang Backend 8080
├── tailwind.config.js
└── src/
    ├── App.jsx                    # Điều hướng đa màn hình Storefront
    ├── context/
    │   └── AuthContext.jsx        # Quản lý đăng nhập, refresh token & thông tin user
    ├── hooks/
    │   └── useCountdown.js        # Custom Hook đếm ngược Flash Sale
    ├── services/
    │   └── api.js                 # Axios Client + Interceptor
    ├── components/
    │   ├── Navbar.jsx             # Thanh điều hướng Storefront & badge giỏ hàng
    │   ├── AuthModal.jsx          # Đăng nhập / Đăng ký khách hàng
    │   ├── ProductCard.jsx        # Thẻ sản phẩm
    │   ├── ProductDetailModal.jsx # Chi tiết sản phẩm & đánh giá (Reviews)
    │   ├── FlashSaleBanner.jsx
    │   ├── FlashSaleCard.jsx
    │   ├── OrderProgressModal.jsx # Theo dõi xử lý đơn Flash Sale realtime
    │   └── OrderTimelineStepper.jsx # Thanh trạng thái đơn hàng 5 bước kiểu Shopee
    └── pages/
        ├── CartPage.jsx           # Trang giỏ hàng riêng
        ├── CheckoutPage.jsx       # Trang checkout (địa chỉ, tách kiện, voucher, payment)
        ├── PaymentPage.jsx        # Trang quét VietQR & đối soát tự động
        ├── OrderSuccessPage.jsx   # Trang đặt hàng thành công
        ├── OrdersPage.jsx         # Lịch sử đơn hàng
        ├── OrderDetailPage.jsx    # Chi tiết đơn hàng & kiện giao hàng
        └── AccountPage.jsx        # Hồ sơ cá nhân, sổ địa chỉ, đổi mật khẩu, xóa tài khoản
```

---

## 3. Hướng Dẫn Khởi Chạy Nhanh

### Yêu cầu
- **Node.js 18+**
- **MultiMart Backend** đang chạy tại `http://localhost:8080`

### Cài đặt & Khởi chạy
```powershell
cd multimart-fe
npm install
npm run dev
```

Truy cập Storefront tại: **`http://localhost:5173`**

### Build Production
```powershell
npm run build
```

### Tài khoản Khách hàng mẫu
- **Email**: `buyer@multimart.com`
- **Mật khẩu**: `123456`
