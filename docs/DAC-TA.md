# Đặc tả: Trang gọi tên học sinh kiểu game

## Mục tiêu
Giáo viên chiếu trang lên máy chiếu, bấm một nút (hoặc phím cách) là trang chạy một màn chơi ngắn rồi công bố tên một học sinh. Trang chạy hoàn toàn trên trình duyệt, mở được bằng một file HTML duy nhất, không cần mạng.

## Phần chung cho mọi chủ đề
| Tính năng | Cách hoạt động |
|---|---|
| Danh sách lớp | Dán tên (mỗi dòng một em) hoặc nhập file Excel `.xlsx`, `.xls`, `.csv`. Trang tự tìm cột "Họ và tên" hoặc ghép cột "Họ" + "Tên". Lưu lại trong trình duyệt. |
| Không gọi lại | Bật mặc định. Em đã gọi bị loại khỏi lượt sau. Gọi hết thì tự sang vòng mới. Có nút "Vòng mới" để làm lại. |
| Chỉ định bí mật | Bấm `Shift + B` (hoặc bấm 3 lần vào tiêu đề) để mở bảng nhỏ, chọn trước các em sẽ được gọi. Lượt tiếp theo trang vẫn chạy màn chơi bình thường nhưng dừng ở em đã chọn. Bảng tự đóng khi bấm `Esc` hoặc `Shift + B`. |
| Thời gian màn chơi | Thanh trượt 4 đến 20 giây, mặc định 10 giây. |
| Âm thanh | Tiếng tạo bằng trình duyệt, có nút tắt. |
| Màn công bố | Tên chữ rất to, pháo giấy, phím cách để gọi tiếp. |
| Hình nhân vật | Mọi nhân vật đang là hình tạm. Vào Cài đặt → Hình nhân vật để tải ảnh vẽ bằng Nano Banana lên, hoặc đặt file vào `src/assets/` rồi chạy `npm run build`. Xem `docs/HINH-NHAN-VAT.md`. |

## Mười hai chủ đề
| Chủ đề | Màn chơi | Kết thúc | Nhân vật cần vẽ |
|---|---|---|---|
| Nến ma | Nến xếp quanh một bàn tròn. Bóng ma lượn vào, hít hơi rồi thổi "phù phù" 2 đến 3 lượt; lửa ngả theo gió, chao đảo rồi tắt, bốc khói. | Ngọn nến cuối cùng bừng sáng, ma sợ hãi bay mất. | `ghost`, `candle`, `bg_candle` |
| Vũ trụ | Hành tinh trôi lơ lửng, sao lấp lánh. Phi thuyền bay vòng cung, nhả khói, chậm dần. | Phi thuyền đáp xuống, tung bụi sao. | `rocket`, `planet`, `bg_space` |
| Thợ săn | Thợ săn đi bộ vào. Bụi cây tự rung, có đôi mắt ló ra. Ống ngắm run tay lướt qua. | Khóa mục tiêu, "PẰNG!", lá bay tung tóe. | `hunter`, `bush`, `bg_hunter` |
| Gắp thú | Gấu bông rơi vào thùng, va chạm và lăn theo vật lý. Móc gắp đi qua lại, đung đưa. | Móc thả xuống gắp một con, các con khác lăn lấp chỗ, thả vào cửa ra. | `claw`, `toy`, `bg_claw` |
| Bóng bay | Bóng bay từ dưới lên, đung đưa. Phi tiêu bay vòng cung bắn nổ từng quả, "BÙM!", các quả bên cạnh bị dội. | Quả cuối cùng bay ra giữa màn hình. | `balloon`, `dart`, `bg_balloon` |
| Đua vịt | Tối đa 8 con vịt đua, nhấp nhô, té nước, lộ biểu cảm cố sức; thỉnh thoảng một con lặn xuống rồi trồi lên. | Con về đích đầu tiên nhảy lên ăn mừng. | `duck`, `bg_duck` |
| Xúc xắc | Gọi theo số thứ tự (STT) trong danh sách. Hai xúc xắc 10 mặt (0 đến 9): lăn hàng chục trước, rồi hàng đơn vị, số đổi nhanh rồi chậm dần. Ra số không có (00, lớn hơn sĩ số) hoặc bạn đã được gọi thì "BÙM!" và lăn lại. | Hai xúc xắc dừng ở STT của em được gọi, bảng hiện số và tên. | `dice`, `bg_dice` |
| Câu cá | Dùng lại nền sông của Đua vịt. Người câu đứng trên bờ quăng mồi, phao nhấp nháy, cần rung; tối đa 8 con cá bơi lượn, rỉa mồi, trồi nửa đầu lên mặt nước. | Ngẫu nhiên 1 trong 3 kết: cá khác lao vào giành mồi; mồi nhả con này đuổi con kia; hoặc câu dính một con nhưng nó vùng vẫy giật mồi chạy thoát, quăng lại mới trúng. Cá trúng bị kéo lên khỏi nước. | `fisher`, `fish`, `bait`, `splash`, `bg_duck` |
| Vòng quay | Vòng quay chia ô theo tên, đèn viền nhấp nháy, kim gõ lách tách. Bảng lớn bên cạnh hiện tên kim đang chỉ. | Ngẫu nhiên: dừng hẳn; suýt dừng ở ô trước rồi nhích sang; hoặc lố qua rồi trôi ngược lại. | `wheel`, `bg_wheel` |
| Đào vàng | Móc của thợ mỏ đung đưa rồi phóng xuống. Mỗi lượt gặp 1 đến 2 cú hụt: gắp nhầm đá, trúng thuốc nổ, hoặc vàng tuột giữa đường. | Kéo được cục vàng mang tên em được gọi. | `miner`, `hook`, `nugget`, `rock`, `tnt`, `bg_gold` |
| Đua bi | Tối đa 10 viên bi lăn qua 4 máng dốc có cánh quạt, tính bằng vật lý thật; bảng xếp hạng cập nhật liên tục. Trang chạy thử 8 cuộc đua, chọn cuộc đổi ngôi nhiều nhất, gắn tên em được gọi vào viên về nhất. | Đoạn cuối quay chậm, viên đầu tiên chạm vạch đích thắng. | `marble`, `bg_race` |
| Quà Noel | Xe tuần lộc bay qua thả quà. Các hộp mở theo đợt, ra toàn món ngớ ngẩn (tất, chuối, củ khoai). | Ba hộp cuối thay nhau rung, hộp còn lại bật nắp, tỏa sáng vàng. | `gift`, `gift_open`, `sleigh`, `bg_xmas` |

Mọi chủ đề đều có emoji biểu cảm bật lên trên nhân vật (nến sợ hãi, phi thuyền hồi hộp, thú bông la hét, cá bị câu hoảng hốt...). Màn công bố có biểu tượng của chủ đề cỡ lớn phía trên tên.

Lớp đông thì mỗi màn chỉ hiện một nhóm ngẫu nhiên (nến 16, bóng 24, hành tinh và bụi cây 20, thú bông 18, vịt và cá 8, vòng quay 24, vàng 12, bi 10, quà 18; xúc xắc dùng cả lớp), luôn có em sẽ được gọi, để chữ đủ to trên máy chiếu.

## Kiểm thử tự động
`npm test` chạy Playwright: nhập file Excel, gọi hết lớp không trùng, chỉ định bí mật đúng em, chạy đủ 12 chủ đề không lỗi.
