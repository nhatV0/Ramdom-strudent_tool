# Gọi tên học sinh kiểu game

Trang gọi tên ngẫu nhiên cho lớp học, có 12 màn chơi: 🕯️ Nến ma, 🚀 Vũ trụ, 🎯 Thợ săn, 🧸 Gắp thú, 🎈 Bóng bay, 🦆 Đua vịt, 🎲 Xúc xắc, 🎣 Câu cá, 🎡 Vòng quay, ⛏️ Đào vàng, 🏁 Đua bi, 🎁 Quà Noel.
Chạy hoàn toàn trên trình duyệt, không cần mạng, không cần máy chủ.

## Dùng ngay
Tải file **`goi-ten-hoc-sinh.html`** về máy lớp học, bấm đúp để mở bằng Chrome hoặc Edge.

1. Bấm ⚙️ → dán danh sách (mỗi dòng một tên) hoặc **Nhập file Excel** (.xlsx, .xls, .csv). Trang tự tìm cột "Họ và tên", hoặc ghép cột "Họ" + "Tên".
2. Chọn chủ đề bằng 12 nút to ở cột bên phải (bấm được trên màn hình cảm ứng), hoặc phím `1`…`9`, `0`, `-`, `=`. Bấm **🔀 Đổi trò mỗi lượt** để mỗi lần gọi trang tự chuyển sang một trò khác.
3. Bấm **GỌI TÊN** hoặc phím cách. Bấm nút ⛶ hoặc phím `F` để toàn màn hình khi chiếu.

| Tính năng | Cách dùng |
|---|---|
| Không gọi lại | Bật sẵn. Gọi hết lớp thì tự sang vòng mới, hoặc bấm **↺ Vòng mới**. |
| Chỉ định bí mật | Bấm `Shift + B` hoặc bấm 3 lần vào chữ "Gọi tên" ở góc trái. Gõ tên, Enter để xếp vào lượt tới. `Esc` để đóng. Màn chơi vẫn chạy bình thường rồi dừng đúng em đã chọn. |
| Thời gian mỗi lượt | Thanh trượt 4 đến 20 giây trong Cài đặt, mặc định 10 giây. |
| Âm thanh | Nút 🔊 ở góc phải. |
| Thay hình nhân vật | Xem [docs/HINH-NHAN-VAT.md](docs/HINH-NHAN-VAT.md) (có sẵn câu lệnh vẽ Nano Banana). |

File Excel mẫu: [docs/danh-sach-mau.xlsx](docs/danh-sach-mau.xlsx). Trên trang cũng có nút **📥 Mẫu Excel** và **📥 Mẫu CSV** ở màn bắt đầu và trong Cài đặt.

Danh sách, các em đã gọi và ảnh tải lên được lưu trong trình duyệt của máy đó.

## Sửa code
Code nằm trong `src/` (HTML, CSS, JS thuần). Chuyển động dùng thư viện GSAP, đã nhúng sẵn trong `src/vendor/` nên vẫn chạy không cần mạng. Đặc tả các màn chơi: [docs/DAC-TA.md](docs/DAC-TA.md).

```bash
npm install          # cài xlsx (tạo file Excel mẫu khi kiểm thử) và playwright
npx playwright install chromium
npm run build        # gộp src/ thành goi-ten-hoc-sinh.html
npm test             # build rồi chạy kiểm thử tự động
```

Khi sửa, mở thẳng `src/index.html` trong trình duyệt là xem được ngay, không cần build.
Thêm `?fast` vào cuối địa chỉ để màn chơi chạy nhanh khi thử.
