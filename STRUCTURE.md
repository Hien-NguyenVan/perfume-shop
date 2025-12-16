# Cấu Trúc Thư Mục Dự Án Perfume Shop

## Tổng Quan

Dự án sử dụng kiến trúc **MEVN Stack**:
- **M**ongoDB - Cơ sở dữ liệu NoSQL
- **E**xpress.js - Framework backend cho Node.js
- **V**ue.js 3 - Framework frontend
- **N**ode.js - Runtime JavaScript phía server

---

## Cây Thư Mục

```
tieuluan/
├── backend/                          # Server-side (API)
│   ├── config/                       # Cấu hình hệ thống
│   │   ├── db.js                     # Kết nối MongoDB
│   │   ├── passport.js               # Cấu hình OAuth (Google, Facebook)
│   │   ├── socket.js                 # Cấu hình Socket.io cho chat realtime
│   │   └── vnpay.js                  # Cấu hình cổng thanh toán VNPay
│   │
│   ├── controllers/                  # Xử lý logic nghiệp vụ
│   │   ├── authController.js         # Đăng ký, đăng nhập, quản lý tài khoản
│   │   ├── bannerController.js       # CRUD banner quảng cáo
│   │   ├── cartController.js         # Quản lý giỏ hàng
│   │   ├── categoryController.js     # CRUD danh mục sản phẩm
│   │   ├── chatController.js         # Xử lý tin nhắn chat
│   │   ├── orderController.js        # Quản lý đơn hàng
│   │   ├── paymentController.js      # Xử lý thanh toán VNPay
│   │   ├── productController.js      # CRUD sản phẩm
│   │   ├── reviewController.js       # Đánh giá sản phẩm
│   │   ├── statsController.js        # Thống kê doanh thu, báo cáo
│   │   ├── userController.js         # Quản lý người dùng (admin)
│   │   ├── voucherController.js      # CRUD mã giảm giá
│   │   └── wishlistController.js     # Danh sách yêu thích
│   │
│   ├── data/                         # Dữ liệu tĩnh
│   │   └── faqData.js                # Câu hỏi thường gặp cho chatbot
│   │
│   ├── middleware/                   # Middleware xử lý request
│   │   ├── auth.js                   # Xác thực JWT, phân quyền
│   │   └── upload.js                 # Upload file với Multer
│   │
│   ├── models/                       # Schema MongoDB (Mongoose)
│   │   ├── Banner.js                 # Model banner quảng cáo
│   │   ├── Cart.js                   # Model giỏ hàng
│   │   ├── Category.js               # Model danh mục
│   │   ├── Conversation.js           # Model cuộc hội thoại chat
│   │   ├── Order.js                  # Model đơn hàng
│   │   ├── Product.js                # Model sản phẩm
│   │   ├── Review.js                 # Model đánh giá
│   │   ├── User.js                   # Model người dùng
│   │   ├── Voucher.js                # Model mã giảm giá
│   │   └── Wishlist.js               # Model danh sách yêu thích
│   │
│   ├── routes/                       # Định tuyến API endpoints
│   │   ├── auth.js                   # /api/auth/* - Xác thực
│   │   ├── banner.js                 # /api/banners/* - Banner
│   │   ├── cart.js                   # /api/cart/* - Giỏ hàng
│   │   ├── category.js               # /api/categories/* - Danh mục
│   │   ├── chat.js                   # /api/chat/* - Chat
│   │   ├── order.js                  # /api/orders/* - Đơn hàng
│   │   ├── payment.js                # /api/payment/* - Thanh toán
│   │   ├── product.js                # /api/products/* - Sản phẩm
│   │   ├── review.js                 # /api/reviews/* - Đánh giá
│   │   ├── stats.js                  # /api/admin/stats/* - Thống kê
│   │   ├── user.js                   # /api/admin/users/* - Quản lý user
│   │   ├── voucher.js                # /api/vouchers/* - Voucher
│   │   └── wishlist.js               # /api/wishlist/* - Yêu thích
│   │
│   ├── utils/                        # Hàm tiện ích
│   │   ├── helpers.js                # Hàm hỗ trợ chung
│   │   └── validators.js             # Validate dữ liệu đầu vào
│   │
│   ├── uploads/                      # Thư mục lưu file upload
│   ├── seed/                         # Script seed dữ liệu mẫu
│   ├── .env                          # Biến môi trường (không commit)
│   ├── package.json                  # Dependencies backend
│   └── server.js                     # Entry point - khởi chạy server
│
├── frontend/                         # Client-side (Vue.js)
│   ├── public/                       # File tĩnh public
│   │
│   ├── src/                          # Source code chính
│   │   ├── assets/                   # Tài nguyên tĩnh
│   │   │   └── css/
│   │   │       ├── main.css          # CSS chung toàn ứng dụng
│   │   │       └── variables.css     # CSS variables (màu, spacing,...)
│   │   │
│   │   ├── components/               # Components tái sử dụng
│   │   │   ├── admin/
│   │   │   │   └── AdminSidebar.vue  # Sidebar menu trang admin
│   │   │   │
│   │   │   ├── chat/
│   │   │   │   └── ChatWidget.vue    # Widget chat hỗ trợ khách hàng
│   │   │   │
│   │   │   ├── common/               # Components dùng chung
│   │   │   │   ├── BannerSlider.vue  # Slider banner trang chủ
│   │   │   │   ├── Footer.vue        # Footer website
│   │   │   │   ├── Header.vue        # Header + Navigation
│   │   │   │   ├── Loading.vue       # Loading spinner
│   │   │   │   ├── Modal.vue         # Modal dialog
│   │   │   │   ├── Pagination.vue    # Phân trang
│   │   │   │   └── Toast.vue         # Thông báo toast
│   │   │   │
│   │   │   ├── product/
│   │   │   │   └── ProductCard.vue   # Card hiển thị sản phẩm
│   │   │   │
│   │   │   └── voucher/
│   │   │       └── VoucherCard.vue   # Card hiển thị voucher
│   │   │
│   │   ├── router/
│   │   │   └── index.js              # Cấu hình Vue Router
│   │   │
│   │   ├── services/                 # Gọi API
│   │   │   ├── api.js                # Axios instance + interceptors
│   │   │   └── socket.js             # Socket.io client
│   │   │
│   │   ├── stores/                   # Pinia state management
│   │   │   ├── auth.js               # State xác thực người dùng
│   │   │   ├── cart.js               # State giỏ hàng
│   │   │   └── toast.js              # State thông báo toast
│   │   │
│   │   ├── views/                    # Các trang (pages)
│   │   │   ├── admin/                # Trang quản trị
│   │   │   │   ├── BannerManagement.vue    # Quản lý banner
│   │   │   │   ├── CategoryManagement.vue  # Quản lý danh mục
│   │   │   │   ├── ChatManagement.vue      # Quản lý chat hỗ trợ
│   │   │   │   ├── Dashboard.vue           # Trang tổng quan admin
│   │   │   │   ├── OrderManagement.vue     # Quản lý đơn hàng
│   │   │   │   ├── ProductManagement.vue   # Quản lý sản phẩm
│   │   │   │   ├── Statistics.vue          # Thống kê doanh thu
│   │   │   │   ├── UserManagement.vue      # Quản lý người dùng
│   │   │   │   └── VoucherManagement.vue   # Quản lý voucher
│   │   │   │
│   │   │   ├── user/                 # Trang người dùng
│   │   │   │   ├── AuthCallback.vue  # Xử lý callback OAuth
│   │   │   │   ├── Cart.vue          # Trang giỏ hàng
│   │   │   │   ├── Category.vue      # Trang danh mục sản phẩm
│   │   │   │   ├── Checkout.vue      # Trang thanh toán
│   │   │   │   ├── Home.vue          # Trang chủ
│   │   │   │   ├── Login.vue         # Trang đăng nhập
│   │   │   │   ├── OrderDetail.vue   # Chi tiết đơn hàng
│   │   │   │   ├── OrderHistory.vue  # Lịch sử đơn hàng
│   │   │   │   ├── PaymentResult.vue # Kết quả thanh toán VNPay
│   │   │   │   ├── ProductDetail.vue # Chi tiết sản phẩm
│   │   │   │   ├── Profile.vue       # Trang cá nhân
│   │   │   │   ├── Register.vue      # Trang đăng ký
│   │   │   │   ├── Search.vue        # Trang tìm kiếm
│   │   │   │   └── Wishlist.vue      # Danh sách yêu thích
│   │   │   │
│   │   │   └── NotFound.vue          # Trang 404
│   │   │
│   │   ├── App.vue                   # Root component
│   │   └── main.js                   # Entry point Vue app
│   │
│   ├── index.html                    # HTML template
│   ├── vite.config.js                # Cấu hình Vite bundler
│   └── package.json                  # Dependencies frontend
│
├── CLAUDE.md                         # Tài liệu hướng dẫn dự án
└── STRUCTURE.md                      # File này - cấu trúc thư mục
```

---

## Chi Tiết Từng File

### Backend

#### Config (Cấu hình)

| File | Mô tả |
|------|-------|
| `db.js` | Kết nối đến MongoDB sử dụng Mongoose |
| `passport.js` | Cấu hình Passport.js cho OAuth Google/Facebook |
| `socket.js` | Khởi tạo Socket.io server cho chat realtime |
| `vnpay.js` | Cấu hình và helper functions cho VNPay payment |

#### Controllers (Xử lý logic)

| File | Mô tả |
|------|-------|
| `authController.js` | Đăng ký, đăng nhập, cập nhật profile, đổi mật khẩu |
| `bannerController.js` | Thêm/sửa/xóa banner, lấy banner active |
| `cartController.js` | Thêm/xóa/cập nhật sản phẩm trong giỏ hàng |
| `categoryController.js` | CRUD danh mục, lấy danh mục với số lượng sản phẩm |
| `chatController.js` | Tạo conversation, gửi tin nhắn, xử lý FAQ |
| `orderController.js` | Tạo đơn, cập nhật trạng thái, hủy đơn hàng |
| `paymentController.js` | Tạo URL thanh toán VNPay, xử lý callback |
| `productController.js` | CRUD sản phẩm, tìm kiếm, filter, sản phẩm liên quan |
| `reviewController.js` | Thêm/sửa/xóa đánh giá, tính rating trung bình |
| `statsController.js` | Thống kê doanh thu, đơn hàng, sản phẩm bán chạy |
| `userController.js` | Lấy danh sách user, khóa/mở tài khoản (admin) |
| `voucherController.js` | CRUD voucher, kiểm tra và áp dụng mã giảm giá |
| `wishlistController.js` | Thêm/xóa sản phẩm yêu thích |

#### Middleware

| File | Mô tả |
|------|-------|
| `auth.js` | Xác thực JWT token, kiểm tra role (user/staff/admin) |
| `upload.js` | Cấu hình Multer upload file, validate loại file |

#### Models (Schema MongoDB)

| File | Mô tả |
|------|-------|
| `Banner.js` | Schema banner: title, image, link, isActive, order |
| `Cart.js` | Schema giỏ hàng: user, items (product, quantity, price) |
| `Category.js` | Schema danh mục: name, slug, image, isActive |
| `Conversation.js` | Schema chat: user, messages, status, lastMessageAt |
| `Order.js` | Schema đơn hàng: items, address, payment, status |
| `Product.js` | Schema sản phẩm: name, price, images, category, stock |
| `Review.js` | Schema đánh giá: product, user, rating, comment |
| `User.js` | Schema user: email, password, role, OAuth IDs |
| `Voucher.js` | Schema voucher: code, type, value, điều kiện sử dụng |
| `Wishlist.js` | Schema yêu thích: user, danh sách products |

#### Routes (API Endpoints)

| File | Base Path | Mô tả |
|------|-----------|-------|
| `auth.js` | `/api/auth` | Đăng ký, đăng nhập, OAuth, profile |
| `banner.js` | `/api/banners` | Lấy/thêm/sửa/xóa banner |
| `cart.js` | `/api/cart` | Quản lý giỏ hàng |
| `category.js` | `/api/categories` | Quản lý danh mục |
| `chat.js` | `/api/chat` | API chat |
| `order.js` | `/api/orders` | Quản lý đơn hàng |
| `payment.js` | `/api/payment` | Thanh toán VNPay |
| `product.js` | `/api/products` | Quản lý sản phẩm |
| `review.js` | `/api/reviews` | Đánh giá sản phẩm |
| `stats.js` | `/api/admin/stats` | Thống kê (admin) |
| `user.js` | `/api/admin/users` | Quản lý user (admin) |
| `voucher.js` | `/api/vouchers` | Quản lý voucher |
| `wishlist.js` | `/api/wishlist` | Danh sách yêu thích |

#### Utils (Tiện ích)

| File | Mô tả |
|------|-------|
| `helpers.js` | Hàm tạo slug, format tiền, tính toán |
| `validators.js` | Validate email, password, phone với express-validator |

---

### Frontend

#### Assets (Tài nguyên)

| File | Mô tả |
|------|-------|
| `main.css` | CSS global: reset, utilities, form, button styles |
| `variables.css` | CSS custom properties: colors, spacing, typography |

#### Components

| File | Mô tả |
|------|-------|
| `AdminSidebar.vue` | Menu điều hướng sidebar cho trang admin |
| `ChatWidget.vue` | Widget chat floating ở góc màn hình |
| `BannerSlider.vue` | Carousel slider hiển thị banner quảng cáo |
| `Footer.vue` | Footer chứa thông tin liên hệ, links |
| `Header.vue` | Header với logo, search, cart, user menu |
| `Loading.vue` | Component loading overlay |
| `Modal.vue` | Modal dialog có thể tái sử dụng |
| `Pagination.vue` | Component phân trang |
| `Toast.vue` | Hiển thị thông báo toast |
| `ProductCard.vue` | Card sản phẩm với ảnh, tên, giá, nút thêm giỏ |
| `VoucherCard.vue` | Card voucher có nút copy mã |

#### Router

| File | Mô tả |
|------|-------|
| `index.js` | Định nghĩa routes, navigation guards, lazy loading |

#### Services

| File | Mô tả |
|------|-------|
| `api.js` | Axios instance với base URL, interceptors xử lý token/error |
| `socket.js` | Socket.io client, quản lý kết nối realtime |

#### Stores (Pinia)

| File | Mô tả |
|------|-------|
| `auth.js` | State đăng nhập: user, token, login/logout actions |
| `cart.js` | State giỏ hàng: items, tổng tiền, thêm/xóa/cập nhật |
| `toast.js` | State thông báo: hiển thị toast success/error/warning |

#### Views - Admin

| File | Mô tả |
|------|-------|
| `Dashboard.vue` | Trang tổng quan: thống kê nhanh, đơn hàng mới |
| `ProductManagement.vue` | CRUD sản phẩm với form modal |
| `CategoryManagement.vue` | CRUD danh mục |
| `OrderManagement.vue` | Xem và cập nhật trạng thái đơn hàng |
| `UserManagement.vue` | Xem, khóa/mở tài khoản người dùng |
| `VoucherManagement.vue` | CRUD mã giảm giá |
| `BannerManagement.vue` | CRUD banner quảng cáo |
| `Statistics.vue` | Biểu đồ thống kê doanh thu |
| `ChatManagement.vue` | Trả lời chat hỗ trợ khách hàng |

#### Views - User

| File | Mô tả |
|------|-------|
| `Home.vue` | Trang chủ: banner, sản phẩm nổi bật, danh mục |
| `ProductDetail.vue` | Chi tiết sản phẩm, đánh giá, sản phẩm liên quan |
| `Category.vue` | Danh sách sản phẩm theo danh mục với filter |
| `Search.vue` | Trang kết quả tìm kiếm |
| `Cart.vue` | Giỏ hàng, cập nhật số lượng, áp dụng voucher |
| `Checkout.vue` | Form thanh toán, chọn phương thức |
| `OrderHistory.vue` | Danh sách đơn hàng đã đặt |
| `OrderDetail.vue` | Chi tiết một đơn hàng |
| `PaymentResult.vue` | Hiển thị kết quả thanh toán VNPay |
| `Wishlist.vue` | Danh sách sản phẩm yêu thích |
| `Profile.vue` | Xem và cập nhật thông tin cá nhân |
| `Login.vue` | Form đăng nhập + OAuth buttons |
| `Register.vue` | Form đăng ký tài khoản |
| `AuthCallback.vue` | Xử lý redirect sau OAuth login |
| `NotFound.vue` | Trang 404 không tìm thấy |

#### Entry Points

| File | Mô tả |
|------|-------|
| `App.vue` | Root component, chứa router-view, toast, chat widget |
| `main.js` | Khởi tạo Vue app, plugins (Pinia, Router) |
| `vite.config.js` | Cấu hình Vite: alias, proxy, build options |

---

## Luồng Dữ Liệu

```
┌─────────────┐     HTTP/WS      ┌─────────────┐     Mongoose     ┌─────────────┐
│   Vue.js    │ ◄──────────────► │  Express.js │ ◄──────────────► │   MongoDB   │
│  Frontend   │                  │   Backend   │                  │  Database   │
└─────────────┘                  └─────────────┘                  └─────────────┘
      │                                │
      │ Pinia Store                    │ JWT Auth
      │ Vue Router                     │ Multer Upload
      │ Axios/Socket.io                │ Socket.io Server
      ▼                                ▼
┌─────────────┐                  ┌─────────────┐
│  Components │                  │ Controllers │
│    Views    │                  │   Models    │
└─────────────┘                  └─────────────┘
```

---

## Khởi Chạy Dự Án

### Backend
```bash
cd backend
npm install
npm run dev     # Development với nodemon
npm start       # Production
```

### Frontend
```bash
cd frontend
npm install
npm run dev     # Development server
npm run build   # Build production
```

### Biến Môi Trường (.env)

```env
# Backend
PORT=5000
MONGODB_URI=mongodb://localhost:27017/perfume_shop
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173

# OAuth
GOOGLE_CLIENT_ID=xxx
GOOGLE_CLIENT_SECRET=xxx
FACEBOOK_APP_ID=xxx
FACEBOOK_APP_SECRET=xxx

# VNPay
VNPAY_TMN_CODE=xxx
VNPAY_HASH_SECRET=xxx
VNPAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
VNPAY_RETURN_URL=http://localhost:5173/payment-result
```
