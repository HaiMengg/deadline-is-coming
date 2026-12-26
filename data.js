// Content and tuning. Money is in thousands of đồng.
window.DATA = {
  RENT: m => 600 + (m - 1) * 200, DAYS: 5, PER_DAY: 3,
  STORY: [
    'Ra trường! Bằng Cử nhân IT, bốn năm thức đêm sửa bug. Tương lai rực rỡ đang chờ...',
    'Công ty đầu tiên trả lời: “Vị trí của em có AI làm rồi. Nó không ăn trưa, cũng không xin nghỉ ốm.”',
    'Thôi xin thực tập vậy. Họ cần fullstack: từ viết code tới sửa ống nước, sửa điều hòa. Lương: 0 đồng.',
    'Trong khi đó, tiền trọ thì không thực tập. Còn 5 ngày.',
    'Mẹ gọi hỏi có cần tiền không. Mình không muốn nhà phải lo thêm.',
    'Thế là: ngày chạy ship, đêm gửi CV. Mở app Giao Lẹ lên, đi làm thôi!',
  ],
  SHOPS: ['Trà sữa Trân Châu Lậu', 'Bún bò Dì Ghẻ', 'Cơm tấm Sà Bì', 'Hoa tươi Héo Tình', 'Tạp hóa Cô Hai', 'Gà rán Chạy Bộ', 'Nhà sách Mọt', 'Phở Không Bò', 'Chè Bốn Mùa Mưa'],
  ITEMS: ['Trà sữa (6 cốc)', 'Bún bò không bún', 'Cơm tấm thêm bì', 'Lẵng hoa xin lỗi vợ', 'Thùng mì tôm', 'Gà rán size mẹ', 'Sách “Học code 24 giờ”', 'Phở nhiều hành', 'Chè thập cẩm'],
  STREETS: ['Hẻm 404', 'Đường Lắng', 'Ngõ Cụt', 'Phố Hàng Hẹn', 'Đường Ổ Gà', 'Phố Kẹt Xe', 'Đường Deadline', 'Ngõ Gió Lùa'],
  NOTES: ['Tới nơi đừng bấm chuông, em bé với chồng đang ngủ.', 'Giao nhanh giúp, bụng đang biểu tình.', 'Cho xin thêm tương ớt nha.', 'Ship tới kêu tên thật nhỏ thôi, đang trốn mẹ.', 'Nhớ cười khi giao hàng.', 'Tới trễ là chị livestream đó.', 'Có chó, nhưng nó hiền hơn chồng chị.'],
  // hp, half-width on the road (road runs -1..1), drawn width, own forward speed
  KINDS: {
    bot: { hp: 1, w: 0.14, dw: 0.38, v: -1.2, coin: 1, say: ['Tôi viết code miễn phí!', 'Bạn đã bị tối ưu hóa.', 'Tôi không cần ăn trưa.'], bye: ['Lỗi 404!', 'Mất mạng rồi...', 'Hết token!'] },
    chicken: { hp: 1, w: 0.14, dw: 0.38, v: 0, walk: .32, coin: 1, say: ['Cục tác!'], bye: ['Quác!!!'] },
    dog: { hp: 3, w: 0.23, dw: 0.6, v: 0, coin: 2, say: ['Khò... khò...'], bye: ['Gâu! Dép ai đây?'] },
    stools: { hp: 4, w: 0.26, dw: 0.68, v: 0, coin: 2, say: ['Trà đá không em?'], bye: ['Dọn hàng! Dọn hàng!'] },
    uncle: { hp: 3, w: 0.16, dw: 0.44, v: 0, walk: .22, coin: 2, say: ['Dzô! Trăm phần trăm!', 'Anh chưa có xỉn...'], bye: ['Thôi anh về nha!'] },
    aunties: { hp: 6, w: 0.34, dw: 0.86, v: 0, coin: 3, say: ['Hai ba, lắc hông!'], bye: ['Mất cả nhịp!'] },
    ninja: { hp: 4, w: 0.18, dw: 0.5, v: 4, walk: .28, coin: 3, say: ['Xi nhan trái, rẽ phải!', 'Nắng quá không thấy đường!'], bye: ['Ơ cái thằng này!'] },
    balloon: { hp: 5, w: 0.21, dw: 0.56, v: 3.5, coin: 3, say: ['Bóng bay đê!'], bye: ['Bay hết rồi!'] },
    cart: { hp: 6, w: 0.28, dw: 0.72, v: 1, coin: 3, say: ['Bánh mì nóng giòn đây!'], bye: ['Trả dép nè con!'] },
    tin: { hp: 10, w: 0.37, dw: 0.92, v: 3, coin: 4, say: ['Tôn sắc lắm nha!'], bye: ['Rớt tôn rồi!'] },
    barrier: { hp: 8, w: 0.35, dw: 0.88, v: 0, coin: 3, say: ['Đào lên rồi lấp lại.'], bye: ['Hết kinh phí, nghỉ!'] },
    buffalo: { hp: 13, w: 0.3, dw: 0.78, v: .5, coin: 5, say: ['Bòooo... à không, trâu.'], bye: ['Về ruộng đây!'] },
  },
  OVERTAKE: {
    punk: { w: .13, dw: .38, say: ['Tránh ra cho người ta bốc đầu!', 'Xe em không có phanh!', 'Ê, đua không?'] },
    ninja: { w: .14, dw: .38, say: ['Đi chậm thế con!', 'Cô vội đón cháu!'] },
    car1: { w: 0.27, dw: 0.68, say: ['Bíp bíp! Vợ tui sắp đẻ!', 'Mượn đường tí nha!'] },
    car2: { w: 0.27, dw: 0.68, say: ['Tui mới lái, né tui ra!', 'Phanh là cái nào ta?'] },
    bus: { w: 0.31, dw: 0.8, say: ['Hà Nội Hà Nội, lên xe em ơi!', 'Còn chỗ, còn chỗ!'] },
    balloon: { w: .16, dw: .42, say: ['Gạt chân chống kìa em!', 'Bóng này chạy bằng gió!'] },
  },
  // Trade boards: every side gives something (up) and costs something (down), so the right one depends on the moment.
  // buff = [name, seconds], time = app seconds, coins = thousands, hp = notches on the health bar.
  BOARDS: {
    shortcut: { i: '🚀', big: 'ĐƯỜNG TẮT', up: 'Chạy nhanh 8 giây', down: 'Mất 1 nấc sức khỏe', n: 'Hẻm nhỏ, xóc muốn rớt tim!', buff: ['speed', 8], hp: -1 },
    mend: { i: '🥤', big: 'NGHỈ UỐNG NƯỚC', up: 'Khỏe lại 1 nấc', down: 'Hạn bớt 0:30', n: 'Nước mía giải cứu thế giới!', hp: 1, time: -30 },
    fast: { i: '⚡', big: 'TĂNG LỰC', up: 'Ném nhanh 10 giây', down: 'Tốn 3.000đ', n: 'Tay nhanh hơn não!', buff: ['fast', 10], coins: -3 },
    triple: { i: '🩴', big: 'MƯỢN DÉP', up: 'Ném 3 hướng 10 giây', down: 'Hạn bớt 0:20', n: 'Hàng xóm cho mượn cả đôi!', buff: ['triple', 10], time: -20 },
    helmet: { i: '⛑️', big: 'MUA MŨ', up: 'Đỡ giúp 1 cú va', down: 'Tốn 4.000đ', n: 'Đội mũ vào, an toàn là bạn!', shield: 1, coins: -4 },
    beg: { i: '⏰', big: 'XIN THÊM GIỜ', up: 'Hạn thêm 1:00', down: 'Tốn 5.000đ', n: 'Khách ừ, nhưng trừ tiền tip!', time: 60, coins: -5 },
    ride: { i: '💰', big: 'CHỞ KÉ', up: 'Được 10.000đ', down: 'Chạy chậm 5 giây', n: 'Anh này nặng hơn trong hình!', coins: 10, buff: ['jam', 5] },
    fuel: { i: '⛽', big: 'ĐỔ XĂNG', up: 'Đầy bình xăng', down: 'Tốn 3.000đ', n: 'Xăng lại tăng giá, nhưng đầy bình!', fuel: 1, coins: -3 }, // only offered when the tank is low
    // weather boards: only one side suits the sky
    coat: { wx: 1, good: 1, i: '☔', big: 'ÁO MƯA', e: 'Mặc vô người' }, shades: { wx: 1, i: '🕶️', big: 'KÍNH RÂM', e: 'Đeo cho ngầu' }, icecream: { wx: 1, i: '🍦', big: 'CÂY KEM', e: 'Ăn cho đã' },
    tea: { wx: 1, good: 1, i: '🧊', big: 'TRÀ ĐÁ + NÓN', e: 'Uống ly, đội nón' }, puffer: { wx: 1, i: '🧥', big: 'ÁO PHAO', e: 'Đang giảm giá' }, hotpot: { wx: 1, i: '🍲', big: 'LẨU CAY', e: 'Cấp độ 7' },
    sweater: { wx: 1, good: 1, i: '🧶', big: 'ÁO LEN', e: 'Mẹ đan tặng' }, shorts: { wx: 1, i: '🩳', big: 'QUẦN ĐÙI', e: 'Mặc cho mát' },
  },
  BUFFS: { fast: ['Ném nhanh', 1], triple: ['Ném 3 hướng', 1], speed: ['Chạy nhanh', 1], jam: ['Chạy chậm', 0], sick: ['Cảm lạnh', 0], sun: ['Say nắng', 0], cold: ['Lạnh cóng', 0] },
  // Power boards: both sides share a color, the player has to do the sums.
  POWER: {
    add: k => ({ add: k, i: ['🍬', '🍌', '🍞', '🥟', '🍜', '🍗', '🍲', '🍱'][k - 1], big: `+${k} LỰC`, e: ['', 'Viên kẹo', 'Trái chuối', 'Ổ bánh mì', 'Bánh bao', 'Tô phở', 'Đùi gà', 'Nồi lẩu', 'Cơm mẹ nấu'][k], n: 'No bụng, ném khỏe!' }),
    mul: { mul: 2, i: '💪', big: 'LỰC x2', e: 'Lon tăng lực', n: 'Uống xong thấy cả tương lai!' },
    next: { next: 1, i: '☕', big: 'BẢNG SAU x2', e: 'Bảng cam kế tính 2 lần', n: 'Cà phê ngấm từ từ...' },
    cash: { cash: 8, i: '💵', big: '+8k TIỀN', e: 'Không tăng lực', n: 'Có tiền, nhưng tay vẫn yếu.' },
  },
  WALLS: {
    buffalo: { n: 'Đàn trâu', win: 'Bòoo. Đường này của tụi tui.', bye: 'Đàn trâu về ruộng hết!' },
    tin: { n: 'Đoàn xe tôn', win: 'Ném nữa đi em, tôn dày lắm.', bye: 'Đoàn xe tôn dạt vô lề!' },
    barrier: { n: 'Rào công trình', win: 'Công trình này tới 2045 mới xong.', bye: 'Công trình nghiệm thu gấp!' },
  },
  WEATHER: {
    rain: { n: 'có mưa', right: 'coat', wrong: ['shades', 'icecream', 'shorts'], wear: 'Rain', ill: 'sick', say: 'Trời đổ mưa! Chọn đồ cho hợp nha.', ok: 'Khô ráo! Khách khen chuyên nghiệp, +2k', bad: 'Ướt như chuột lột, cảm lạnh rồi!', moan: ['Hắt xì!', 'Hắt... hắt... XÌ!', 'Sụt sịt... biết vậy mặc áo mưa.'] },
    heat: { n: 'nắng gắt', right: 'tea', wrong: ['puffer', 'hotpot'], wear: 'Heat', ill: 'sun', say: 'Nắng 42 độ! Chọn đồ cho hợp nha.', ok: 'Mát rượi! Hàng cũng mát, +2k', bad: 'Say nắng rồi, nhìn đâu cũng thấy bug!', moan: ['Nóng quá... quay quay...', 'Ủa sao có hai con đường?', 'Mình tan chảy rồi...'] },
    cold: { n: 'trở lạnh', right: 'sweater', wrong: ['shorts', 'icecream', 'shades'], wear: 'Cold', ill: 'cold', say: 'Gió mùa về! Chọn đồ cho hợp nha.', ok: 'Ấm như có người yêu, +2k', bad: 'Lạnh cóng tay, vặn ga không nổi!', moan: ['Cầm... cập... cầm... cập...', 'Răng đánh nhịp luôn rồi!', 'Lạnh hơn tin nhắn của HR...'] },
  },
  WEAPONS: {
    dep: { n: 'Dép lào', dmg: 1, rate: 1, img: 'dep', size: .15 },
    kb: { n: 'Bàn phím cơ', dmg: 2.4, rate: .8, img: 'kb', size: .24 },
    cv: { n: 'Rải CV', dmg: .8, rate: .95, img: 'cv', size: .13, spread: 1 },
    horn: { n: 'Còi ing ỏi', dmg: 1.1, rate: .6, img: null, size: .3, pierce: 1 },
  },
  BOSSES: {
    bossHR: { n: 'Robot Tuyển Dụng', hp: 32, dw: .95, shots: ['10 năm KN', 'Sửa ống nước', 'Sửa điều hòa', 'Fullstack', 'Lương 0đ', 'Chịu áp lực'], say: 'Em có biết sửa ống nước không?', bye: 'Bên chị sẽ liên hệ lại sau!' },
    bossRent: { n: 'Bà Sáu Chủ Trọ', hp: 37, dw: .95, shots: ['Tiền điện', 'Tiền nước', 'Tiền rác', 'Tiền wifi', 'Tiền thở'], say: 'Tiền trọ đâu con?!', bye: 'Thôi cô cho khất tới thứ Sáu!' },
    bossRoller: { n: 'Xe Lu Thi Công', hp: 42, dw: 1.0, shots: ['Ổ gà', 'Ổ voi', 'Bụi', 'Đá dăm', 'Đào tiếp'], say: 'Cuối năm rồi, đào đường thôi!', bye: 'Hết ngân sách, rút!' },
  },
  UP: {
    box: { n: 'Vitamin tổng hợp', d: 'Thêm 1 nấc sức khỏe', price: [70, 140], max: 2 },
    dmg: { n: 'Tập gym', d: 'Xuất phát thêm 1 lực ném', price: [80, 160], max: 2 },
    rate: { n: 'Tay nhanh hơn não', d: 'Ném nhanh hơn 15%', price: [40, 80, 130, 190], max: 4 },
  },
  MAIL: [
    ['Công ty Siêu Khởi Nghiệp', 'Cảm ơn em đã ứng tuyển. Bên anh trả lương bằng niềm vui và cổ phần của niềm vui. Em cân nhắc nhé!'],
    ['Tập đoàn Đa Năng', 'CV em rất ấn tượng, nhưng em chưa ghi là có biết thông bồn cầu không. Vị trí Backend cần kỹ năng này.'],
    ['AI Tuyển Dụng v9', 'Hồ sơ của bạn đã bị loại sau 0,003 giây. Chúc bạn một ngày tốt lành. Đừng trả lời thư này, tôi buồn.'],
    ['Studio Game Chị Hàng Xóm', 'Tụi chị mê cái game em gửi kèm CV lắm! Mai qua phỏng vấn nha. À, tiện đường mua giúp chị ly trà sữa.'],
    ['Studio Game Chị Hàng Xóm', 'Em đậu rồi! Lương thật, có số khác 0. Tháng sau vô làm nhé, tháng này em cứ chạy ship cho đủ tiền trọ.'],
  ],
  // [customer line, rider's reply]
  TALK: {
    curl: { ok: [['Nhanh dữ! Lô còn chưa kịp nguội.', 'Dạ, tóc cô xoăn còn em thì xoắn.'], ['Trời, chưa kịp tháo lô luôn á!', 'Dạ cô để vậy cho kịp trend.']], late: [['Cô cuốn lô ba lần rồi đó, con chạy xe hay dắt xe?', 'Dạ dắt cho an toàn cô ơi.'], ['Con đi đường nào? Đường ra Bắc hả?', 'Dạ app chỉ, con chỉ là nạn nhân.'], ['Tóc cô xoăn xong duỗi lại luôn rồi nè!', 'Dạ em có mã giảm giá uốn tóc.']], wrong: [['Của cô hả? Thôi trời cho thì cô nhận.', 'Ơ cô ơi, trời đâu có cho...']] },
    mask: { ok: [['Suỵt, đừng làm chị cười, nứt mặt nạ!', 'Dạ em khóc giùm chị nha.'], ['Có dưa leo không em?', 'Dạ chị đang đeo hai lát rồi.']], late: [['Dưa trên mặt chị thành dưa muối rồi đó em!', 'Dạ, vậy chị có thêm món ăn kèm.'], ['Em giao hàng hay giao lưu dọc đường?', 'Dạ giao lưu với ổ gà chị ơi.'], ['Chờ em mà chị già thêm hai tuổi!', 'Dạ nhìn chị vẫn như chưa đắp mặt nạ.']], wrong: [['Chị không thấy gì, nhưng chị nhận.', 'Chị ơi, chị gỡ dưa ra đã!']] },
    tank: { ok: [['Giỏi! Vô làm ly với chú!', 'Dạ con còn chạy, chú cho nợ.'], ['Chú có thằng cháu cũng IT nè.', 'Dạ ảnh đang chạy ship quận nào chú?']], late: [['Hồi chú đặt, áo này còn tay đó con!', 'Dạ con xin lỗi hai cái tay áo.'], ['Con ship bằng niềm tin hả?', 'Dạ, niềm tin cũng vừa hết xăng.'], ['Chú đói tới mức khen vợ nấu ngon rồi!', 'Dạ vậy con cứu cả gia đình chú.']], wrong: [['Không phải của chú, nhưng thơm quá.', 'Chú trả con đi chú ơi!']] },
    gamer: { ok: [['Ping thấp ghê, 10 điểm!', 'Dạ, anh chạy bằng cáp quang.'], ['Anh để đó, em đang leo rank.', 'Ừ, anh thì đang leo dốc.']], late: [['Anh lag hả? Ping 999 luôn!', 'Ừ, rớt mạng ở ổ gà.'], ['Em thua ba trận, tại anh hết!', 'Ừ, tại anh đi rừng dở.'], ['Rùa ship nhanh hơn anh á!', 'Rùa nó không bị kẹt xe em ơi.']], wrong: [['Em nhặt được loot hiếm nè!', 'Trả lại đi em, đồ của người ta!']] },
    gym: { ok: [['Nhanh vậy? Bữa nay tập chân hả em?', 'Dạ, em tập ga với phanh.'], ['Món này bao nhiêu protein em?', 'Dạ, chủ yếu là tình cảm anh ơi.']], late: [['Trễ quá, anh teo mất hai ký cơ rồi!', 'Dạ, anh vẫn che hết cửa mà.'], ['Em vừa chạy vừa hít đất hả?', 'Dạ, tại xe em hết hơi trước.'], ['Anh nhịn ăn thành siết cơ luôn rồi!', 'Dạ khỏi cảm ơn em anh ơi.']], wrong: [['Đưa đây, anh đang xả cơ.', 'Dạ anh xả nhầm đơn rồi!']] },
    non: { ok: [['Giỏi quá, bà gả cháu gái cho nè!', 'Dạ bà cho con xin năm sao trước.'], ['Con ăn cơm chưa con?', 'Dạ rồi bà... hồi hôm qua.']], late: [['Bà tưởng con đi bộ từ quê lên.', 'Dạ, gần đúng rồi bà.'], ['Hồi bà đặt, cháu bà còn học mẫu giáo!', 'Dạ con chúc mừng em tốt nghiệp.'], ['Trễ vầy sao có vợ có chồng được con?', 'Bà ơi, trách một chuyện thôi bà!']], wrong: [['Của bà hả? Để bà cất cho cháu bà.', 'Bà ơi, cho con xin lại với!']] },
  },
};
