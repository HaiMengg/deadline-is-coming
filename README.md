# Deadline is coming

Game màn hình dọc: bạn sinh viên IT ra trường thất nghiệp vì AI, chuyển sang chạy ship để đóng tiền trọ, tối về gửi CV.

- 5 level, mỗi level là một đơn trong một ngày và thêm đúng một thứ mới: đường thẳng, khúc cua và xe vượt, mưa, gần hết xăng, boss. Qua level này mới mở level sau.
- Màn hình chính: chọn level, mua đồ nghề, đọc hộp thư xin việc (phong bì bên trái, chấm đỏ là có thư mới), đóng trọ, bấm Play để mở app Giao Lẹ nhận đơn.
- Kéo ngang để lái. Số tim trên đầu vừa là sức húc vừa là máu: vật cản có số bằng hoặc nhỏ hơn thì húc bay, lớn hơn thì phải né, húc vào là mất gần 1/3 số tim và hư xe.
- Chọn bảng tim (xanh là +, đỏ là −) để đủ tim phá chốt chặn cuối đường. Thiếu tim hoặc hết tim thì chơi lại đúng level đó.
- Đèn giao thông: trước đèn có bảng x2 SPEED và /2 SPEED. Chọn x2 thì kịp đèn xanh, chọn /2 thì xe tự dừng chờ hết đèn đỏ trong khi hạn giao vẫn chạy.
- Bảng tím là đồ theo thời tiết, bảng xanh đậm là đánh đổi: được một thứ, mất một thứ.
- Tới nơi có ba người đứng chờ: lái vào đúng người đã đặt món, trước hạn.
- Mỗi level tối đa 3 sao: giao đúng người, đúng giờ, không va chạm. Hết 5 level là tới hạn tiền trọ: thiếu thì có đoạn truyện bị Bà Sáu khóa cửa, phải chạy lại level cũ để kiếm đủ.

## Quy ước

- Tiền: icon rồi tới số, ví dụ `💵 110`. Không viết "đ" hay "k".
- Giờ: một giây thật là một phút trên đồng hồ trong game, hiện "Bây giờ" và "Giao trước".
- Tim (`❤️`): một số duy nhất, vừa là sức húc vừa là máu. Người chơi và vật cản đều hiện icon + số, không có thanh. Cả game dùng chung một hình tim (`ICONS` trong `game.js`), khiên vẽ cùng kiểu.
- Hình vật cản, xe và shipper không có chữ.

Chơi tại: https://mdcxi.github.io/deadline-is-coming/

Hình shipper là ảnh PNG nhúng trong `art.js` (`HERO`); áo mưa, nón lá, khăn được vẽ đè lên trên.

Thùng gỗ lăn lấy từ hoạt hình Spine `barrel` của LastZ, đã xuất sẵn thành ảnh và toạ độ từng mảnh trong `art.js` (`barrel`), nên không cần thư viện Spine.

Web thuần, không cần build: `index.html`, `art.js` (hình vẽ SVG), `data.js` (nội dung, thông số), `game.js` (luật chơi, vẽ đường, giao diện).

Trước khi commit nhớ chạy `./stamp.sh`: gắn mã phiên bản cho các file `.js` để trình duyệt không dùng lẫn file cũ và mới.
