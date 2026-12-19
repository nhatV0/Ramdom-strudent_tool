# Thay hình nhân vật bằng ảnh vẽ từ Nano Banana (Gemini)

Mọi nhân vật trong trang hiện là hình tạm. Có hai cách thay:

1. **Không cần code:** mở trang → ⚙️ Cài đặt → **Hình nhân vật** → bấm **Tải** cạnh từng hình. Ảnh lưu trong trình duyệt của máy đó.
2. **Nhúng luôn vào file:** đặt ảnh vào `src/assets/` với tên đúng khóa (ví dụ `ghost.png`, `bg_space.jpg`), rồi chạy `npm run build`. File `goi-ten-hoc-sinh.html` mới sẽ có sẵn ảnh, mang sang máy nào cũng dùng được.

## Yêu cầu chung cho ảnh
- Nhân vật: PNG **nền trong suốt**, hình vuông, khoảng 512 × 512, nhân vật nằm giữa, không có chữ.
- Nền: JPG hoặc PNG ngang 16:9, khoảng 1920 × 1080, ít chi tiết ở giữa để tên học sinh dễ đọc.
- Cùng một phong cách cho cả bộ. Câu gợi ý chung để thêm vào mọi lệnh vẽ:
  > cute cartoon style for primary school kids, bold clean outlines, flat bright colors, soft shading, isolated on transparent background, no text

Gemini đôi khi trả nền trắng thay vì trong suốt. Khi đó dùng công cụ xóa nền (ví dụ remove.bg hoặc tính năng xóa nền của Canva) trước khi tải lên.

## Danh sách hình và câu lệnh gợi ý

| Khóa | Chủ đề | Gợi ý lệnh vẽ (tiếng Anh cho kết quả ổn định hơn) |
|---|---|---|
| `ghost` | Nến ma | A friendly little white ghost floating, puffing its cheeks to blow, big round eyes |
| `candle` | Nến ma | A single cream wax candle with a small holder, lit with a warm orange flame. Ngọn lửa nên ở phần trên ảnh. |
| `bg_candle` | Nến ma | A spooky but cute dark purple haunted room at night, soft moonlight, empty center, 16:9 |
| `rocket` | Vũ trụ | A cartoon rocket spaceship flying, **nose pointing to the right**, side view, flame at the back |
| `planet` | Vũ trụ | A round cartoon planet with a ring, single color. Trang tự đổi màu cho từng em. |
| `bg_space` | Vũ trụ | Deep space background with stars and nebula, dark navy and purple, empty center, 16:9 |
| `hunter` | Thợ săn | A kind cartoon explorer kid holding a toy net or camera, full body, side view facing right |
| `bush` | Thợ săn | A round leafy green bush with a few small berries, front view |
| `bg_hunter` | Thợ săn | A sunny forest clearing with grass, blue sky on top, empty middle area, 16:9 |
| `claw` | Gắp thú | A metal claw-machine grabber with three open prongs, front view, hanging from the top |
| `toy` | Gắp thú | A cute round plush teddy bear, front view, single color. Trang tự đổi màu. |
| `bg_claw` | Gắp thú | Colorful arcade background with neon lights, pink and purple, 16:9 |
| `balloon` | Bóng bay | A shiny round party balloon with a curly string, single color. Trang tự đổi màu. |
| `dart` | Bóng bay | A small dart, **pointing to the right**, side view |
| `bg_balloon` | Bóng bay | Bright blue sky with soft white clouds, empty center, 16:9 |
| `duck` | Đua vịt | A yellow rubber duck swimming, side view **facing right**, small water splash |
| `bg_duck` | Đua vịt | Top-down view of a calm blue river with gentle waves, 16:9 |

Phi thuyền, phi tiêu và con vịt cần quay mặt sang phải vì trang tự xoay chúng theo hướng bay.
