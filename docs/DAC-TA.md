# Đặc tả: Trang gọi tên học sinh kiểu game

## Mục tiêu
Giáo viên chiếu trang lên máy chiếu, bấm một nút (hoặc phím cách) là trang chạy một màn chơi ngắn rồi công bố tên một học sinh. Trang chạy hoàn toàn trên trình duyệt, mở được bằng một file HTML duy nhất, không cần mạng.

## Phần chung cho mọi chủ đề
| Tính năng | Cách hoạt động |
|---|---|
| Danh sách lớp | Dán tên (mỗi dòng một em) hoặc nhập file Excel `.xlsx`, `.xls`, `.csv`. Trang tự tìm cột "Họ và tên" hoặc ghép cột "Họ" + "Tên". Lưu lại trong trình duyệt. |
| Không gọi lại | Bật mặc định. Em đã gọi bị loại khỏi lượt sau. Gọi hết thì tự sang vòng mới. Có nút "Vòng mới" để làm lại. |
| Chỉ định bí mật | Bấm `Shift + B` (hoặc bấm 3 lần vào tiêu đề) để mở bảng nhỏ, chọn trước các em sẽ được gọi. Lượt tiếp theo trang vẫn chạy màn chơi bình thường nhưng dừng ở em đã chọn. Bảng tự đóng khi bấm `Esc` hoặc `Shift + B`. |
| Thời gian màn chơi | Thanh trượt 3 đến 15 giây. |
| Âm thanh | Tiếng tạo bằng trình duyệt, có nút tắt. |
| Màn công bố | Tên chữ rất to, pháo giấy, phím cách để gọi tiếp. |
| Hình nhân vật | Mọi nhân vật đang là hình tạm. Vào Cài đặt → Hình nhân vật để tải ảnh vẽ bằng Nano Banana lên, hoặc đặt file vào `src/assets/` rồi chạy `npm run build`. Xem `docs/HINH-NHAN-VAT.md`. |

## Sáu chủ đề
| Chủ đề | Màn chơi | Kết thúc | Nhân vật cần vẽ |
|---|---|---|---|
| Nến ma | Mỗi em một ngọn nến. Bóng ma bay qua thổi tắt từng ngọn, nhanh dần rồi chậm lại. | Ngọn nến cuối cùng còn sáng. | `ghost`, `candle`, `bg_candle` |
| Vũ trụ | Mỗi em một hành tinh. Phi thuyền nhảy qua các hành tinh, chậm dần. | Phi thuyền đáp xuống một hành tinh. | `rocket`, `planet`, `bg_space` |
| Thợ săn | Mỗi em núp sau một bụi cây. Ống ngắm lướt qua, bụi cây rung. | Tiếng súng, bụi cây bung ra, lộ tên. | `hunter`, `bush`, `bg_hunter` |
| Gắp thú | Mỗi em là một con thú bông trong máy gắp. Móc gắp đi qua lại. | Móc thả xuống, gắp một con, thả vào cửa ra. | `claw`, `toy`, `bg_claw` |
| Bóng bay | Mỗi em một quả bóng. Phi tiêu bắn nổ từng quả. | Quả bóng cuối cùng bay lên giữa màn hình. | `balloon`, `dart`, `bg_balloon` |
| Đua vịt | Tối đa 10 con vịt đua trên các làn nước, vượt nhau liên tục. | Con vịt về đích đầu tiên. | `duck`, `bg_duck` |

Lớp đông thì mỗi màn chỉ hiện một nhóm ngẫu nhiên (nến và bóng 24, hành tinh và bụi cây 20, thú bông 18, vịt 10), luôn có em sẽ được gọi, để chữ đủ to trên máy chiếu.

## Kiểm thử tự động
`npm test` chạy Playwright: nhập file Excel, gọi hết lớp không trùng, chỉ định bí mật đúng em, chạy đủ 6 chủ đề không lỗi.
