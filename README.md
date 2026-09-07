# MULTIMART FRONTEND (REACT 18 + VITE + TAILWIND CSS)

Chào mừng bạn đến với dự án giao diện người dùng **MultiMart** được xây dựng bằng **React 18** và **Vite**!
Dự án được thiết kế chuyên biệt để vừa phục vụ trải nghiệm thực tế sàn TMĐT chịu tải cao, vừa đóng vai trò là **tài liệu học tập React từ cơ bản đến nâng cao**.

---

## 1. Hướng Dẫn Khởi Chạy Nhanh

### Bước 1: Khởi động Backend Spring Boot
Mở một cửa sổ Terminal (PowerShell) thứ nhất:
```powershell
cd E:\CodingProd\MultiMart\MultiMart
$env:JAVA_HOME = "C:\Users\hyunnah\.jdks\ms-17.0.20.1"
.\mvnw.cmd spring-boot:run
```
*(Backend sẽ lắng nghe tại `http://localhost:8080`)*

### Bước 2: Khởi động Frontend React
Mở một cửa sổ Terminal thứ hai:
```powershell
cd E:\CodingProd\MultiMart\multimart-fe
npm run dev
```
*(Vite Dev Server sẽ khởi chạy tại `http://localhost:5173`)*

Mở trình duyệt truy cập: **`http://localhost:5173`**

---

## 2. Bản Đồ Thư Mục & Các Bài Học React

```
multimart-fe/
├── vite.config.js               # Cấu hình Proxy chuyển tiếp /api sang Backend 8080 (Tránh lỗi CORS)
├── tailwind.config.js           # Cấu hình bảng màu giao diện TMĐT (Red/Orange)
└── src/
    ├── main.jsx                 # [BÀI HỌC 1]: React Concurrent Root & Provider Pattern
    ├── App.jsx                  # [BÀI HỌC 2]: Root Component, State Management & Polling Interval
    ├── index.css                # [BÀI HỌC 3]: Tailwind Directives & CSS Keyframe Animations
    ├── context/
    │   └── AuthContext.jsx      # [BÀI HỌC 4]: React Context API chia sẻ User State toàn cục
    ├── hooks/
    │   └── useCountdown.js      # [BÀI HỌC 5]: Custom Hook tái sử dụng logic đếm ngược giây
    ├── services/
    │   └── api.js               # [BÀI HỌC 6]: Axios Client với Request/Response Interceptor
    └── components/
        ├── Navbar.jsx           # [BÀI HỌC 7]: Props destructuring & Conditional Rendering
        ├── FlashSaleBanner.jsx  # [BÀI HỌC 8]: Sử dụng Custom Hook đếm ngược thời gian thực
        ├── FlashSaleCard.jsx    # [BÀI HỌC 9]: Hiển thị dữ liệu, thanh tiến độ kho & xử lý sự kiện
        ├── ProductCard.jsx      # [BÀI HỌC 10]: Thẻ sản phẩm tái sử dụng
        ├── OrderProgressModal.jsx # [BÀI HỌC 11]: Trực quan hóa tiến trình 3 bước & Polling RabbitMQ
        ├── MyOrdersModal.jsx    # [BÀI HỌC 12]: Render danh sách động bằng .map() & đếm 15 phút
        ├── AuthModal.jsx        # [BÀI HỌC 13]: Controlled Form Components (useState + e.preventDefault)
        └── AdminModal.jsx       # [BÀI HỌC 14]: Tương tác gọi API Quản trị & Cache Warm-Up
```

---

## 3. Các Khái Niệm Cốt Lõi Được Áp Dụng Trong Code

1. **JSX (JavaScript XML)**:
   Cú pháp kết hợp giữa HTML và JavaScript. Bạn có thể mở dấu ngoặc nhọn `{}` bất cứ lúc nào trong JSX để nhúng biểu thức JavaScript, biến hoặc hàm.

2. **`useState` (Quản lý Trạng thái Cục bộ)**:
   Ví dụ trong [AuthModal.jsx](file:///E:/CodingProd/MultiMart/multimart-fe/src/components/AuthModal.jsx):
   ```jsx
   const [loginForm, setLoginForm] = useState({ email: '', password: '' });
   ```
   Khi giá trị `loginForm` thay đổi qua `setLoginForm`, React tự động vẽ lại (re-render) Component với dữ liệu mới.

3. **`useEffect` (Quản lý Tác vụ Phụ - Side Effects)**:
   Ví dụ trong [useCountdown.js](file:///E:/CodingProd/MultiMart/multimart-fe/src/hooks/useCountdown.js):
   ```jsx
   useEffect(() => {
     const timerId = setInterval(() => { ... }, 1000);
     return () => clearInterval(timerId); // Cleanup function tránh rò rỉ bộ nhớ
   }, [timeLeft]);
   ```

4. **React Context API (`useContext`)**:
   Ví dụ trong [AuthContext.jsx](file:///E:/CodingProd/MultiMart/multimart-fe/src/context/AuthContext.jsx):
   Cung cấp `currentUser`, `isLoggedIn`, `login`, `logout` cho mọi Component mà không cần truyền qua từng tầng Props (chống Prop Drilling).

5. **Custom Hook (`useCountdown`)**:
   Tự đóng gói logic đếm ngược thời gian thành một Hook riêng để dùng chung cho cả Flash Sale Banner và Đơn hàng 15 phút.

6. **Vite Proxy (Kết nối Backend)**:
   Trong [vite.config.js](file:///E:/CodingProd/MultiMart/multimart-fe/vite.config.js):
   Mọi request `/api/...` từ trình duyệt được Vite tự động chuyển tiếp tới `http://localhost:8080`. Nhờ đó bạn không bao giờ gặp lỗi CORS khi phát triển cục bộ.
