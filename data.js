// Data + pure rules for "Deadline is coming" (vertical street version). No DOM: also runs in node for checks.
(function (root) {
  const C = { red: '#e23b2e', green: '#2e9e4f', blue: '#2f6fd6', yellow: '#f2c230', pink: '#ee7fb0', white: '#f4f1ea', black: '#2a2a2a', orange: '#f08a24' };
  const CN = { red: 'áo đỏ', green: 'áo xanh lá', blue: 'áo xanh dương', yellow: 'áo vàng', pink: 'áo hồng', white: 'áo trắng', black: 'áo đen', orange: 'áo cam' };
  const VALS = { shirt: Object.keys(C), hat: ['none', 'cap', 'nonla', 'helmet', 'phones', 'curlers'], hair: ['short', 'long', 'bald'], glasses: [false, true], hold: ['none', 'phone', 'dog', 'cat', 'cup'] };
  const HAT = { none: 'không đội gì', cap: 'đội mũ lưỡi trai', nonla: 'đội nón lá', helmet: 'đội mũ bảo hiểm', phones: 'đeo tai nghe', curlers: 'cuốn lô đầy đầu' };
  const HAIR = { short: 'tóc ngắn', long: 'tóc dài', bald: 'đầu trọc' };
  const HOLD = { none: 'tay không', phone: 'cầm điện thoại', dog: 'bế chó', cat: 'ôm mèo', cup: 'cầm ly cà phê' };
  const norm = (p, k) => (k === 'glasses' ? !!p.glasses : p[k] || (k === 'hair' ? 'short' : 'none'));
  function describe(p, k) {
    const v = norm(p, k);
    if (k === 'shirt') return CN[v];
    if (k === 'hat') return HAT[v];
    if (k === 'hair') return HAIR[v];
    if (k === 'glasses') return v ? 'đeo kính' : 'không đeo kính';
    if (k === 'hold') return HOLD[v];
    return '';
  }

  // ---------- Story levels ----------
  // Node: { theme, ride (real minutes), shown?, events:[{at, type,...}], deliver?: orderId, fork?: {prompt, options:[{label, sub, to, needs?}]}, next?, lesson? }
  // Themes: pho (blue paving), hem (alley), lon (big road, jam), dao (road works), ngap (flooded), cho (market)
  const LEVELS = [
    {
      name: 'Ly trà sữa đầu tiên',
      start: 17 * 60 + 40,
      app: 'Ngày đầu đi làm. App vừa nổ một đơn.',
      tip: 'Gạt trái phải để né đồ trên đường, mỗi lần đụng mất 1 phút. Tới ngã rẽ, đọc biển xem đường nào nhanh.',
      orders: [{ id: 'a', item: 'Trà sữa trân châu, ít đường', who: 'Chị Thảo', place: 'Nhà 5, hẻm 42', person: { shirt: 'pink', hair: 'long', hold: 'phone' }, keys: ['shirt'], deadline: 10, note: 'Giao trước giờ họp nha em.', line: 'Trời ơi cuối cùng cũng tới!' }],
      nodes: {
        s: { theme: 'pho', ride: 2, density: 0.8, fork: { prompt: 'Ngã tư đầu tiên. Đi đường nào?', options: [
          { label: 'Đường Lớn', sub: '6 phút · đang kẹt xe', to: 'big' },
          { label: 'Hẻm 42', sub: '3 phút · đường nhỏ, thông thoáng', to: 'hem' }] } },
        big: { theme: 'lon', ride: 6, density: 1, next: 'door', lesson: 'Đường Lớn đang kẹt, mất gấp đôi thời gian. Hẻm tuy nhỏ mà nhanh hơn.' },
        hem: { theme: 'hem', ride: 3, density: 0.8, next: 'door' },
        door: { theme: 'pho', ride: 1, density: 0, deliver: 'a' },
      },
      lessons: { late: 'Biển ở ngã tư đã ghi rõ: Đường Lớn 6 phút vì kẹt xe, Hẻm 42 chỉ 3 phút. Và né đồ trên đường, mỗi cú đụng mất 1 phút.' },
    },
    {
      name: 'Cuộc gọi định mệnh',
      start: 18 * 60 + 5,
      app: 'Khách hay gọi điện lắm. Nghe kỹ nha.',
      tip: 'Bản đồ trong app không phải lúc nào cũng đúng. Nghe khách nói gì trên điện thoại.',
      orders: [{ id: 'a', item: 'Cơm tấm sườn bì chả', who: 'Anh Hùng', place: 'Nhà 12B, đường Me Tây', person: { shirt: 'green', hat: 'nonla', hold: 'phone' }, keys: ['hat'], deadline: 11, note: 'Thêm mỡ hành, không lấy dưa leo.', line: 'Của anh đó em! Thơm quá trời.' }],
      nodes: {
        s: { theme: 'pho', ride: 2, density: 0.9, events: [
          { at: 0.35, type: 'talk', who: 'Anh Hùng', text: 'A lô em hả? Đường Hoa Sữa đang đào lên làm cống đó nha, đừng có đi lối đó.', note: 'Anh Hùng: đường Hoa Sữa đang đào làm cống.', options: [
            { t: 'Dạ em biết rồi, cảm ơn anh!', r: 'Ok em, anh đứng chờ trước cửa.' },
            { t: 'Anh có muốn thêm trà đá không?', r: 'Không em, lo chạy đi.' },
            { t: '(Giả vờ mất sóng) A lô... a lô...', r: 'A LÔ? ĐƯỜNG HOA SỮA ĐANG ĐÀO, NGHE CHƯA?' }] }],
          fork: { prompt: 'Ngã ba. Bản đồ trong app chỉ đường.', options: [
            { label: 'Đường Hoa Sữa', sub: 'App: 3 phút · nhanh nhất', to: 'dao' },
            { label: 'Đường Me Tây', sub: 'App: 5 phút', to: 'me' }] } },
        dao: { theme: 'dao', ride: 9, density: 0.5, next: 'door', enter: 'Đường đào tung lên! Phải dắt bộ qua đống cát.', lesson: 'Anh Hùng đã gọi báo đường Hoa Sữa đang đào. App ghi 3 phút nhưng thực tế mất 9 phút.' },
        me: { theme: 'pho', ride: 5, density: 1, next: 'door' },
        door: { theme: 'pho', ride: 1, density: 0, deliver: 'a' },
      },
      lessons: { late: 'Thông tin quan trọng có thể nằm trong cuộc gọi. Mở Ghi chú để đọc lại những gì khách đã nói.' },
    },
    {
      name: 'Trễ 3 phút, khách báo công an',
      start: 18 * 60 + 20,
      app: 'Đơn trước bị trễ. Cô Ba Lô Cuốn giận quá, gọi công an thật.',
      tip: 'Khi bị rượt, chọn thật nhanh món đồ đúng để thoát. Chọn sai hai lần là bị túm. Xe công an không lọt vào hẻm nhỏ.',
      cop: true,
      orders: [{ id: 'a', item: 'Trà đào cam sả', who: 'Cô Ba Lô Cuốn', place: 'Nhà 8, hẻm 7 thước', person: { shirt: 'pink', hat: 'curlers', hold: 'cup', glasses: false }, keys: ['hat'], deadline: 12, note: 'Cô báo công an rồi đó nghe chưa!!! Trễ nữa là cô gọi luôn đài truyền hình.', line: 'Tới rồi hả con? Thôi cô rút đơn báo án. Trà đào ngon, cô cho 5 sao, kèm một bài giảng về đúng giờ.' }],
      nodes: {
        s: { theme: 'pho', ride: 2, density: 0.7, events: [
          { at: 0.25, type: 'talk', who: 'Chú công an', cop: true, text: 'Cháu kia! Đứng lại, chú muốn hỏi chuyện ly trà đào!', options: [
            { t: 'Dạ cháu dừng liền!', r: '(Chị không dừng. Chú bật còi hụ.)' },
            { t: 'Cháu đang đi giao chính ly trà đào đó chú!', r: 'Vậy càng phải đứng lại!' },
            { t: '(Vặn ga)', r: 'Chú rồ ga đuổi theo!' }] },
          { at: 0.75, type: 'escape', cop: true, text: 'Xe ba gác chở dưa hấu chắn nửa đường. Chú công an sát sau lưng!', props: [
            { t: 'Kéo đổ giàn phơi đồ phía sau', ok: true, r: 'Quần áo phủ kín đầu chú. Chú phải dừng lại gỡ cái áo bà ba.' },
            { t: 'Tông thẳng vào xe dưa hấu', r: 'Dưa vỡ tung toé, bà chủ rượt thêm. Mất 2 phút xin lỗi.' },
            { t: 'Bóp còi thật to', r: 'Chú công an cũng bóp còi. To hơn.' }] }],
          fork: { prompt: 'Ngã ba. Chú công an vẫn bám đuôi.', options: [
            { label: 'Đường Lớn', sub: '4 phút · thẳng tắp', to: 'big' },
            { label: 'Hẻm 7 thước', sub: '5 phút · hẹp, xe công an không lọt', to: 'hem' }] } },
        big: { theme: 'lon', ride: 4, density: 0.6, lesson: 'Đường Lớn thẳng tắp là sân nhà của chú công an, không có chỗ nào để thoát. Hẻm nhỏ thì xe chú không lọt.', events: [
          { at: 0.3, type: 'escape', cop: true, text: 'Đường thẳng tắp, không chỗ trốn. Chú chỉ còn cách hai xe!', props: [
            { t: 'Tấp vào lề, giả làm khách mua bánh mì', r: 'Chú nhận ra cái thùng hàng to đùng.' },
            { t: 'Chui vào đoàn xe đám cưới', r: 'Bị kéo vào chụp hình chung. Chú công an cũng vào chụp.' },
            { t: 'Quay đầu chạy ngược chiều', r: 'Sai luật. Chú càng có lý do.' }] },
          { at: 0.7, type: 'escape', cop: true, text: 'Đèn đỏ phía trước! Chú công an đã ngang hàng.', props: [
            { t: 'Vượt đèn đỏ', r: 'Giờ thì chú có tận hai lý do.' },
            { t: 'Dừng lại cười thật tươi', r: 'Chú cũng cười. Rồi rút sổ.' },
            { t: 'Chỉ tay lên trời: "Chú ơi UFO!"', r: 'Chú không nhìn. Chú từng làm việc này rồi.' }] }], next: 'door' },
        hem: { theme: 'hem', ride: 5, density: 0.7, events: [
          { at: 0.5, type: 'escape', cop: true, text: 'Hẻm như cụt. Có một cánh cổng sắt khép hờ và một bức tường thấp.', props: [
            { t: 'Đẩy cổng sắt, đi xuyên qua', ok: true, r: 'Cổng mở ra hẻm bên. Xe chú công an kẹt ngoài đầu hẻm, chú đứng thở.' },
            { t: 'Leo tường bằng xe máy', r: 'Xe không biết leo tường. Chị cũng không.' },
            { t: 'Bấm chuông nhà kế bên xin trốn', r: 'Bà cụ mời chị vô uống trà. Mất 2 phút.' }] }], next: 'door' },
        door: { theme: 'hem', ride: 1, density: 0, deliver: 'a' },
      },
      lessons: { caught: 'Đường Lớn là sân nhà của công an. Khi bị rượt, tìm thứ chặn được phía sau (giàn phơi đồ) hoặc lối xe chú không lọt (cổng, hẻm nhỏ).', late: 'Mỗi lần chọn sai khi bị rượt mất 2 phút. Chọn món đồ chặn được người phía sau.' },
    },
    {
      name: 'Hai đơn, hai cái hạn',
      start: 17 * 60 + 50,
      app: 'Lần đầu ghép hai đơn. Một ly kem sắp tan và một ổ bánh mì không bao giờ tan.',
      tip: 'Đơn gần chưa chắc giao trước. Nhìn hạn từng đơn. Tới nơi, tìm đúng khách trong đám đông.',
      crowd: 4,
      orders: [
        { id: 'b', item: 'Bánh mì thập cẩm', who: 'Chú Bảy', place: 'Nhà 3, chợ Bà Hoa', person: { shirt: 'blue', hat: 'helmet' }, keys: ['hat', 'shirt'], deadline: 16, note: 'Bánh mì nguội cũng được con, từ từ.', line: 'Bánh mì của chú đó con. Cảm ơn nha!' },
        { id: 'k', item: 'Kem ốc quế (sắp tan)', who: 'Bé Na', place: 'Nhà 27, đường Sao Mai', person: { shirt: 'orange', hair: 'long', glasses: true }, keys: ['hair', 'glasses'], deadline: 7, note: 'Kem mà trễ là thành sữa đó chị 😭', line: 'KEM CỦA EM! Chưa tan nè!' }],
      nodes: {
        s: { theme: 'pho', ride: 1, density: 0.6, fork: { prompt: 'Đi giao đơn nào trước?', options: [
          { label: 'Nhà 3 · Bánh mì', sub: '2 phút · gần', to: 'b1', needs: 'b' },
          { label: 'Nhà 27 · Kem', sub: '5 phút · xa hơn', to: 'k1', needs: 'k' }] } },
        b1: { theme: 'cho', ride: 2, density: 0.9, deliver: 'b', lesson: 'Chú Bảy gần hơn, nhưng kem của Bé Na hạn sớm hơn nhiều. Giao kem trước thì cả hai đều kịp.', fork: { prompt: 'Giờ qua chỗ Bé Na.', options: [{ label: 'Nhà 27 · Kem', sub: '7 phút từ đây', to: 'k2', needs: 'k' }] } },
        k1: { theme: 'pho', ride: 5, density: 1, deliver: 'k', fork: { prompt: 'Còn đơn bánh mì của Chú Bảy.', options: [{ label: 'Nhà 3 · Bánh mì', sub: '7 phút từ đây', to: 'b2', needs: 'b' }] } },
        k2: { theme: 'pho', ride: 7, density: 1, deliver: 'k' },
        b2: { theme: 'cho', ride: 7, density: 1, deliver: 'b' },
      },
      lessons: { late: 'Giao đơn hạn sớm trước (kem), rồi mới tới đơn hạn muộn (bánh mì).' },
    },
    {
      name: 'Khách đổi địa chỉ phút chót',
      start: 19 * 60 + 10,
      app: 'Trời mưa to. Khách vừa nhắn gì đó...',
      tip: 'Địa chỉ trên đơn có thể đã cũ. Nghe khách nói, và chọn cách qua chỗ ngập cho khéo.',
      crowd: 6,
      orders: [{ id: 'v', item: 'Mì cay cấp 7', who: 'Vy', place: 'Nhà 9, hẻm Lục Bình', newPlace: 'Tiệm net Thần Tốc, đường Bờ Kè', person: { shirt: 'red', hat: 'phones', glasses: false }, keys: ['shirt', 'hat', 'glasses'], deadline: 10, note: 'Cay cấp 7 nha chị, em chịu được.', line: 'Của em! Đang combat, để em ăn liền.' }],
      nodes: {
        s: { theme: 'ngap', ride: 2, density: 0.8, events: [
          { at: 0.3, type: 'talk', who: 'Vy', text: 'Chị ơi em không có nhà, em ra Tiệm net Thần Tốc đường Bờ Kè rồi. Em áo đỏ, đeo tai nghe, không đeo kính nha.', note: 'Vy đổi chỗ: Tiệm net Thần Tốc, đường Bờ Kè. Áo đỏ, đeo tai nghe, không kính.', moveOrder: 'v', options: [
            { t: 'Ok em, chị qua liền.', r: 'Iu chị ❤' },
            { t: 'Sao em không đổi trên app?', r: 'App lỗi chị ơi, chị thương em đi.' },
            { t: 'Tiệm net có bán cơm không?', r: 'Có mì tôm thôi chị. Nên em mới đặt mì cay.' }] }],
          fork: { prompt: 'Ngã ba trong mưa.', options: [
            { label: 'Hẻm Lục Bình', sub: '3 phút · về nhà 9 như trên đơn', to: 'n9' },
            { label: 'Đường Bờ Kè', sub: '4 phút · ngập nhẹ', to: 'bk' }] } },
        n9: { theme: 'hem', ride: 3, density: 0.7, lesson: 'Vy đã gọi báo đổi sang Tiệm net Thần Tốc. Về nhà 9 theo địa chỉ cũ là mất toi 3 phút.', events: [
          { at: 0.95, type: 'talk', who: 'Mẹ Vy', text: 'Vy hả? Nó ra tiệm net từ trưa rồi con. Con ăn cơm chưa?', options: [{ t: 'Dạ con cảm ơn cô!', r: 'Đi cẩn thận nha con.' }, { t: 'Dạ chưa ạ...', r: 'Cầm cái bánh bao nè. Đi lẹ đi.' }] }],
          fork: { prompt: 'Quay ra đường Bờ Kè thôi.', options: [{ label: 'Đường Bờ Kè', sub: '6 phút từ đây', to: 'bk2' }] } },
        bk: { theme: 'ngap', ride: 4, density: 0.6, deliver: 'v', events: [
          { at: 0.45, type: 'escape', text: 'Cống nghẹt, nước dâng gần tới yên xe!', props: [
            { t: 'Đi theo vệt xe phía trước, sát lề cao', ok: true, r: 'Lội qua ngon lành, chỉ ướt giày.' },
            { t: 'Rồ ga lao thẳng qua', r: 'Xe chết máy giữa dòng. Đẩy bộ 2 phút.' },
            { t: 'Dừng lại chờ nước rút', r: 'Nước không rút. Mất 2 phút ngắm mưa.' }] }] },
        bk2: { theme: 'ngap', ride: 6, density: 0.7, deliver: 'v' },
      },
      lessons: { late: 'Khi khách gọi đổi địa chỉ, đi thẳng tới chỗ mới. Ở chỗ ngập, đi theo vệt xe trước sát lề cao.' },
    },
    {
      name: 'Deadline is coming',
      start: 17 * 60 + 46,
      app: 'Giờ tan tầm. Bánh kem sinh nhật, và app thì cứ nổ đơn liên tục.',
      tip: 'Đơn mới có thể nhận hoặc từ chối. Tip cao chưa chắc là đơn tốt: nhìn hạn và hướng đi.',
      cop: true,
      crowd: 8,
      orders: [{ id: 'c', item: 'Bánh kem sinh nhật', who: 'Chị Ngân', place: 'Nhà 41, đường Hoa Mai', person: { shirt: 'pink', hair: 'long', hold: 'cat' }, keys: ['shirt', 'hair', 'hold'], deadline: 14, note: 'Thổi nến lúc 6h, trễ là cả nhà hát chay.', line: 'Bánh kem! Kịp giờ thổi nến rồi!' }],
      offers: {
        egg: { id: 'egg', item: 'Hột vịt lộn', who: 'Anh Long', place: 'Nhà 14, hẻm Sen', person: { shirt: 'yellow', hat: 'cap', hold: 'phone' }, keys: ['hat', 'hold', 'shirt'], deadline: 20, tip: 25, note: 'Nhớ xin thêm muối tiêu chanh.', line: 'Hột vịt lộn của tui! Còn nóng!' },
        beer: { id: 'beer', item: 'Thùng bia 24 lon', who: 'Anh Tư Nhậu', place: 'Quán Bờ Sông', person: { shirt: 'white', hair: 'bald', hold: 'cup' }, keys: ['hair', 'hold'], deadline: 9, tip: 60, note: 'Lẹ lên em, bàn nhậu đang khát.', line: 'Bia tới rồi anh em ơi! Dzô!' },
      },
      nodes: {
        s: { theme: 'pho', ride: 1, density: 0.6, events: [
          { at: 0.2, type: 'offer', order: 'egg', text: 'Đơn ghép cùng hướng, tip 25đ.' },
          { at: 0.6, type: 'offer', order: 'beer', text: 'TIP KHỦNG 60đ! Quán nằm hướng ngược lại.', lesson: 'Đơn bia tip khủng nhưng ngược đường và hạn gắt: nhận vào là không thể kịp cả bánh kem. Có đơn nên từ chối.' }],
          fork: { prompt: 'Giao đơn nào trước?', options: [
            { label: 'Nhà 41 · Bánh kem', sub: '6 phút', to: 'cake', needs: 'c' },
            { label: 'Nhà 14 · Hột vịt lộn', sub: '4 phút', to: 'egg1', needs: 'egg' },
            { label: 'Quán Bờ Sông · Bia', sub: '5 phút · ngược hướng', to: 'beer1', needs: 'beer' }] } },
        cake: { theme: 'lon', ride: 6, density: 0.8, deliver: 'c', events: [
          { at: 0.4, type: 'escape', cop: true, text: 'Lại là chú công an! "Cháu chở bánh kem mà chạy như đua F1 hả?"', props: [
            { t: 'Rẽ vào chợ đêm, lách giữa các sạp', ok: true, r: 'Chú kẹt giữa sạp ốc và sạp chè. Chú ở lại ăn chè luôn.' },
            { t: 'Mở hộp bánh kem mời chú một miếng', r: 'Chú không ăn. Bánh bị móp một góc.' },
            { t: 'Thắng gấp giữa đường', r: 'Bánh kem bay lên rồi rơi lại vào hộp. Hú hồn, mất 2 phút.' }] }],
          fork: { prompt: 'Còn đơn nào không?', options: [
            { label: 'Nhà 14 · Hột vịt lộn', sub: '5 phút từ đây', to: 'egg2', needs: 'egg' },
            { label: 'Quán Bờ Sông · Bia', sub: '6 phút từ đây', to: 'beer2', needs: 'beer' }] } },
        egg1: { theme: 'hem', ride: 4, density: 0.7, deliver: 'egg', fork: { prompt: 'Còn đơn nào không?', options: [
          { label: 'Nhà 41 · Bánh kem', sub: '6 phút từ đây', to: 'cake2', needs: 'c' },
          { label: 'Quán Bờ Sông · Bia', sub: '7 phút từ đây', to: 'beer2', needs: 'beer' }] } },
        cake2: { theme: 'pho', ride: 6, density: 0.8, deliver: 'c', fork: { prompt: 'Còn đơn nào không?', options: [{ label: 'Quán Bờ Sông · Bia', sub: '6 phút từ đây', to: 'beer2', needs: 'beer' }] } },
        egg2: { theme: 'hem', ride: 5, density: 0.7, deliver: 'egg', fork: { prompt: 'Còn đơn nào không?', options: [{ label: 'Quán Bờ Sông · Bia', sub: '7 phút từ đây', to: 'beer2', needs: 'beer' }] } },
        beer1: { theme: 'cho', ride: 5, density: 0.8, deliver: 'beer', fork: { prompt: 'Còn đơn nào không?', options: [
          { label: 'Nhà 41 · Bánh kem', sub: '9 phút từ đây', to: 'cake3', needs: 'c' },
          { label: 'Nhà 14 · Hột vịt lộn', sub: '8 phút từ đây', to: 'egg3', needs: 'egg' }] } },
        beer2: { theme: 'cho', ride: 6, density: 0.8, deliver: 'beer' },
        cake3: { theme: 'pho', ride: 9, density: 0.8, deliver: 'c', fork: { prompt: 'Còn đơn nào không?', options: [{ label: 'Nhà 14 · Hột vịt lộn', sub: '5 phút từ đây', to: 'egg2', needs: 'egg' }] } },
        egg3: { theme: 'hem', ride: 8, density: 0.7, deliver: 'egg', fork: { prompt: 'Còn đơn nào không?', options: [{ label: 'Nhà 41 · Bánh kem', sub: '6 phút từ đây', to: 'cake2', needs: 'c' }] } },
      },
      lessons: { late: 'Bánh kem hạn 6h là quan trọng nhất. Đơn bia tip khủng mà ngược đường: nhận vào thì không đơn nào kịp. Đừng tham.', caught: 'Khi bị rượt trên đường lớn, chui vào chỗ đông (chợ đêm) mà xe chú không lách được.' },
    },
  ];

  // ---------- Rules ----------
  const accOrders = (lv, st) => st.accepted.map(id => lv.orders.find(o => o.id === id) || (lv.offers || {})[id]);
  const options = (lv, node, st) => (node.fork ? node.fork.options.filter(o => !o.needs || (st.accepted.includes(o.needs) && !st.done.includes(o.needs))) : node.next ? [{ to: node.next }] : []);

  // Best remaining plan from the current point: explores every route (graphs are small).
  // st: {node, left (minutes still to ride in this node), clock, done:[], accepted:[]}
  // Returns {slack, end, rem} for the plan with the most spare minutes, or null if no plan is on time.
  function outlook(lv, st) {
    let best = null;
    const orders = accOrders(lv, st);
    const times = {};
    function go(nodeId, clock, done, depth) {
      if (depth > 14) return;
      const node = lv.nodes[nodeId];
      let d = done, del = null;
      if (node.deliver && st.accepted.includes(node.deliver) && !d.includes(node.deliver)) {
        const o = orders.find(x => x.id === node.deliver);
        if (clock > o.deadline + 1e-6) return;
        del = node.deliver; times[del] = clock; d = d.concat(del);
      }
      if (st.accepted.every(id => d.includes(id))) {
        const pend = st.accepted.filter(id => !st.done.includes(id));
        const sl = pend.length ? Math.min(...pend.map(id => orders.find(x => x.id === id).deadline - times[id])) : 0;
        const r3 = v => Math.round(v * 1000) / 1000;
        if (!best || sl > best.slack + 1e-9 || (Math.abs(sl - best.slack) < 1e-9 && clock < best.end)) best = { slack: r3(sl), end: r3(clock), rem: r3(clock - st.clock) };
      } else {
        for (const op of options(lv, node, { accepted: st.accepted, done: d })) go(op.to, clock + lv.nodes[op.to].ride, d, depth + 1);
      }
      if (del) delete times[del];
    }
    go(st.node, st.clock + st.left, st.done, 0);
    return best;
  }

  // ---------- Crowd generation ----------
  function rnd(seed) {
    let a = 0;
    for (const ch of String(seed)) a = (a * 31 + ch.charCodeAt(0)) | 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const matches = (p, target, keys) => keys.every(k => norm(p, k) === norm(target, k));
  function crowd(order, n, seed) {
    const r = rnd(seed);
    const people = [Object.assign({ me: true }, order.person)];
    order.keys.forEach(k => {
      const q = Object.assign({}, order.person);
      q[k] = pick(r, VALS[k].filter(v => v !== norm(order.person, k)));
      people.push(q);
    });
    while (people.length < n) {
      const q = {};
      Object.keys(VALS).forEach(k => { q[k] = r() < 0.5 ? norm(order.person, k) : pick(r, VALS[k]); });
      if (matches(q, order.person, order.keys)) { const k = pick(r, order.keys); q[k] = pick(r, VALS[k].filter(v => v !== norm(order.person, k))); }
      people.push(q);
    }
    const out = people.slice(0, Math.max(n, 2));
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  // ---------- Daily shift generator ----------
  const ESCAPES = [
    { cop: true, text: 'Chú công an bám sát! Phía trước là một xe đẩy bán chè và một dây phơi đồ.', props: [{ t: 'Giật dây phơi đồ cho rơi phía sau', ok: true, r: 'Chú dính nguyên bộ đồ ngủ hình gấu. Chú phải dừng lại.' }, { t: 'Lách qua xe chè', r: 'Bị mời ăn thử. Mất 2 phút.' }, { t: 'Giả làm người bán chè', r: 'Chú gọi một ly. Chị không biết nấu chè.' }] },
    { cop: true, text: 'Chú công an phía sau! Bên trái có đàn vịt đang qua đường, bên phải là đống thùng xốp.', props: [{ t: 'Đẩy đổ đống thùng xốp ra sau lưng', ok: true, r: 'Thùng xốp bay khắp đường. Chú phải dừng lại nhặt.' }, { t: 'Chạy xuyên đàn vịt', r: 'Vịt kêu ầm ĩ, chị bị ông chủ vịt chửi 2 phút.' }, { t: 'Bóp còi đuổi vịt', r: 'Vịt không sợ còi. Vịt chỉ sợ ông chủ.' }] },
    { cop: true, text: 'Đường hai ngả: một ngõ có bậc tam cấp, một ngõ rộng thênh thang.', props: [{ t: 'Dắt xe lên bậc tam cấp', ok: true, r: 'Xe chú quá nặng, không lên nổi bậc. Chị thoát.' }, { t: 'Chạy vào ngõ rộng', r: 'Ngõ rộng thì chú cũng vào được. Hơi bị hợp lý.' }, { t: 'Đứng giữa ngã hai suy nghĩ', r: 'Suy nghĩ hơi lâu. Chú tới nơi rồi.' }] },
    { text: 'Ông bán vé số đứng giữa đường, tay cầm xấp vé, mắt nhìn chị đầy hy vọng.', props: [{ t: 'Mua một tờ cho nhanh', ok: true, r: 'Ông tránh đường, còn chúc chị trúng độc đắc.' }, { t: 'Giả vờ không thấy', r: 'Ông đi theo kể chuyện đời. Mất 2 phút.' }, { t: 'Năn nỉ ông tránh ra', r: 'Ông năn nỉ lại chị mua vé. Ông năn nỉ giỏi hơn.' }] },
    { text: 'Cả xóm đang đánh cầu lông giữa hẻm. Quả cầu đang bay.', props: [{ t: 'Đợi quả cầu rơi rồi đi qua', ok: true, r: 'Cả xóm vỗ tay vì chị biết luật. Đi qua nhẹ nhàng.' }, { t: 'Phóng qua giữa trận', r: 'Bị bắt đánh một séc. Thua. Mất 2 phút.' }, { t: 'Bắt quả cầu', r: 'Được mời vào đội. Từ chối mất 2 phút.' }] },
  ];
  const CUSTOMERS = [];
  LEVELS.forEach(l => l.orders.forEach(o => CUSTOMERS.push(o)));
  LEVELS.forEach(l => Object.values(l.offers || {}).forEach(o => CUSTOMERS.push(o)));
  const STREETS = ['Hoa Sữa', 'Me Tây', 'Sao Mai', 'Bờ Kè', 'Hoa Mai', 'Lục Bình', 'Cây Gòn', 'Bàng Lăng'];
  const ROUTES = [['Đường Lớn', 'lon', 'kẹt xe'], ['Hẻm ', 'hem', 'hẹp mà thoáng'], ['Đường ', 'pho', 'bình thường'], ['Chợ ', 'cho', 'đông người'], ['Đường ', 'ngap', 'ngập nhẹ']];
  const MODS = { rain: 'Mưa rào', rush: 'Giờ cao điểm', cop: 'Chú công an trực', liar: 'App chỉ sai đường' };

  function makeDaily(date) {
    const r = rnd('daily' + date);
    const base = pick(r, CUSTOMERS);
    const order = Object.assign({}, base, { id: 'd', keys: base.keys.slice() });
    const nodes = {};
    const mods = [];
    const cop = r() < 0.5; if (cop) mods.push('cop');
    const liarAt = r() < 0.6 ? Math.floor(r() * 2) : -1; if (liarAt >= 0) mods.push('liar');
    if (r() < 0.5) mods.push('rain'); else mods.push('rush');
    let best = 0;
    const hubs = 3;
    const events = [];
    for (let h = 0; h < hubs; h++) {
      const id = 'h' + h;
      const ride = h === 0 ? 2 : 1;
      best += ride;
      const opts = [];
      const n = 2 + (r() < 0.4 ? 1 : 0);
      const costs = [];
      for (let k = 0; k < n; k++) costs.push(2 + Math.floor(r() * 5));
      const evs = [];
      for (let k = 0; k < n; k++) {
        const rt = pick(r, ROUTES), street = pick(r, STREETS);
        const label = rt[0].trim() === 'Đường Lớn' ? 'Đường Lớn' : rt[0] + street;
        let real = costs[k];
        const oid = id + 'o' + k;
        const lie = h === liarAt && k === 0;
        if (lie) {
          real = costs[k] + 5;
          evs.push({ at: 0.4, type: 'talk', who: order.who, text: `A lô chị ơi, ${label} đang bị chặn làm lễ hội đó, đừng đi nha.`, note: `${order.who}: ${label} bị chặn làm lễ hội.`, options: [{ t: 'Ok, cảm ơn em!', r: 'Dạ, chị đi cẩn thận.' }, { t: 'Lễ hội gì vậy em?', r: 'Lễ hội ăn vặt chị ơi, đông lắm.' }] });
        }
        const theme = mods.includes('rain') && rt[1] === 'pho' ? 'ngap' : rt[1];
        nodes[oid] = { theme: lie ? 'dao' : theme, ride: real, density: 0.8, next: h + 1 < hubs ? 'h' + (h + 1) : 'door', lesson: lie ? `${order.who} đã gọi báo ${label} bị chặn.` : undefined };
        opts.push({ label, sub: (lie ? 'App: ' : '') + costs[k] + ' phút · ' + rt[2], to: oid });
      }
      const real = opts.map(o => nodes[o.to].ride);
      best += Math.min(...real);
      if (cop && h === 1) evs.push(Object.assign({ at: 0.7, type: 'escape' }, pick(r, ESCAPES.filter(e => e.cop))));
      if (!cop && h === 1) evs.push(Object.assign({ at: 0.7, type: 'escape' }, pick(r, ESCAPES.filter(e => !e.cop))));
      nodes[id] = { theme: 'pho', ride, density: 0.8, events: evs, fork: { prompt: 'Ngã rẽ ' + (h + 1) + '/' + hubs + '.', options: opts } };
      events.push(...evs);
    }
    nodes.door = { theme: 'pho', ride: 1, density: 0, deliver: 'd' };
    best += 1;
    order.deadline = best + 2 + Math.floor(r() * 2);
    order.place = 'Nhà ' + (2 + Math.floor(r() * 60)) + ', ' + pick(r, STREETS);
    return {
      name: 'Ca hôm nay', daily: date, mods, base: base.who + ' đặt ' + base.item.toLowerCase(),
      start: 17 * 60 + Math.floor(r() * 50), cop, crowd: 6,
      app: 'Ca hôm nay: ' + mods.map(m => MODS[m]).join(' · ') + '.',
      tip: 'Mỗi ngày một ca mới. Giữ chuỗi ngày đi làm để nhận thưởng.',
      orders: [order], nodes: Object.assign({ s: nodes.h0 }, nodes),
      lessons: { late: 'Ca hôm nay hạn sát. Đọc biển ở từng ngã rẽ và để ý các cuộc gọi.', caught: 'Khi bị rượt, chọn món đồ chặn được người phía sau, hoặc lối xe chú không vào được.' },
    };
  }

  const api = { C, CN, VALS, HAT, HAIR, HOLD, norm, describe, LEVELS, outlook, options, accOrders, crowd, makeDaily, MODS, rnd };
  if (typeof module !== 'undefined') module.exports = api; else root.SHIP = api;
})(this);
