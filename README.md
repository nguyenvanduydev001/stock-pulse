# Stock Pulse (Finnhub Stock Vibe)

Một ứng dụng web đẹp mắt và đa nền tảng dùng để vẽ biểu đồ chứng khoán và phân tích thị trường. Ứng dụng cung cấp các hình ảnh trực quan về dữ liệu cổ phiếu lịch sử và thời gian thực, các cổ phiếu đang lên (trending) và tin tức thị trường. Được xây dựng với Next.js, React và Tailwind CSS, sử dụng API dữ liệu thị trường từ Finnhub.

## Demo

![Stock Pulse Demo](public/demo.png)

**[👉 Trải nghiệm Demo Trực Tuyến tại đây](https://stock-pulse-navy.vercel.app/)**

## Các tính năng chính

- **Cập nhật Cổ phiếu Thời gian thực:** Nhận thông tin và giá cước mới nhất cho các cổ phiếu yêu thích của bạn.
- **Biểu đồ Tương tác:** Trực quan hóa dữ liệu lịch sử với tính phản hồi cao và tương tác tốt nhờ thư viện Recharts.
- **Cổ phiếu Nổi bật & Tin tức Thị trường:** Cập nhật thông tin nhanh chóng qua các thông báo tin tức tài chính và cổ phiếu đang thịnh hành nhất.
- **Thiết kế Giao diện Hiện đại (UI/UX):** Giao diện thân thiện và tinh tế, tích hợp công nghệ thiết kế ưu tiên thiết bị di động bằng Tailwind CSS.
- **Lưu trữ API Key Cục bộ:** Cấu hình và lưu trữ an toàn Finnhub API key của bạn trực tiếp trong local storage của trình duyệt.

## Hướng dẫn cài đặt và chạy thử

Đầu tiên, cài đặt các thư viện cần thiết:

```bash
npm install
# hoặc
yarn install
# hoặc
pnpm install
# hoặc
bun install
```

Tiếp theo, khởi chạy development server (máy chủ phát triển):

```bash
npm run dev
# hoặc
yarn dev
# hoặc
pnpm dev
# hoặc
bun dev
```

Mở trình duyệt ở địa chỉ [http://localhost:3000](http://localhost:3000) để xem thành quả.

## Hướng dẫn lấy Finnhub API Key

Để lấy dữ liệu chứng khoán và tin tức thực tế, bạn sẽ cần một API key miễn phí từ nền tảng Finnhub:

1. Truy cập vào [trang web của Finnhub](https://finnhub.io/).
2. Nhấn vào **"Get Free API Key"** ở góc trên cùng bên phải và đăng ký một tài khoản.
3. Sau khi tạo xong và đăng nhập thành công, bạn sẽ được đưa tới bảng điều khiển (Dashboard).
4. Tìm và copy **API Key** của bạn ở giao diện chính của Dashboard.
5. Mở ứng dụng **Stock Pulse** trong trình duyệt của bạn (http://localhost:3000).
6. Nhấp vào biểu tượng Bánh răng (Cấu hình API) trên thanh điều hướng góc trên cùng.
7. Dán API key vừa copy và lưu lại.

## Các công nghệ được sử dụng

- [Next.js](https://nextjs.org/)
- [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Recharts](https://recharts.org/)
- [Lucide React](https://lucide.dev/icons/)
- [Finnhub API](https://finnhub.io/)
