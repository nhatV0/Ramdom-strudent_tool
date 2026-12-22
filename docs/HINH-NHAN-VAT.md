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
| `bg_duck` | Đua vịt, Câu cá | Top-down view of a calm blue river with gentle waves, 16:9 |
| `dice` | Xúc xắc | A blank white rounded cube die, front view, **no dots or numbers on the front face** (trang tự viết số 0 đến 9 lên mặt) |
| `bg_dice` | Xúc xắc | A green felt game table seen from above, soft spotlight in the center, empty middle, 16:9 |
| `fisher` | Câu cá | A cheerful cartoon kid fisher standing, full body, side view facing right, holding a fishing rod **raised up to the top-right corner** (đầu cần ở góc trên bên phải ảnh) |
| `fish` | Câu cá | A cute round cartoon fish, side view **facing right**, single color. Trang tự đổi màu. |
| `bait` | Câu cá | A small fishing hook with a pink worm, simple, vertical |
| `splash` | Câu cá | A cartoon water splash, white and light blue, wide shape |
| `miner` | Đào vàng | An old gold miner with white beard and yellow helmet, full body, one arm reaching down to the right |
| `hook` | Đào vàng | A metal grabbing hook with two prongs, front view, opening **downward** |
| `nugget` | Đào vàng | A shiny faceted gold nugget |
| `rock` | Đào vàng | A gray cracked rock |
| `tnt` | Đào vàng | A red TNT crate with a lit fuse |
| `bg_gold` | Đào vàng | Cross-section of a gold mine, sky and grass in the **top 21%**, brown soil layers below, 16:9 |
| `marble` | Đua bi | A glossy glass marble, front view, single color. Trang tự đổi màu và gắn mặt con vật. |
| `bg_race` | Đua bi | A cozy toy room wall, dark blue, very few details, 16:9 |
| `gift` | Quà Noel | A closed gift box with a ribbon bow, front view, single color. Trang tự đổi màu. |
| `gift_open` | Quà Noel | The same gift box, open, lid tilted |
| `sleigh` | Quà Noel | Santa in a sleigh pulled by one reindeer, side view **facing right**, ảnh ngang 2:1 |
| `bg_xmas` | Quà Noel | Snowy Christmas night, pine trees, big moon, snow ground from the middle down, 16:9 |
| `wheel` | Vòng quay | Biểu tượng nhỏ trên nút chủ đề |
| `bg_wheel` | Vòng quay | A game show stage with red curtains and purple light rays, 16:9 |

Phi thuyền, phi tiêu, con vịt và con cá cần quay mặt sang phải vì trang tự xoay chúng theo hướng bay.

Bốn chủ đề Vòng quay, Đào vàng, Đua bi, Quà Noel đang dùng hình vẽ SVG trong `src/sprites-new.js`; có ảnh cùng khóa thì trang tự dùng ảnh.
