{
  const S = window.SHIP;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'shipper.deadline.v2';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPM = 1.35; // real seconds per game minute while riding
  const pad2 = n => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  const dayDiff = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
  const hhmm = m => pad2(Math.floor(m / 60) % 24) + ':' + pad2(Math.floor(m + 1e-6) % 60);

  // ---------- Save / meta ----------
  const SKINS = {
    red: { name: 'Mũ đỏ Giao Lẹ', helmet: '#e5392b', jacket: '#e5392b', box: '#ffc928', price: 0 },
    pink: { name: 'Mũ hồng kẹo', helmet: '#ee7fb0', jacket: '#2f6fd6', box: '#ffc928', price: 60 },
    mint: { name: 'Mũ bạc hà', helmet: '#5fd0b5', jacket: '#2a2a2a', box: '#ffffff', price: 80 },
    rain: { name: 'Áo mưa vàng', helmet: '#2a2a2a', jacket: '#ffd400', box: '#e5392b', streak: 7 },
    gold: { name: 'Xe vàng huyền thoại', helmet: '#ffd400', jacket: '#111111', box: '#ffd400', streak: 30, gold: true },
  };
  const REWARDS = [
    { day: 3, text: '2 ly cà phê sữa đá', give: s => { s.items.coffee += 2; } },
    { day: 7, text: 'Áo mưa vàng', give: s => { if (!s.owned.includes('rain')) s.owned.push('rain'); } },
    { day: 14, text: '3 lượt gọi khách', give: s => { s.items.call += 3; } },
    { day: 21, text: '150đ tiền tip', give: s => { s.tips += 150; } },
    { day: 30, text: 'Xe vàng huyền thoại', give: s => { if (!s.owned.includes('gold')) s.owned.push('gold'); } },
  ];
  const RANKS = [[0, 'Shipper tập sự'], [6, 'Shipper chăm chỉ'], [12, 'Shipper lành nghề'], [18, 'Shipper thần tốc'], [30, 'Huyền thoại khu phố']];
  const FATES = [
    { id: 'farm', r: 'late', t: 'Về quê nuôi gà', d: 'App khóa tài khoản 3 ngày. Chị về quê nuôi gà. Gà gáy còn đúng giờ hơn chị.' },
    { id: 'tiktok', r: 'late', t: 'TikToker bất đắc dĩ', d: 'Chị lập kênh "Một ngày trễ đơn của tôi". 2 lượt xem, 1 là mẹ.' },
    { id: 'milk', r: 'late', t: 'Tự xử luôn món hàng', d: 'Khách hủy đơn. Chị ngồi lề đường ăn luôn, thấy đời cũng ngọt, 50% đường.' },
    { id: 'jobless', r: 'late', t: 'Thất nghiệp có kế hoạch', d: 'Bị cho nghỉ việc. Chị nộp CV làm MC dự báo thời tiết vì quá giỏi nói câu "sắp tới rồi".' },
    { id: 'bike', r: 'caught', t: 'Đi giao bằng xe đạp', d: 'Xe bị giữ 7 ngày. Chị mượn xe đạp giỏ hoa của cháu, đạp tiếp.' },
    { id: 'athlete', r: 'caught', t: 'Vào đội điền kinh phường', d: 'Chú công an thấy chị chạy nhanh quá, mời vào đội điền kinh. Chị huy chương bạc, chú vàng.' },
    { id: 'class', r: 'caught', t: 'Học sinh gương mẫu', d: 'Học lớp an toàn giao thông 4 tiếng, được giấy khen "Chạy đúng làn".' },
    { id: 'rich', r: 'wrong', t: 'Phú bà bao nuôi', d: 'Người nhận nhầm là phú bà. Bà thấy chị dễ thương, đề nghị bao nuôi. Game over, nhưng sang chảnh.' },
    { id: 'adopt', r: 'wrong', t: 'Được nhận làm con nuôi', d: 'Cô chú nhận nhầm đơn quý chị quá, nhận luôn làm con nuôi. Chị có thêm 3 anh chị và 1 con chó.' },
    { id: 'wedding', r: 'wrong', t: 'Bị gả luôn', d: 'Nhà kia tưởng món chị giao là sính lễ. Tuần sau đám cưới, chị vẫn chưa biết chú rể tên gì.' },
    { id: 'viral', r: 'wrong', t: 'Lên báo mạng', d: '"Shipper giao nhầm, cả xóm cãi nhau 3 ngày". 2 triệu lượt xem, 0 đồng tiền tip.' },
    { id: 'dog', r: 'wrong', t: 'Chó nhận hàng', d: 'Con chó ra nhận rồi chạy mất với món ăn. Nó giờ là khách quen 5 sao.' },
  ];
  const fresh = () => ({ stars: [], tips: 0, items: { coffee: 1, call: 1 }, skin: 'red', owned: ['red'], met: {}, streak: { last: '', count: 0, best: 0 }, daily: {}, claimed: [], days: 0, fates: {} });
  let save = fresh();
  function load(data) {
    let d = data;
    if (!d) try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
    if (d && typeof d === 'object') save = Object.assign(fresh(), d, { items: Object.assign(fresh().items, d.items || {}), streak: Object.assign(fresh().streak, d.streak || {}) });
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage blocked */ } }
  const storyDone = () => save.stars.filter(Boolean).length;
  const unlocked = () => Math.min(S.LEVELS.length, storyDone() + 1);
  const totalStars = () => save.stars.reduce((a, b) => a + (b || 0), 0) + Object.keys(save.daily).length;
  const streakAlive = () => save.streak.last && dayDiff(save.streak.last, today()) <= 1;
  const skin = () => SKINS[save.skin] || SKINS.red;

  // ---------- Audio ----------
  let ac = null;
  function beep(f, d = 0.07, type = 'square', vol = 0.035) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f; g.gain.value = vol;
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
      o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
    } catch (e) { /* no audio */ }
  }

  // ---------- People (SVG, used in sheets) ----------
  function personSVG(p) {
    const shirt = S.C[p.shirt] || p.shirt || '#888', hairC = '#2b1d16';
    let hair = '';
    if (p.hair === 'long') hair = `<path d="M15 30 Q14 12 30 12 Q46 12 45 30 L47 50 Q40 46 40 34 L20 34 Q20 46 13 50 Z" fill="${hairC}"/>`;
    else if (p.hair !== 'bald') hair = `<path d="M17 27 Q17 13 30 13 Q43 13 43 27 Q38 19 30 19 Q22 19 17 27Z" fill="${hairC}"/>`;
    else hair = `<path d="M22 19 Q26 16 30 17" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>`;
    let hat = '';
    if (p.hat === 'cap') hat = `<path d="M16 24 Q16 11 30 11 Q44 11 44 24 Z" fill="#2f3a4a"/><rect x="38" y="21" width="16" height="4" rx="2" fill="#2f3a4a"/>`;
    if (p.hat === 'nonla') hat = `<path d="M4 24 L30 3 L56 24 Q30 28 4 24Z" fill="#e8d49a" stroke="#b89c55" stroke-width="1.5"/>`;
    if (p.hat === 'helmet') hat = `<path d="M14 27 Q14 9 30 9 Q46 9 46 27 Z" fill="#2f6fd6"/><rect x="14" y="24" width="32" height="4" rx="2" fill="#1d4a99"/>`;
    if (p.hat === 'cop') hat = `<path d="M14 27 Q14 9 30 9 Q46 9 46 27 Z" fill="#4a5a2e"/><rect x="14" y="21" width="32" height="5" fill="#c33"/>`;
    if (p.hat === 'phones') hat = `<path d="M15 30 Q15 9 30 9 Q45 9 45 30" stroke="#222" stroke-width="4" fill="none"/><rect x="10" y="25" width="8" height="12" rx="3" fill="#e5392b"/><rect x="42" y="25" width="8" height="12" rx="3" fill="#e5392b"/>`;
    if (p.hat === 'curlers') hat = CURL.map((c, i) => { const a = Math.PI * (1.05 + i * 0.9 / (CURL.length - 1)) ; const x = 30 + Math.cos(a) * 16, y = 27 + Math.sin(a) * 16; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${c}" stroke="rgba(0,0,0,.3)" stroke-width="1.2"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2" fill="rgba(0,0,0,.25)"/>`; }).join('');
    const glasses = p.glasses ? `<g stroke="#222" stroke-width="2" fill="rgba(255,255,255,.35)"><circle cx="24.5" cy="29" r="4.5"/><circle cx="35.5" cy="29" r="4.5"/><path d="M29 29 H31"/></g>` : '';
    let hold = '';
    if (p.hold === 'phone') hold = `<rect x="42" y="50" width="9" height="15" rx="2" fill="#222"/><rect x="43.5" y="52" width="6" height="10" fill="#7fd3ff"/>`;
    if (p.hold === 'dog') hold = `<ellipse cx="44" cy="62" rx="12" ry="9" fill="#b07a45"/><circle cx="52" cy="54" r="6" fill="#b07a45"/><path d="M50 48 l-3 -6 l6 3z M56 50 l3 -6 l1 7z" fill="#7a5028"/><circle cx="54" cy="54" r="1.3" fill="#111"/>`;
    if (p.hold === 'cat') hold = `<ellipse cx="44" cy="62" rx="11" ry="9" fill="#9aa0a8"/><circle cx="50" cy="54" r="6" fill="#9aa0a8"/><path d="M45 50 l1 -7 l4 5z M51 49 l4 -6 l0 7z" fill="#9aa0a8"/><circle cx="52" cy="54" r="1.2" fill="#111"/>`;
    if (p.hold === 'cup') hold = `<path d="M42 52 h10 l-2 14 h-6z" fill="#8a5a2b"/><rect x="41" y="50" width="12" height="3" rx="1" fill="#eee"/>`;
    return `<svg viewBox="0 0 60 76" aria-hidden="true"><rect x="10" y="44" width="40" height="34" rx="13" fill="${shirt}" stroke="rgba(0,0,0,.15)"/><rect x="26" y="38" width="8" height="8" fill="#e3b48c"/>${p.hair === 'long' ? hair : ''}<circle cx="30" cy="28" r="13" fill="#f1c7a0"/>${p.hair !== 'long' ? hair : ''}<circle cx="25" cy="29" r="1.6" fill="#222"/><circle cx="35" cy="29" r="1.6" fill="#222"/><path d="M26 35 Q30 38 34 35" stroke="#a0522d" stroke-width="1.6" fill="none"/>${glasses}${hat}${hold}</svg>`;
  }
  const COP = { shirt: '#5b6b3a', hat: 'cop', hair: 'short' };
  const CURL = ['#ee7fb0', '#f2c230', '#a0522d', '#d24bd2', '#f2c230', '#ee7fb0', '#a0522d', '#d24bd2', '#f2c230'];

  // ---------- Game state ----------
  let G = null;
  const cv = $('cv'), ctx = cv.getContext('2d');
  let cw = 360, ch = 500;
  const node = () => G.lv.nodes[G.node];
  const orderOf = id => G.lv.orders.find(o => o.id === id) || (G.lv.offers || {})[id];
  const placeOf = o => (G.moved[o.id] && o.newPlace ? o.newPlace : o.place);
  const descOf = o => o.keys.map(k => S.describe(o.person, k)).join(', ');
  const pending = () => G.accepted.filter(id => !G.done.includes(id));
  const metKey = o => o.who + '|' + o.item;
  let escTimer = 0, crowdTimer = 0;

  function levelOf(meta) {
    if (meta.mode === 'daily') return S.makeDaily(meta.date);
    return JSON.parse(JSON.stringify(S.LEVELS[meta.idx]));
  }

  function startLevel(meta) {
    clearTimers();
    const lv = levelOf(meta);
    G = {
      lv, meta, node: 's', p: 0, clock: 0, nodeClock0: 0, nodePen: 0, done: [], accepted: lv.orders.map(o => o.id), moved: {}, notes: [],
      strikes: 0, copOn: false, copBack: 0, evIdx: 0, visited: ['s'], hits: 0, earned: 0, coffee: 0,
      status: 'phone', lane: 1, laneX: 1, tilt: 0, obstacles: [], stun: 0, checkpoints: [], floats: [], scroll: 0, fadeAt: 0,
      seed: meta.mode === 'daily' ? meta.date : 'L' + meta.idx, attempt: (G && G.meta && G.meta.idx === meta.idx && G.meta.mode === meta.mode ? G.attempt + 1 : 0),
    };
    genObstacles();
    G.out = G.out0 = outlookNow();
    show('game');
    $('lvNo').textContent = meta.mode === 'daily' ? 'Ca hôm nay · ' + meta.date.split('-').reverse().join('/') : 'Màn ' + (meta.idx + 1) + '/' + S.LEVELS.length;
    $('lvName').textContent = meta.mode === 'daily' ? lv.base : lv.name;
    resize(); hud();
    openPhone(true);
  }

  function outlookNow() {
    return S.outlook(G.lv, { node: G.node, left: (1 - G.p) * node().ride, clock: G.clock, done: G.done, accepted: G.accepted });
  }
  function refreshOutlook() {
    const was = G.out;
    G.out = outlookNow();
    if (!G.out && was && G.status !== 'lost' && G.status !== 'won') { toast('Không còn đường nào kịp giờ nữa rồi!'); beep(90, 0.4, 'sawtooth', 0.05); }
    hud();
  }

  // ---------- Obstacles ----------
  const POOL = { pho: ['pothole', 'chicken', 'cone', 'dog', 'cart'], lon: ['car', 'car', 'pothole', 'cone'], hem: ['chicken', 'dog', 'basket', 'pothole'], dao: ['sand', 'cone', 'pothole', 'sand'], ngap: ['puddle', 'puddle', 'pothole', 'duck'], cho: ['basket', 'auntie', 'chicken', 'cart'] };
  const HIT = { pothole: 'Ổ gà! Xóc muốn rớt cả thùng hàng.', chicken: 'Con gà nhìn chị đầy khinh bỉ.', cone: 'Đụng cọc giao thông. Cọc không sao, chị thì có.', dog: 'Con chó không thèm dậy. Chị phải đi vòng.', cart: 'Suýt tông xe đẩy. Cô bán hàng mắng 1 phút.', car: 'Kẹt cứng sau ô tô. Bóp còi cũng vô ích.', sand: 'Lún cát! Dắt bộ 1 phút.', puddle: 'Ướt từ đầu tới chân.', duck: 'Con vịt bơi ngang. Chị nhường.', basket: 'Đá đổ rổ rau. Nhặt lại 1 phút.', auntie: 'Cô vé số chặn đường mời mua. Chị mua 1 tờ.' };
  function genObstacles() {
    const n0 = node(), r = S.rnd(G.seed + G.node + G.visited.length + ':' + G.attempt);
    const n = Math.round(n0.ride * (n0.density || 0) * 0.85);
    const gap = Math.max(0.07, 0.9 / (n0.ride * SPM));
    const evAt = (n0.events || []).map(e => e.at);
    const pool = POOL[n0.theme] || POOL.pho;
    const obs = [];
    for (let tries = 0; obs.length < n && tries < 120; tries++) {
      const p = 0.12 + r() * 0.76;
      if (obs.some(o => Math.abs(o.p - p) < gap) || evAt.some(a => Math.abs(a - p) < gap * 0.8)) continue;
      obs.push({ p, lane: Math.floor(r() * 3), type: pool[Math.floor(r() * pool.length)], seed: r() });
    }
    G.obstacles = obs;
    // vehicles that suddenly come up from behind, aimed at the lane you are in
    const dens = { lon: 0.55, pho: 0.35, ngap: 0.3, dao: 0.2, cho: 0.2, hem: 0.15 }[n0.theme] || 0.3;
    const nr = Math.round(n0.ride * dens);
    const rear = [];
    for (let tries = 0; rear.length < nr && tries < 60; tries++) {
      const p = 0.1 + r() * 0.7;
      if (rear.some(o => Math.abs(o.p - p) < gap * 1.5) || evAt.some(a => Math.abs(a - p) < gap)) continue;
      rear.push({ p, state: 'wait', type: n0.theme === 'hem' || r() < 0.55 ? 'moto' : 'car', c: Math.floor(r() * 4) });
    }
    G.rear = rear;
  }

  function genRearOnly() { const keep = G.obstacles; genObstacles(); G.obstacles = keep; G.rear = (G.rear || []).filter(v => v.p > G.p); }

  // ---------- Main loop ----------
  let last = performance.now();
  function tick() {
    requestAnimationFrame(tick);
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!G || !$('game').classList.contains('on')) return;
    update(dt, now);
    draw(now);
  }
  requestAnimationFrame(tick);

  const unitU = () => cw / 9;
  const speed = () => unitU() * 3.4;
  const nodeLen = () => node().ride * SPM * speed();

  function update(dt, now) {
    G.laneX += (G.lane - G.laneX) * Math.min(1, dt * 14);
    G.tilt += ((G.lane - G.laneX) * 0.35 - G.tilt) * Math.min(1, dt * 12);
    if (G.status !== 'ride' || now < G.stun) return;
    const n0 = node();
    const np = Math.min(1, G.p + dt / (n0.ride * SPM));
    const adv = (np - G.p) * n0.ride;
    G.p = np; G.clock += adv; G.scroll += adv * SPM * speed();
    checkHits(now);
    updateRear(dt, now);
    if (G.status !== 'ride' || checkLate()) return;
    const evs = n0.events || [];
    if (G.evIdx < evs.length && G.p >= evs[G.evIdx].at) { fireEvent(G.evIdx); return; }
    if (G.p >= 1) arrive();
    hudClock();
  }

  function checkHits(now) {
    const L = nodeLen(), u = unitU(), py = G.p * L;
    for (const ob of G.obstacles) {
      if (ob.hit || ob.passed) continue;
      const d = ob.p * L - py;
      if (d < -u * 0.45) { ob.passed = true; continue; }
      if (Math.abs(d) < u * 0.32 && Math.abs(G.laneX - ob.lane) < 0.5) {
        ob.hit = true; G.hits++; G.stun = now + 420;
        penalty(1, '+1 phút');
        toast(HIT[ob.type] || 'Ui da!');
        beep(140, 0.12, 'sawtooth', 0.04);
        if (!reduce) shake();
      }
    }
  }

  const REAR_HIT = { moto: ['Thanh niên phóng nhanh quẹt ngang, còn quay lại xin lỗi.', 'Xe máy lạng lách vượt mặt. Chị giật mình phanh gấp.'], car: ['Ô tô bóp còi inh ỏi, chị lảo đảo tấp lề.', 'Xe hơi lấn làn, chị phải né lên lề.'] };
  function updateRear(dt, now) {
    const u = unitU(), py = ch * 0.66;
    for (const v of G.rear || []) {
      if (v.state === 'wait' && G.p >= v.p) { v.state = 'warn'; v.lane = G.lane; v.t0 = now; beep(v.type === 'car' ? 330 : 520, 0.18, 'square', 0.04); setTimeout(() => beep(v.type === 'car' ? 330 : 520, 0.18, 'square', 0.04), 220); }
      else if (v.state === 'warn' && now - v.t0 > 1000) { v.state = 'go'; v.y = ch + u * 1.2; }
      else if (v.state === 'go') {
        v.y -= dt * u * 8;
        if (!v.checked && Math.abs(v.y - py) < u * 0.55) {
          v.checked = true;
          if (Math.abs(G.laneX - v.lane) < 0.55) {
            G.hits++; G.stun = now + 450; penalty(1, '+1 phút');
            const lines = REAR_HIT[v.type]; toast(lines[Math.floor(v.c / 2) % lines.length]);
            beep(140, 0.15, 'sawtooth', 0.05); if (!reduce) shake();
          } else G.floats.push({ text: 'Né đẹp!', at: now, color: '#7CFC9A' });
        }
        if (v.y < -u * 2) v.state = 'done';
      }
    }
  }
  function drawRear(px, py, u, roadL, roadR, now) {
    for (const v of G.rear || []) {
      const x = laneX(v.lane ?? 1, roadL, roadR);
      if (v.state === 'warn') {
        const on = Math.floor((now - v.t0) / 120) % 2 === 0;
        ctx.fillStyle = on ? '#e5392b' : '#ff8a7f';
        ctx.beginPath(); ctx.moveTo(x, ch - u * 1.25); ctx.lineTo(x + u * 0.45, ch - u * 0.45); ctx.lineTo(x - u * 0.45, ch - u * 0.45); ctx.closePath(); ctx.fill();
        txt('!', x, ch - u * 0.72, u * 0.5, '#fff');
        txt(v.type === 'car' ? 'Ô tô phía sau!' : 'Xe phía sau!', x, ch - u * 1.5, Math.max(11, u * 0.3), '#fff');
      }
      if (v.state === 'go') {
        if (v.type === 'moto') drawRider(x, v.y, u, { jacket: ['#2f6fd6', '#2a2a2a', '#2e9e4f', '#f08a24'][v.c], helmet: ['#f2c230', '#fff', '#e5392b', '#2f6fd6'][v.c], box: null, plain: true, tilt: 0 }, now);
        else {
          const c = ['#f4f1ea', '#2a2a2a', '#e5392b', '#2f6fd6'][v.c];
          ell(x + 3, v.y + 6, u * 0.42, u * 0.75, 'rgba(0,0,0,.25)');
          ctx.fillStyle = c; rr(x - u * 0.38, v.y - u * 0.7, u * 0.76, u * 1.4, u * 0.2); ctx.fill();
          ctx.fillStyle = '#9fc6e6'; rr(x - u * 0.28, v.y - u * 0.5, u * 0.56, u * 0.3, 5); ctx.fill(); rr(x - u * 0.28, v.y + u * 0.25, u * 0.56, u * 0.24, 5); ctx.fill();
          circ(x - u * 0.26, v.y - u * 0.66, u * 0.07, '#fff6c2'); circ(x + u * 0.26, v.y - u * 0.66, u * 0.07, '#fff6c2');
        }
      }
    }
  }

  function penalty(min, text, color = '#ff6b5b') {
    G.clock += min; G.nodePen += min;
    G.floats.push({ text, at: performance.now(), color });
    refreshOutlook();
  }

  function checkLate() {
    const late = pending().find(id => G.clock > orderOf(id).deadline + 1e-6);
    if (late) { lose('late', { id: late }); return true; }
    return false;
  }

  function setLane(d) {
    if (!G || G.status !== 'ride') return;
    const nl = Math.max(0, Math.min(2, G.lane + d));
    if (nl !== G.lane) { G.lane = nl; beep(600, 0.03, 'triangle', 0.02); }
  }

  // ---------- Flow: events, arrivals, forks ----------
  function checkpoint(kind) {
    G.checkpoints.push({ kind, st: JSON.parse(JSON.stringify({ node: G.node, p: G.p, clock: G.clock, nodeClock0: G.nodeClock0, nodePen: G.nodePen, done: G.done, accepted: G.accepted, moved: G.moved, notes: G.notes, strikes: G.strikes, copOn: G.copOn, evIdx: G.evIdx, visited: G.visited, hits: G.hits, earned: G.earned, obstacles: G.obstacles })) });
  }
  function restore() {
    const cp = G.checkpoints.pop();
    if (!cp) return startLevel(G.meta);
    clearTimers();
    Object.assign(G, JSON.parse(JSON.stringify(cp.st)));
    G.obstacles.forEach(o => { if (o.p > G.p) { o.hit = false; o.passed = false; } });
    genRearOnly();
    G.out = outlookNow(); G.fadeAt = performance.now();
    hideSheet(); hud();
    if (cp.kind === 'fork') { G.status = 'fork'; forkSheet(); }
    else { G.status = 'ride'; }
  }

  function fireEvent(idx) {
    const ev = node().events[idx];
    if (ev.type === 'offer') checkpoint('event');
    G.evIdx = idx + 1;
    G.status = 'event';
    if (ev.cop) G.copOn = true;
    if (ev.type === 'talk') talkSheet(ev);
    else if (ev.type === 'escape') escapeSheet(ev);
    else if (ev.type === 'offer') offerSheet(ev);
  }

  function arrive() {
    const n0 = node();
    G.clock = G.nodeClock0 + n0.ride + G.nodePen;
    if (checkLate()) return;
    if (n0.deliver && G.accepted.includes(n0.deliver) && !G.done.includes(n0.deliver)) return deliverScene(n0.deliver);
    afterArrive();
  }
  function afterArrive() {
    if (!pending().length) return win();
    const n0 = node();
    if (!n0.fork && n0.next) return enter(n0.next);
    checkpoint('fork');
    G.status = 'fork';
    forkSheet();
  }
  function enter(id) {
    G.node = id; G.p = 0; G.evIdx = 0; G.nodeClock0 = G.clock; G.nodePen = 0; G.visited.push(id);
    genObstacles(); G.fadeAt = performance.now();
    if (node().enter) toast(node().enter);
    refreshOutlook();
    G.status = 'ride';
    beep(300, 0.08, 'triangle'); setTimeout(() => beep(450, 0.08, 'triangle'), 70);
  }

  // ---------- Sheets ----------
  function panel(html) { $('panel').innerHTML = html; $('sheet').classList.add('on'); $('panel').scrollTop = 0; }
  function hideSheet() { $('sheet').classList.remove('on'); }
  function clearTimers() { clearTimeout(escTimer); clearTimeout(crowdTimer); }
  $('sheet').addEventListener('click', e => {
    const a = e.target.closest('[data-act]');
    if (a) actions[a.dataset.act](a.dataset);
    else if (e.target.closest('[data-close]')) hideSheet();
  });
  const timerBar = s => `<div class="timer"><i style="animation:shrink ${s}s linear forwards"></i></div><style>@keyframes shrink{to{transform:scaleX(0)}}</style>`;

  function avatarFor(who, cop) {
    if (cop) return personSVG(COP);
    const o = [...G.lv.orders, ...Object.values(G.lv.offers || {})].find(x => x.who === who);
    return personSVG(o ? o.person : { shirt: 'white', hair: 'long' });
  }

  function talkSheet(ev) {
    G.curEv = ev;
    beep(1200, 0.05, 'sine'); setTimeout(() => beep(1200, 0.05, 'sine'), 120);
    panel(`<p style="margin:0;color:var(--mute);font-size:13px">Cuộc gọi đến</p>
      <div class="call">${avatarFor(ev.who, ev.cop)}<div class="bub"><b>${esc(ev.who)}</b>${esc(ev.text)}</div></div>
      ${ev.options.map((o, i) => `<button class="opt" data-act="say" data-i="${i}"><b style="font:600 15px 'Be Vietnam Pro'">${esc(o.t)}</b></button>`).join('')}`);
  }
  function offerSheet(ev) {
    const o = G.lv.offers[ev.order];
    G.curEv = ev;
    beep(880, 0.06, 'square'); setTimeout(() => beep(1320, 0.08, 'square'), 90);
    panel(`<p style="margin:0;color:var(--red);font-weight:700">Giao Lẹ · Đơn mới gần bạn</p><h2>${esc(o.item)}</h2>
      <div class="call">${personSVG(o.person)}<div><p style="margin:0"><strong>${esc(o.who)}</strong> · ${esc(o.place)}</p><p style="margin:4px 0">Hạn <strong>${hhmm(G.lv.start + o.deadline)}</strong> (còn ${Math.floor(o.deadline - G.clock)} phút) · Tip <strong>${o.tip}đ</strong></p><p class="quote" style="margin:0">${esc(ev.text)}</p></div></div>
      <div class="row"><button class="btn alt" data-act="decline">Bỏ qua</button><button class="btn" data-act="accept">Nhận đơn</button></div>`);
  }
  function escapeSheet(ev) {
    G.curEv = ev;
    const secs = 6;
    beep(220, 0.2, 'sawtooth', 0.05);
    panel(`<h2>${ev.cop ? 'Bị rượt!' : 'Chặn đường!'}</h2><p>${esc(ev.text)}</p>${timerBar(secs)}<p style="margin:0;font-size:13px;color:var(--mute)">Chọn nhanh, ${secs} giây!</p>
      ${ev.props.map((o, i) => `<button class="opt" data-act="prop" data-i="${i}"><b style="font:600 16px 'Be Vietnam Pro'">${esc(o.t)}</b></button>`).join('')}`);
    escTimer = setTimeout(() => resolveEscape(-1), secs * 1000);
  }
  function resolveEscape(i) {
    clearTimeout(escTimer);
    const ev = G.curEv;
    const o = i >= 0 ? ev.props[i] : { t: 'Đứng hình', r: 'Chị đứng hình suy nghĩ. Hơi lâu.' };
    if (o.ok) {
      if (ev.cop) G.copBack = performance.now() + 6000;
      beep(660, 0.08, 'triangle'); setTimeout(() => beep(990, 0.12, 'triangle'), 90);
      panel(`<h2>Thoát rồi!</h2><div class="me">${esc(o.t)}</div><p>${esc(o.r)}</p><button class="btn" data-act="resume">Chạy tiếp</button>`);
      return;
    }
    penalty(2, '+2 phút');
    if (ev.cop) G.strikes++;
    if (ev.cop && G.strikes >= 2) { lose('caught', { text: o.r }); return; }
    if (G.status === 'lost') return;
    panel(`<h2>Toang một chút...</h2><div class="me">${esc(o.t)}</div><p>${esc(o.r)}</p><p><strong>+2 phút</strong>${ev.cop ? ` · Chú công an áp sát (${G.strikes}/2). Sai thêm lần nữa là bị túm.` : ''}</p><button class="btn" data-act="resume">Chạy tiếp</button>`);
  }

  function forkSheet() {
    const ops = S.options(G.lv, node(), G);
    const f = node().fork;
    panel(`<h2>${esc(f.prompt)}</h2><p style="margin:4px 0 0;font-size:14px;color:var(--mute)">Bây giờ ${hhmm(G.lv.start + G.clock)}. ${pending().map(id => { const o = orderOf(id); return esc(o.item) + ': hạn ' + hhmm(G.lv.start + o.deadline); }).join(' · ')}</p>
      ${ops.map(o => `<button class="opt" data-act="go" data-to="${esc(o.to)}"><b>${esc(o.label)}</b><small>${esc(o.sub)}</small></button>`).join('')}
      <button class="btn alt" data-act="app">Mở app xem đơn và ghi chú</button>`);
  }

  function deliverScene(id) {
    const o = orderOf(id);
    G.status = 'deliver';
    G.curOrder = id;
    if (!G.lv.crowd) {
      panel(`<p style="margin:0;color:var(--mute);font-size:13px">Tới nơi · ${esc(placeOf(o))}</p>
        <div class="call">${personSVG(o.person)}<div class="bub"><b>${esc(o.who)}</b>Em ơi! Đây nè, đây nè!</div></div>
        <button class="opt" data-act="hand" data-i="0"><b style="font:600 15px 'Be Vietnam Pro'">Dạ ${esc(o.item.toLowerCase())} của ${esc(o.who.split(' ')[0].toLowerCase())} đây, chúc ngon miệng!</b></button>
        <button class="opt" data-act="hand" data-i="1"><b style="font:600 15px 'Be Vietnam Pro'">Cho em xin 5 sao nha!</b></button>`);
      return;
    }
    const n = G.lv.crowd;
    G.crowd = S.crowd(o, n, G.seed + id + G.attempt + G.clock);
    const secs = 5 + Math.round(n * 0.6);
    panel(`<p style="margin:0;color:var(--mute);font-size:13px">Tới nơi · ${esc(placeOf(o))} · đông quá!</p>
      <h2 style="font-size:24px">Ai là ${esc(o.who)}?</h2><p style="margin:4px 0"><strong>${esc(descOf(o))}</strong></p>${timerBar(secs)}
      <div class="people">${G.crowd.map((p, i) => `<button class="person" data-act="pick" data-i="${i}" aria-label="Người ${i + 1}">${personSVG(p)}</button>`).join('')}</div>
      <button class="btn alt" data-act="callc">Gọi khách vẫy tay (còn ${save.items.call})</button>`);
    crowdTimer = setTimeout(() => lose('late', { wait: true, id }), secs * 1000);
  }

  const HAND_R = ['Cảm ơn em nha! Đây, tip thêm cho em.', '5 sao! Kèm thêm 1 trái tim. Đi cẩn thận nha.'];
  function delivered(id, line) {
    clearTimeout(crowdTimer);
    const o = orderOf(id);
    G.done.push(id);
    const tip = o.tip || 10;
    G.earned += tip;
    save.met[metKey(o)] = 1; persist();
    G.floats.push({ text: 'Đã giao!', at: performance.now(), color: '#7CFC9A' });
    beep(660, 0.08, 'triangle'); setTimeout(() => beep(990, 0.12, 'triangle'), 90);
    refreshOutlook();
    panel(`<div class="call">${personSVG(o.person)}<div class="bub"><b>${esc(o.who)}</b>${esc(line || o.line)}</div></div><p>Đã giao <strong>${esc(o.item)}</strong> lúc ${hhmm(G.lv.start + G.clock)}. Tip +${tip}đ.</p>
      <button class="btn" data-act="next">${pending().length ? 'Chạy tiếp' : 'Xong ca!'}</button>`);
  }

  // ---------- Win / lose ----------
  const LOSE_TITLE = { late: 'Trễ hạn rồi!', caught: 'Bị chú công an túm!', wrong: 'Giao nhầm người!' };
  const LOSE_QUOTE = {
    late: ['Khách: "Thôi em ăn luôn đi."', 'Khách đã đánh giá 1 sao: "Ship từ kiếp trước."', 'Khách: "Em đặt món khác rồi nha chị."'],
    caught: ['Chú công an: "Món này của ai? Chú giữ làm tang vật."', 'Chú công an: "Chạy đâu cho thoát, chú vô địch điền kinh phường."'],
  };
  function lessonFor(k, info) {
    if (k === 'wrong') {
      const o = orderOf(info.id), p = info.person;
      const diff = o.keys.filter(key => S.norm(p, key) !== S.norm(o.person, key));
      return 'Người nhận: ' + diff.map(key => S.describe(o.person, key)).join(', ') + '. Người bạn chọn: ' + diff.map(key => S.describe(p, key)).join(', ') + '. Dò từng chi tiết trong đơn trước khi đưa.';
    }
    if (k === 'late' && info.wait) return 'Khách đứng chờ mà không ai đưa hàng nên bỏ vào nhà. Đọc mô tả rồi dò từng người: ' + descOf(orderOf(info.id)) + '.';
    for (const id of G.accepted) {
      const ev = Object.values(G.lv.nodes).flatMap(n => n.events || []).find(e => e.type === 'offer' && e.order === id && e.lesson);
      if (ev) return ev.lesson;
    }
    for (let i = G.visited.length - 1; i >= 0; i--) { const n = G.lv.nodes[G.visited[i]]; if (n.lesson) return n.lesson; }
    if (k === 'late' && G.hits >= 2) return `Bạn đụng ${G.hits} lần, mỗi lần mất 1 phút. Gạt trái phải sớm khi thấy đồ trên đường.`;
    return (G.lv.lessons && G.lv.lessons[k]) || 'Cộng thử số phút ở từng ngã rẽ, giao đơn hạn sớm trước.';
  }
  function lose(k, info = {}) {
    if (!G || G.status === 'lost' || G.status === 'won') return;
    clearTimers();
    G.status = 'lost';
    beep(160, 0.25, 'sawtooth', 0.05); setTimeout(() => beep(110, 0.35, 'sawtooth', 0.05), 180);
    if (!reduce) shake();
    const pool = FATES.filter(f => f.r === k), fr = pool.filter(f => !save.fates[f.id]);
    const cand = fr.length ? fr : pool;
    const fate = cand[(G.attempt + G.hits + (G.meta.idx || 0)) % cand.length];
    const isNew = !save.fates[fate.id];
    save.fates[fate.id] = 1; persist();
    let quote = info.text || (k === 'wrong' ? 'Người nhận nhầm: "Ủa của tui hả? Thôi cũng được!"' : LOSE_QUOTE[k][G.attempt % LOSE_QUOTE[k].length]);
    hud();
    setTimeout(() => {
      if (!G || G.status !== 'lost') return;
      panel(`<h2>${LOSE_TITLE[k]}</h2><p class="quote">${esc(quote)}</p>
        <div class="fate"><span class="stamp">${isNew ? 'Kết cục mới' : 'Kết cục'} · ${Object.keys(save.fates).length}/${FATES.length}</span><b>${esc(fate.t)}</b>${esc(fate.d)}</div>
        <div class="lesson"><b>Bài học rút ra</b>${esc(lessonFor(k, info))}</div>
        ${G.checkpoints.length ? '<button class="btn" data-act="back">Quay lại lựa chọn gần nhất</button>' : ''}
        <div class="row"><button class="btn alt" data-act="restart">Chơi lại từ đầu</button><button class="btn alt" data-act="home">Về nhà</button></div>`);
    }, 400);
  }

  const REVIEWS = {
    3: ['5 sao! Chị chạy như phim hành động.', '5 sao, kèm tip và một lời cầu hôn.', '5 sao! Tới trước cả lúc em bấm đặt.'],
    2: ['4 sao, nhanh mà hơi run tay.', '4 sao, đồ còn nguyên, tim em thì không.'],
    1: ['3 sao, kịp giờ là được rồi, thở đi chị.', '3 sao. Kịp, nhưng em già thêm 2 tuổi.'],
  };
  function win() {
    G.status = 'won';
    clearTimers();
    const best = G.out0 ? G.out0.end : G.clock;
    const t = Math.round(G.clock * 10) / 10;
    const stars = t <= best + 0.05 ? 3 : t <= best + 2.05 ? 2 : 1;
    let tip = G.earned + stars * 5, extra = '';
    if (G.meta.mode === 'story') save.stars[G.meta.idx] = Math.max(save.stars[G.meta.idx] || 0, stars);
    else {
      const d = G.meta.date, first = !save.daily[d];
      save.daily[d] = Math.max(save.daily[d] || 0, stars);
      if (first) {
        tip += 20;
        const st = save.streak;
        if (st.last && dayDiff(st.last, d) === 1) st.count++;
        else if (st.last !== d) { st.count = 1; save.claimed = []; }
        st.last = d; st.best = Math.max(st.best, st.count); save.days++;
        const got = REWARDS.filter(r => r.day <= st.count && !save.claimed.includes(r.day));
        got.forEach(r => { r.give(save); save.claimed.push(r.day); });
        extra = `<div class="lesson" style="background:#ffe1dc"><b style="color:var(--red)">Chuỗi ${st.count} ngày đi làm</b>${got.length ? 'Thưởng chuỗi: ' + got.map(r => esc(r.text)).join(', ') + '. ' : ''}Mai quay lại để giữ chuỗi.</div>`;
      }
    }
    save.tips += tip; persist();
    beep(523, 0.1, 'triangle'); setTimeout(() => beep(659, 0.1, 'triangle'), 110); setTimeout(() => beep(784, 0.2, 'triangle'), 220);
    const next = G.meta.mode === 'story' && G.meta.idx + 1 < S.LEVELS.length;
    const rv = REVIEWS[stars][G.attempt % REVIEWS[stars].length];
    hud();
    panel(`<h2>Xong ca!</h2><div class="stars">${[1, 2, 3].map(i => (i <= stars ? '★' : '<span class="off">★</span>')).join('')}</div>
      <p>Xong lúc <strong>${hhmm(G.lv.start + G.clock)}</strong>. Cách nhanh nhất mất ${best} phút, bạn mất ${t} phút${G.hits ? ', đụng ' + G.hits + ' lần' : ''}.</p>
      <p class="quote">Khách: "${esc(rv)}"</p><p>Tiền tip: <strong>+${tip}đ</strong></p>${extra}
      ${stars < 3 ? `<div class="lesson"><b>Còn nhanh hơn được</b>Có cách chỉ mất ${best} phút: chọn đường tốt nhất, né hết đồ trên đường, thoát rượt ngay lần đầu.</div>` : ''}
      ${next ? '<button class="btn" data-act="nextlv">Màn tiếp theo</button>' : ''}
      <div class="row"><button class="btn alt" data-act="restart">Chơi lại</button><button class="btn alt" data-act="home">Về nhà</button></div>`);
  }

  // ---------- Actions ----------
  const actions = {
    say: d => {
      const ev = G.curEv, o = ev.options[+d.i];
      if (ev.note && !G.notes.includes(ev.note)) G.notes.push(ev.note);
      if (ev.moveOrder) G.moved[ev.moveOrder] = true;
      hud();
      panel(`<div class="call">${avatarFor(ev.who, ev.cop)}<div class="bub"><b>${esc(ev.who)}</b>${esc(ev.text)}</div></div><div class="me">${esc(o.t)}</div>
        <div class="call" style="margin-top:8px">${avatarFor(ev.who, ev.cop)}<div class="bub">${esc(o.r)}</div></div>
        ${ev.note ? '<p style="font-size:13px;color:#2f6fd6;font-weight:700">Đã lưu vào Ghi chú trong app.</p>' : ''}${ev.moveOrder ? '<p style="font-size:13px;color:var(--red);font-weight:700">Địa chỉ giao đã đổi trong app.</p>' : ''}
        <button class="btn" data-act="resume">Chạy tiếp</button>`);
    },
    resume: () => { hideSheet(); if (G.status === 'event') G.status = 'ride'; },
    accept: () => { G.accepted.push(G.curEv.order); refreshOutlook(); toast('Đã nhận đơn ' + G.lv.offers[G.curEv.order].item + '.'); actions.resume(); },
    decline: () => { toast('Đã bỏ qua. Rating giảm nhẹ, không sao.'); actions.resume(); },
    prop: d => resolveEscape(+d.i),
    go: d => { hideSheet(); enter(d.to); },
    app: () => openPhone(false),
    hand: d => delivered(G.curOrder, HAND_R[+d.i]),
    pick: d => {
      const p = G.crowd[+d.i];
      const o = orderOf(G.curOrder);
      if (o.keys.every(k => S.norm(p, k) === S.norm(o.person, k))) delivered(G.curOrder);
      else lose('wrong', { id: G.curOrder, person: p });
    },
    callc: () => {
      if (save.items.call < 1) return toast('Hết lượt gọi. Mua thêm ở Tiệm đồ.');
      save.items.call--; persist();
      const o = orderOf(G.curOrder);
      const i = G.crowd.findIndex(p => o.keys.every(k => S.norm(p, k) === S.norm(o.person, k)));
      document.querySelectorAll('.person')[i]?.classList.add('ring');
      toast(o.who + ': "Em nè, em đang vẫy tay!"');
    },
    next: () => { hideSheet(); afterArrive(); },
    back: () => restore(),
    restart: () => { hideSheet(); startLevel(G.meta); },
    nextlv: () => { hideSheet(); startLevel({ mode: 'story', idx: G.meta.idx + 1 }); },
    home: () => goHome(),
    level: d => { hideSheet(); startLevel({ mode: 'story', idx: +d.i }); },
    daily: () => { hideSheet(); startLevel({ mode: 'daily', date: today() }); },
    buy: d => {
      const k = d.k;
      if (k === 'coffee' || k === 'call') {
        const price = k === 'coffee' ? 30 : 20;
        if (save.tips < price) return toast('Chưa đủ tiền tip. Giao thêm vài đơn nhé.');
        save.tips -= price; save.items[k]++; persist(); shopSheet(); return;
      }
      const sk = SKINS[k];
      if (save.owned.includes(k)) { save.skin = k; persist(); shopSheet(); return; }
      if (sk.streak) return toast('Đạt chuỗi ' + sk.streak + ' ngày Ca hôm nay để nhận.');
      if (save.tips < sk.price) return toast('Chưa đủ tiền tip.');
      save.tips -= sk.price; save.owned.push(k); save.skin = k; persist(); shopSheet();
    },
  };

  // ---------- Phone (delivery app) ----------
  let phoneTab = 'orders', phoneIntro = false;
  function openPhone(intro) {
    if (!intro && !['ride', 'fork'].includes(G.status)) return;
    phoneIntro = intro;
    G.prevStatus = intro ? 'ride' : G.status;
    G.status = 'phone';
    phoneTab = 'orders';
    renderPhone();
    const ph = $('phone');
    ph.classList.add('on', 'out'); void ph.offsetWidth; ph.classList.remove('out');
    beep(900, 0.05, 'sine');
  }
  function renderPhone() {
    const lv = G.lv;
    const ids = G.accepted;
    const cards = ids.map(id => {
      const o = orderOf(id), done = G.done.includes(id), left = Math.floor(o.deadline - G.clock);
      const place = G.moved[id] && o.newPlace ? `<span class="old">${esc(o.place)}</span><br><span class="new">${esc(o.newPlace)}</span>` : esc(o.place);
      return `<div class="oc${done ? ' done' : ''}">${personSVG(o.person)}<div><b>${esc(o.item)}</b><p>${esc(o.who)} · ${place}</p><p>Nhận dạng: ${esc(descOf(o))}</p><p class="quote">"${esc(o.note)}"</p><p class="dl">${done ? 'Đã giao' : 'Hạn ' + hhmm(lv.start + o.deadline) + ' · còn ' + left + ' phút'}</p></div></div>`;
    }).join('');
    const notes = G.notes.length ? G.notes.map(n => `<div class="note">${esc(n)}</div>`).join('') : '<p style="color:var(--mute);font-size:14px">Chưa có ghi chú. Những gì khách dặn qua điện thoại sẽ được lưu ở đây.</p>';
    $('scr').innerHTML = `<div class="sbar"><span>${hhmm(lv.start + G.clock)}</span><i></i><span>${G.earned + save.tips}đ</span></div>
      <div class="ahead"><h3>Giao Lẹ</h3><small>Tài xế: Chị Tư · ${esc(lv.name)}</small></div>
      <div class="tabs"><button class="${phoneTab === 'orders' ? 'on' : ''}" data-tab="orders">Đơn đang giao (${pending().length})</button><button class="${phoneTab === 'notes' ? 'on' : ''}" data-tab="notes">Ghi chú (${G.notes.length})</button></div>
      <div class="feed">${phoneIntro ? `<div class="senior"><b>Tin nhắn từ tiền bối</b>${esc(lv.app)} ${esc(lv.tip)}</div>` : ''}${phoneTab === 'orders' ? cards : notes}</div>
      <button class="pbtn" id="pClose">${phoneIntro ? 'Nhận đơn · tắt app, nổ máy!' : 'Tắt app'}</button>`;
  }
  $('phone').addEventListener('click', e => {
    const t = e.target.closest('[data-tab]');
    if (t) { phoneTab = t.dataset.tab; renderPhone(); return; }
    if (e.target.closest('#pClose')) closePhone();
  });
  function closePhone() {
    const ph = $('phone');
    ph.classList.add('out');
    setTimeout(() => { ph.classList.remove('on'); }, 300);
    G.status = G.prevStatus || 'ride';
    G.fadeAt = performance.now();
    beep(500, 0.06, 'triangle');
    if (phoneIntro) toast('Gạt ◀ ▶ hoặc chạm hai bên màn hình để đổi làn.');
  }

  // ---------- HUD ----------
  function hud() {
    if (!G) return;
    hudClock();
    $('chips').innerHTML = G.accepted.map(id => {
      const o = orderOf(id), done = G.done.includes(id), left = Math.floor(o.deadline - G.clock + 1e-6);
      return `<div class="chip${done ? ' done' : left <= 3 ? ' hot' : ''}"><b>${esc(o.item)}</b><span>${esc(placeOf(o))}</span><em>${done ? 'Đã giao' : 'còn ' + Math.max(0, left) + ' phút'}</em></div>`;
    }).join('');
    $('coffeeN').textContent = '−2 phút · ' + save.items.coffee;
    $('doom').classList.toggle('on', !G.out && !['lost', 'won'].includes(G.status) && G.checkpoints.length > 0);
  }
  let lastMin = -1;
  function hudClock() {
    const m = Math.floor(G.clock + 1e-6);
    if (m === lastMin && G.status === 'ride') return;
    lastMin = m;
    $('clock').textContent = hhmm(G.lv.start + G.clock);
    document.querySelectorAll('.chip em').forEach((el, i) => {
      const id = G.accepted[i]; if (!id) return;
      const o = orderOf(id), done = G.done.includes(id), left = Math.floor(o.deadline - G.clock + 1e-6);
      el.textContent = done ? 'Đã giao' : 'còn ' + Math.max(0, left) + ' phút';
      el.parentElement.classList.toggle('hot', !done && left <= 3);
    });
  }

  // ---------- Drawing ----------
  function resize() {
    const r = $('wrap').getBoundingClientRect();
    cw = Math.max(200, r.width); ch = Math.max(200, r.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cw * dpr; cv.height = ch * dpr;
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const ro = new ResizeObserver(() => { if (G) resize(); });
  ro.observe($('wrap'));

  const THEMES = {
    pho: { l: 2.2, r: 6.8, sw: 0.6, road: 'pave' },
    lon: { l: 1.6, r: 7.4, sw: 0.5, road: 'asphalt' },
    hem: { l: 3, r: 6, sw: 0, road: 'stone' },
    dao: { l: 2.2, r: 6.8, sw: 0.6, road: 'dirt' },
    ngap: { l: 2.2, r: 6.8, sw: 0.6, road: 'pave', water: true },
    cho: { l: 2.4, r: 6.6, sw: 0.7, road: 'pave', market: true },
  };
  const AWN = [['#e5392b', '#fff1de'], ['#f2c230', '#fff6dc'], ['#2e9e4f', '#eaf6e4'], ['#2f6fd6', '#e8effc'], ['#ee7fb0', '#fff1f6']];
  const ROOF = ['#d9644a', '#e0a040', '#7a9a5e', '#5a82b4', '#b56d93', '#c9b79c'];
  const SIGNS = ['PHỞ', 'CƠM TẤM', 'TẠP HÓA', 'CÀ PHÊ', 'BÁNH MÌ', 'SỬA XE', 'TRÀ SỮA', 'TIỆM NET', 'BÚN BÒ', 'HỦ TIẾU'];
  const hsh = (a, b, c = 0) => { let h = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };

  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  function circ(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, 7); ctx.fill(); }
  function ell(x, y, rx, ry, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 7); ctx.fill(); }
  function txt(t, x, y, size, color, weight = 800, align = 'center') { ctx.fillStyle = color; ctx.font = `${weight} ${size}px "Baloo 2", sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y); }

  function draw(now) {
    const n0 = node(), th = THEMES[n0.theme] || THEMES.pho;
    const u = unitU(), py = ch * 0.66;
    const L = nodeLen(), pw = G.p * L;
    const roadL = th.l * u, roadR = th.r * u;
    const sc = G.scroll;
    ctx.fillStyle = '#8f857a'; ctx.fillRect(0, 0, cw, ch);
    // rows of road + sidewalk
    const r0 = Math.floor((sc - (ch - py)) / u) - 1, r1 = Math.ceil((sc + py) / u) + 1;
    for (let r = r0; r <= r1; r++) {
      const y = py - ((r + 1) * u - sc);
      drawRoadRow(th, r, y, u, roadL, roadR, now);
    }
    // side buildings, blocks of 3 rows
    for (let b = Math.floor(r0 / 3) - 1; b <= Math.ceil(r1 / 3) + 1; b++) for (let s = 0; s < 2; s++) drawBlock(th, n0.theme, b, s, py, sc, u, roadL, roadR, now);
    // end of node scenery (crossing or destination)
    const endY = py - (L - pw) - u * 1.1;
    if (endY > -u * 4 && endY < ch + u) drawEnd(n0, endY, u, roadL, roadR, th, now);
    // obstacles
    for (const ob of G.obstacles) {
      const y = py - (ob.p * L - pw);
      if (y < -u || y > ch + u || ob.hit) continue;
      drawOb(ob, laneX(ob.lane, roadL, roadR), y, u, now);
    }
    if (th.water) { ctx.fillStyle = 'rgba(80,160,230,.28)'; ctx.fillRect(roadL, 0, roadR - roadL, ch); }
    // cop behind
    const px = laneXf(G.laneX, roadL, roadR);
    if (G.copOn && G.status !== 'won') {
      const back = G.copBack > now ? 4.5 : 2.6 - G.strikes * 0.8;
      G.copY = G.copY == null ? back : G.copY + (back - G.copY) * 0.05;
      G.copX = G.copX == null ? px : G.copX + (px - G.copX) * 0.04;
      drawRider(G.copX, py + u * G.copY, u, { cop: true, tilt: 0 }, now);
    }
    // player
    const stunned = now < G.stun;
    const bob = G.status === 'ride' && !stunned ? Math.sin(now / 70) * 1.2 : 0;
    const sk = skin();
    drawRider(px + (stunned ? Math.sin(now / 25) * 3 : 0), py + bob, u, { jacket: sk.jacket, helmet: sk.helmet, box: sk.box, gold: sk.gold, tilt: G.tilt }, now);
    // exhaust puffs
    if (G.status === 'ride' && !reduce) for (let k = 0; k < 3; k++) { const t = ((now / 400) + k / 3) % 1; circ(px - u * 0.15 + Math.sin(k * 3) * 4, py + u * 0.62 + t * u * 0.8, u * (0.05 + t * 0.12), `rgba(230,230,230,${0.5 * (1 - t)})`); }
    // vehicles coming up from behind
    drawRear(px, py, u, roadL, roadR, now);
    if (th.water && !reduce) drawRain(now);
    // fade on node change
    const f = 1 - (now - G.fadeAt) / 350;
    if (f > 0) { ctx.fillStyle = `rgba(20,22,26,${f * 0.7})`; ctx.fillRect(0, 0, cw, ch); }
    // floats
    G.floats = G.floats.filter(fl => now - fl.at < 1100);
    G.floats.forEach(fl => {
      const t = (now - fl.at) / 1100;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = 4; ctx.strokeStyle = '#111'; ctx.font = `800 ${u * 0.55}px "Baloo 2", sans-serif`; ctx.textAlign = 'center';
      ctx.strokeText(fl.text, px, py - u * 1.1 - t * u); txt(fl.text, px, py - u * 1.1 - t * u, u * 0.55, fl.color);
      ctx.globalAlpha = 1;
    });
  }
  const laneX = (i, l, r) => l + (i + 0.5) * (r - l) / 3;
  const laneXf = (f, l, r) => l + (f + 0.5) * (r - l) / 3;

  function drawRoadRow(th, r, y, u, l, rgt, now) {
    // sidewalks
    if (th.sw) {
      ctx.fillStyle = '#d9cfbe';
      ctx.fillRect(l - th.sw * u, y, th.sw * u, u + 1); ctx.fillRect(rgt, y, th.sw * u, u + 1);
      ctx.fillStyle = '#bfb3a0'; ctx.fillRect(l - th.sw * u, y + u - 2, th.sw * u, 2); ctx.fillRect(rgt, y + u - 2, th.sw * u, 2);
      ctx.fillStyle = '#9e9484'; ctx.fillRect(l - 3, y, 3, u + 1); ctx.fillRect(rgt, y, 3, u + 1);
    }
    const w = rgt - l;
    if (th.road === 'pave') {
      ctx.fillStyle = '#3c4890'; ctx.fillRect(l, y, w, u + 1);
      const n = 5, tw = w / n;
      for (let c = 0; c < n; c++) {
        ctx.fillStyle = (hsh(r, c) % 7 === 0) ? '#5664b4' : '#4f5eae';
        rr(l + c * tw + 1.5, y + 1.5, tw - 3, u - 3, 5); ctx.fill();
        if (hsh(r, c, 9) % 23 === 0) { ctx.fillStyle = '#5a5f6b'; rr(l + c * tw + tw * 0.2, y + u * 0.2, tw * 0.6, u * 0.6, 4); ctx.fill(); ctx.strokeStyle = '#3d414a'; ctx.lineWidth = 1.5; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(l + c * tw + tw * 0.2, y + u * (0.2 + k * 0.15)); ctx.lineTo(l + c * tw + tw * 0.8, y + u * (0.2 + k * 0.15)); ctx.stroke(); } }
      }
    } else if (th.road === 'asphalt') {
      ctx.fillStyle = '#4a4e57'; ctx.fillRect(l, y, w, u + 1);
      ctx.fillStyle = '#e8e2d0';
      if (r % 2 === 0) for (let k = 1; k < 3; k++) ctx.fillRect(l + k * w / 3 - 2, y + u * 0.15, 4, u * 0.7);
      ctx.fillStyle = '#f2c230'; ctx.fillRect(l + 4, y, 3, u + 1); ctx.fillRect(rgt - 7, y, 3, u + 1);
    } else if (th.road === 'stone') {
      ctx.fillStyle = '#c9b993'; ctx.fillRect(l, y, w, u + 1);
      ctx.fillStyle = '#f1e6cc';
      const n = 6, tw = w / n;
      for (let c = 0; c < n; c++) for (let k = 0; k < 2; k++) { rr(l + c * tw + 1, y + k * u / 2 + 1, tw - 2, u / 2 - 2, 3); ctx.fill(); }
    } else if (th.road === 'dirt') {
      ctx.fillStyle = '#b9895a'; ctx.fillRect(l, y, w, u + 1);
      for (let k = 0; k < 5; k++) { const h = hsh(r, k, 3); circ(l + (h % 1000) / 1000 * w, y + ((h >>> 10) % 100) / 100 * u, 2 + h % 3, '#9a6e44'); }
      if (r % 3 === 0) { // barriers
        [l + 2, rgt - u * 0.5 - 2].forEach(x => { ctx.fillStyle = '#f08a24'; rr(x, y + u * 0.2, u * 0.5, u * 0.6, 3); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x, y + u * 0.42, u * 0.5, u * 0.14); });
      }
    }
  }

  function drawBlock(th, theme, b, s, py, sc, u, l, rgt, now) {
    const y = py - ((b * 3 + 3) * u - sc), hgt = u * 3;
    if (y > ch || y + hgt < 0) return;
    const h = hsh(b, s, theme.length * 7);
    const x0 = s === 0 ? 0 : rgt + th.sw * u, x1 = s === 0 ? l - th.sw * u : cw;
    const w = x1 - x0;
    const roof = ROOF[h % ROOF.length];
    if (theme === 'hem') {
      // close-packed houses with doors facing the alley
      ctx.fillStyle = roof; rr(x0 + 1, y + 2, w - 2, hgt - 4, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 1;
      for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x0 + 2, y + k * hgt / 6); ctx.lineTo(x1 - 2, y + k * hgt / 6); ctx.stroke(); }
      const fx = s === 0 ? x1 - u * 0.35 : x0;
      ctx.fillStyle = '#efe2c6'; ctx.fillRect(fx, y + 2, u * 0.35, hgt - 4);
      ctx.fillStyle = ['#6b8f5e', '#2f6fd6', '#b56d93', '#8a5a2b'][h % 4]; rr(fx + u * 0.05, y + u * 0.9, u * 0.25, u * 1.1, 3); ctx.fill();
      if (h % 3 === 0) { const lx = s === 0 ? x1 - u * 0.2 : x0 + u * 0.2; circ(lx, y + u * 0.4, u * 0.13, '#e5392b'); ctx.fillStyle = '#f2c230'; ctx.fillRect(lx - 2, y + u * 0.52, 4, u * 0.1); }
      if (h % 4 === 1) { circ(s === 0 ? x1 - u * 0.6 : x0 + u * 0.6, y + u * 2.4, u * 0.2, '#3f9a45'); circ(s === 0 ? x1 - u * 0.5 : x0 + u * 0.5, y + u * 2.3, u * 0.15, '#5cc463'); }
      if (s === 0 && h % 5 === 2) drawLaundry(y + u * 1.4, l, rgt, u, h);
      if (h % 6 === 0) { circ(x0 + w * 0.45, y + u * 1.4, u * 0.28, '#c9ced6'); circ(x0 + w * 0.45, y + u * 1.4, u * 0.18, '#e9ecf0'); }
      return;
    }
    // shop: roof, water tank, awning on street side, sign
    ctx.fillStyle = roof; rr(x0 + 2, y + 2, w - 4, hgt - 4, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 1;
    for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x0 + 3, y + k * hgt / 6); ctx.lineTo(x1 - 3, y + k * hgt / 6); ctx.stroke(); }
    if (h % 3 === 0) { circ(x0 + w * 0.4, y + u * 0.8, u * 0.26, '#c9ced6'); circ(x0 + w * 0.4, y + u * 0.8, u * 0.16, '#eef0f3'); }
    if (h % 4 === 1) { ctx.fillStyle = '#e9ecf0'; rr(x0 + w * 0.25, y + u * 2.1, u * 0.4, u * 0.3, 3); ctx.fill(); }
    const [a1, a2] = AWN[(h >>> 4) % AWN.length], aw = Math.min(u * 0.5, w * 0.4);
    const ax = s === 0 ? x1 - aw : x0;
    for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? a2 : a1; ctx.fillRect(ax, y + 4 + k * (hgt - 8) / 8, aw, (hgt - 8) / 8 + 0.5); }
    ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.fillRect(s === 0 ? ax - 3 : ax + aw, y + 4, 3, hgt - 8);
    // sign
    const sign = SIGNS[(h >>> 7) % SIGNS.length];
    ctx.save(); ctx.translate(s === 0 ? x0 + (w - aw) / 2 : x0 + aw + (w - aw) / 2, y + hgt / 2); ctx.rotate(s === 0 ? -Math.PI / 2 : Math.PI / 2);
    ctx.fillStyle = '#fff'; rr(-u * 0.9, -u * 0.2, u * 1.8, u * 0.4, 4); ctx.fill();
    txt(sign, 0, 1, Math.max(9, u * 0.26), '#1c1d21'); ctx.restore();
    // sidewalk props, one per row
    if (th.sw) for (let k = 0; k < 3; k++) {
      const hh = hsh(b * 3 + k, s, 5), sx = s === 0 ? l - th.sw * u / 2 : rgt + th.sw * u / 2, sy = y + k * u + u / 2;
      const kind = theme === 'cho' ? ['umbrella', 'basket', 'umbrella', 'stool'][hh % 4] : ['none', 'pot', 'stool', 'scooter', 'person', 'none', 'lamp'][hh % 7];
      drawProp(kind, sx, sy, u, hh, now);
    }
  }

  function drawLaundry(y, l, r, u, h) {
    ctx.strokeStyle = '#555'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(l - 4, y); ctx.quadraticCurveTo((l + r) / 2, y + 8, r + 4, y); ctx.stroke();
    const cols = ['#e5392b', '#2f6fd6', '#f2c230', '#ee7fb0', '#fff', '#2e9e4f'];
    for (let k = 0; k < 6; k++) { const x = l + (k + 0.5) * (r - l) / 6, yy = y + Math.sin((k + 0.5) / 6 * Math.PI) * 6; ctx.fillStyle = cols[(h + k) % cols.length]; rr(x - u * 0.13, yy, u * 0.26, u * 0.32, 3); ctx.fill(); }
  }

  function drawProp(kind, x, y, u, h, now) {
    if (kind === 'pot') { ctx.fillStyle = '#e9e4da'; rr(x - u * 0.15, y, u * 0.3, u * 0.18, 3); ctx.fill(); circ(x - u * 0.08, y - u * 0.02, u * 0.12, '#3f9a45'); circ(x + u * 0.08, y - u * 0.04, u * 0.12, '#4fb355'); circ(x, y - u * 0.13, u * 0.12, '#5cc463'); }
    if (kind === 'stool') { [[-0.14, '#e5392b'], [0.14, '#2f6fd6']].forEach(([o, c]) => { ctx.fillStyle = c; rr(x + o * u - u * 0.1, y - u * 0.08, u * 0.2, u * 0.16, 3); ctx.fill(); }); ctx.fillStyle = '#e5392b'; rr(x - u * 0.16, y - u * 0.42, u * 0.32, u * 0.22, 3); ctx.fill(); }
    if (kind === 'scooter') { ctx.save(); ctx.translate(x, y); ctx.rotate(0.3); ctx.fillStyle = ['#e5392b', '#f4f1ea', '#2b2f36'][h % 3]; rr(-u * 0.13, -u * 0.38, u * 0.26, u * 0.76, u * 0.12); ctx.fill(); ctx.fillStyle = '#1c1d21'; rr(-u * 0.08, -u * 0.08, u * 0.16, u * 0.3, u * 0.06); ctx.fill(); ctx.restore(); }
    if (kind === 'person') drawChibi(x, y, u * 0.75, { shirt: S.VALS.shirt[h % 8], hat: S.VALS.hat[(h >>> 3) % 5], hair: S.VALS.hair[(h >>> 6) % 3] }, now);
    if (kind === 'lamp') { circ(x, y, u * 0.08, '#555'); circ(x, y - u * 0.05, u * 0.16, 'rgba(255,220,120,.35)'); circ(x, y - u * 0.05, u * 0.07, '#ffe9a6'); }
    if (kind === 'umbrella') { const c = AWN[h % AWN.length]; for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? c[1] : c[0]; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, u * 0.42, k * Math.PI / 4, (k + 1) * Math.PI / 4); ctx.fill(); } }
    if (kind === 'basket') { circ(x, y, u * 0.22, '#9a6a3c'); circ(x - u * 0.06, y - u * 0.04, u * 0.08, ['#3f9a45', '#f08a24', '#e5392b'][h % 3]); circ(x + u * 0.07, y + u * 0.02, u * 0.08, ['#5cc463', '#f2c230', '#ee7fb0'][h % 3]); }
  }

  function drawChibi(x, y, s, p, now) {
    const bob = reduce ? 0 : Math.sin(now / 300 + x) * s * 0.02;
    y += bob;
    ell(x, y + s * 0.32, s * 0.22, s * 0.06, 'rgba(0,0,0,.2)');
    const shirt = S.C[p.shirt] || p.shirt || '#888';
    ctx.fillStyle = shirt; rr(x - s * 0.17, y, s * 0.34, s * 0.3, s * 0.1); ctx.fill();
    if (p.hair === 'long') { ctx.fillStyle = '#2b1d16'; rr(x - s * 0.19, y - s * 0.2, s * 0.38, s * 0.3, s * 0.1); ctx.fill(); }
    circ(x, y - s * 0.12, s * 0.17, '#f1c7a0');
    if (p.hair !== 'bald') { ctx.fillStyle = '#2b1d16'; ctx.beginPath(); ctx.arc(x, y - s * 0.14, s * 0.17, Math.PI, 0); ctx.fill(); }
    circ(x - s * 0.06, y - s * 0.1, s * 0.025, '#222'); circ(x + s * 0.06, y - s * 0.1, s * 0.025, '#222');
    if (p.hat === 'nonla') { ctx.fillStyle = '#e8d49a'; ctx.beginPath(); ctx.moveTo(x - s * 0.32, y - s * 0.2); ctx.lineTo(x, y - s * 0.44); ctx.lineTo(x + s * 0.32, y - s * 0.2); ctx.closePath(); ctx.fill(); }
    if (p.hat === 'cap') { ctx.fillStyle = '#2f3a4a'; ctx.beginPath(); ctx.arc(x, y - s * 0.16, s * 0.18, Math.PI, 0); ctx.fill(); ctx.fillRect(x, y - s * 0.18, s * 0.26, s * 0.05); }
    if (p.hat === 'helmet') { ctx.fillStyle = '#2f6fd6'; ctx.beginPath(); ctx.arc(x, y - s * 0.14, s * 0.2, Math.PI, 0); ctx.fill(); }
    if (p.hat === 'phones') { ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - s * 0.12, s * 0.2, Math.PI, 0); ctx.stroke(); }
    if (p.hat === 'curlers') CURL.forEach((c, i) => { const a = Math.PI * (1.05 + i * 0.9 / (CURL.length - 1)); circ(x + Math.cos(a) * s * 0.2, y - s * 0.13 + Math.sin(a) * s * 0.2, s * 0.06, c); });
  }

  function drawEnd(n0, y, u, l, r, th, now) {
    if (n0.fork || n0.next) {
      // crossing street
      const top = y - u * 2.2;
      ctx.fillStyle = '#3c4890'; ctx.fillRect(0, top, cw, u * 2.2);
      ctx.fillStyle = '#4f5eae'; for (let c = 0; c < 12; c++) { rr(c * cw / 12 + 1.5, top + 1.5, cw / 12 - 3, u * 1.1 - 3, 5); ctx.fill(); rr(c * cw / 12 + 1.5, top + u * 1.1 + 1.5, cw / 12 - 3, u * 1.1 - 3, 5); ctx.fill(); }
      ctx.fillStyle = '#f4f1ea'; for (let k = 0; k < 7; k++) ctx.fillRect(l + k * (r - l) / 7 + 4, y - u * 0.05, (r - l) / 7 - 8, u * 0.28);
      if (n0.fork) {
        const ops = S.options(G.lv, n0, G);
        const spots = [[l - u * 0.2, '◀', 'right'], [r + u * 0.2, '▶', 'left'], [(l + r) / 2, '▲', 'center']];
        ops.slice(0, 3).forEach((o, i) => {
          const [sx, arrow] = spots[i];
          const label = o.label.length > 14 ? o.label.slice(0, 13) + '…' : o.label;
          ctx.font = `800 ${Math.max(10, u * 0.3)}px "Baloo 2", sans-serif`;
          const tw = Math.min(cw * 0.42, ctx.measureText(arrow + ' ' + label).width + 14);
          const bx = Math.max(4, Math.min(cw - tw - 4, sx - tw / 2)), by = top - u * (i === 2 ? 1.05 : 0.6);
          ctx.fillStyle = '#555'; ctx.fillRect(bx + tw / 2 - 2, by + u * 0.5, 4, u * 0.45);
          ctx.fillStyle = '#1f5fbf'; rr(bx, by, tw, u * 0.52, 6); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
          txt(arrow + ' ' + label, bx + tw / 2, by + u * 0.27, Math.max(10, u * 0.3), '#fff');
        });
      }
      return;
    }
    if (n0.deliver) {
      const o = orderOf(n0.deliver);
      const top = y - u * 2.6;
      ctx.fillStyle = '#d9cfbe'; ctx.fillRect(0, top + u * 1.6, cw, u * 1.1);
      ctx.fillStyle = '#f08a24'; rr(l - u * 0.3, top, r - l + u * 0.6, u * 1.6, 6); ctx.fill();
      for (let k = 0; k < 10; k++) { ctx.fillStyle = k % 2 ? '#fff' : '#e5392b'; ctx.fillRect(l - u * 0.3 + k * (r - l + u * 0.6) / 10, top + u * 1.25, (r - l + u * 0.6) / 10 + 0.5, u * 0.35); }
      ctx.fillStyle = '#3b2a1e'; rr((l + r) / 2 - u * 0.4, top + u * 0.4, u * 0.8, u * 0.85, 4); ctx.fill();
      const place = placeOf(o);
      ctx.font = `800 ${Math.max(10, u * 0.3)}px "Baloo 2", sans-serif`;
      const tw = Math.min(cw - 10, ctx.measureText(place).width + 16);
      ctx.fillStyle = '#fff'; rr(cw / 2 - tw / 2, top - u * 0.45, tw, u * 0.5, 6); ctx.fill();
      txt(place, cw / 2, top - u * 0.2, Math.max(10, u * 0.3), '#1c1d21');
      const crowdN = G.lv.crowd ? 5 : 1;
      for (let k = 0; k < crowdN; k++) {
        const p = k === 0 && !G.lv.crowd ? o.person : { shirt: S.VALS.shirt[(k * 3 + 1) % 8], hat: S.VALS.hat[k % 5], hair: S.VALS.hair[k % 3] };
        drawChibi((l + r) / 2 + (k - (crowdN - 1) / 2) * u * 0.7, top + u * 2.05, u * 0.8, p, now);
      }
    }
  }

  function drawOb(ob, x, y, u, now) {
    const t = ob.type;
    if (t === 'pothole') { ell(x, y, u * 0.36, u * 0.22, '#2a2d36'); ell(x - u * 0.04, y - u * 0.03, u * 0.26, u * 0.14, '#1b1d23'); }
    if (t === 'chicken') { const wob = reduce ? 0 : Math.sin(now / 120 + ob.seed * 9) * u * 0.12; x += wob; ell(x, y, u * 0.2, u * 0.16, '#fff'); circ(x + u * 0.14, y - u * 0.12, u * 0.09, '#fff'); ctx.fillStyle = '#e5392b'; ctx.fillRect(x + u * 0.12, y - u * 0.26, u * 0.06, u * 0.07); ctx.fillStyle = '#f08a24'; ctx.beginPath(); ctx.moveTo(x + u * 0.22, y - u * 0.13); ctx.lineTo(x + u * 0.3, y - u * 0.1); ctx.lineTo(x + u * 0.22, y - u * 0.07); ctx.fill(); }
    if (t === 'cone') { ctx.fillStyle = '#333'; rr(x - u * 0.2, y + u * 0.08, u * 0.4, u * 0.08, 2); ctx.fill(); ctx.fillStyle = '#f08a24'; ctx.beginPath(); ctx.moveTo(x - u * 0.16, y + u * 0.1); ctx.lineTo(x, y - u * 0.3); ctx.lineTo(x + u * 0.16, y + u * 0.1); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x - u * 0.09, y - u * 0.08, u * 0.18, u * 0.06); }
    if (t === 'dog') { ell(x, y, u * 0.3, u * 0.17, '#b07a45'); circ(x + u * 0.26, y - u * 0.05, u * 0.13, '#b07a45'); ell(x + u * 0.3, y - u * 0.16, u * 0.05, u * 0.08, '#7a5028'); txt('z', x + u * 0.45, y - u * 0.35 - (now / 400 % 1) * u * 0.2, u * 0.3, '#fff'); }
    if (t === 'cart') { ctx.fillStyle = '#9a6a3c'; rr(x - u * 0.34, y - u * 0.22, u * 0.68, u * 0.44, 4); ctx.fill(); for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#fff' : '#2e9e4f'; ctx.fillRect(x - u * 0.38 + k * u * 0.127, y - u * 0.34, u * 0.127, u * 0.18); } circ(x - u * 0.2, y + u * 0.24, u * 0.06, '#222'); circ(x + u * 0.2, y + u * 0.24, u * 0.06, '#222'); }
    if (t === 'car') { const c = ['#e5392b', '#f4f1ea', '#2f6fd6', '#f2c230'][Math.floor(ob.seed * 4)]; ctx.fillStyle = c; rr(x - u * 0.32, y - u * 0.55, u * 0.64, u * 1.1, u * 0.16); ctx.fill(); ctx.fillStyle = '#9fc6e6'; rr(x - u * 0.24, y - u * 0.4, u * 0.48, u * 0.25, 4); ctx.fill(); rr(x - u * 0.24, y + u * 0.2, u * 0.48, u * 0.2, 4); ctx.fill(); if ((now / 300) % 2 < 1) { circ(x - u * 0.24, y + u * 0.52, u * 0.06, '#ff3b2f'); circ(x + u * 0.24, y + u * 0.52, u * 0.06, '#ff3b2f'); } }
    if (t === 'sand') { ell(x, y, u * 0.4, u * 0.26, '#d9b27a'); ell(x - u * 0.06, y - u * 0.06, u * 0.24, u * 0.14, '#e8c48e'); }
    if (t === 'puddle') { ell(x, y, u * 0.42, u * 0.26, '#2f7fc6'); ell(x, y, u * 0.32, u * 0.18, '#5aa7e8'); const ph = (now / 600 + ob.seed) % 1; ctx.strokeStyle = `rgba(255,255,255,${1 - ph})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, u * (0.08 + ph * 0.25), u * (0.05 + ph * 0.15), 0, 0, 7); ctx.stroke(); }
    if (t === 'duck') { ell(x, y + u * 0.05, u * 0.32, u * 0.18, 'rgba(90,167,232,.7)'); ell(x, y, u * 0.16, u * 0.12, '#f2c230'); circ(x + u * 0.12, y - u * 0.1, u * 0.08, '#f2c230'); ctx.fillStyle = '#f08a24'; ctx.fillRect(x + u * 0.18, y - u * 0.11, u * 0.08, u * 0.04); }
    if (t === 'basket') { circ(x, y, u * 0.26, '#9a6a3c'); circ(x - u * 0.08, y - u * 0.05, u * 0.1, '#3f9a45'); circ(x + u * 0.08, y + u * 0.03, u * 0.1, '#5cc463'); circ(x, y + u * 0.1, u * 0.08, '#e5392b'); }
    if (t === 'auntie') { drawChibi(x, y, u * 0.9, { shirt: 'blue', hat: 'nonla', hair: 'long' }, now); ctx.fillStyle = '#fff'; rr(x + u * 0.15, y, u * 0.2, u * 0.14, 2); ctx.fill(); ctx.fillStyle = '#e5392b'; ctx.fillRect(x + u * 0.17, y + u * 0.03, u * 0.16, u * 0.03); }
  }

  // rider seen from behind: big round helmet, cargo box, mirrors
  function drawRider(x, y, u, o, now) {
    const s = u * 1.2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ell(0, s * 0.46, s * 0.32, s * 0.09, 'rgba(0,0,0,.25)');
    ctx.fillStyle = '#1b1b1b'; rr(-s * 0.07, s * 0.2, s * 0.14, s * 0.28, s * 0.05); ctx.fill();
    ctx.fillStyle = o.cop ? '#f4f4f4' : '#e5392b'; rr(-s * 0.2, s * 0.04, s * 0.4, s * 0.3, s * 0.12); ctx.fill();
    ctx.fillStyle = '#ff5a4f'; rr(-s * 0.08, s * 0.26, s * 0.16, s * 0.05, 2); ctx.fill();
    ctx.fillStyle = '#f4f1ea'; rr(-s * 0.1, s * 0.33, s * 0.2, s * 0.08, 2); ctx.fill();
    ctx.fillStyle = '#222'; ctx.fillRect(-s * 0.38, -s * 0.2, s * 0.76, s * 0.04);
    circ(-s * 0.4, -s * 0.27, s * 0.06, '#333'); circ(s * 0.4, -s * 0.27, s * 0.06, '#333');
    const jacket = o.cop ? '#5b6b3a' : o.jacket, helmet = o.cop ? '#4a5a2e' : o.helmet;
    ctx.fillStyle = jacket; rr(-s * 0.22, -s * 0.16, s * 0.44, s * 0.32, s * 0.12); ctx.fill();
    circ(-s * 0.28, -s * 0.13, s * 0.08, jacket); circ(s * 0.28, -s * 0.13, s * 0.08, jacket);
    if (o.plain) { /* ordinary rider, no cargo box */ } else if (o.cop) {
      const on = Math.floor(now / 160) % 2;
      circ(-s * 0.22, -s * 0.3, s * 0.06, on ? '#ff2d2d' : '#3a7bff'); circ(s * 0.22, -s * 0.3, s * 0.06, on ? '#3a7bff' : '#ff2d2d');
      circ(0, -s * 0.2, s * 0.55, on ? 'rgba(255,45,45,.10)' : 'rgba(58,123,255,.10)');
      ctx.fillStyle = '#fff'; ctx.fillRect(-s * 0.2, s * 0.15, s * 0.4, s * 0.05);
    } else {
      ctx.fillStyle = o.box; rr(-s * 0.26, -s * 0.04, s * 0.52, s * 0.36, s * 0.05); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(-s * 0.26, s * 0.05, s * 0.52, s * 0.04);
      txt('GL', 0, s * 0.18, s * 0.18, '#1c1d21');
    }
    circ(0, -s * 0.32, s * 0.19, helmet);
    ctx.fillStyle = o.cop ? '#c33' : 'rgba(255,255,255,.55)'; ctx.fillRect(-s * 0.035, -s * 0.5, s * 0.07, s * 0.33);
    circ(-s * 0.08, -s * 0.4, s * 0.04, 'rgba(255,255,255,.5)');
    if (o.gold) { ctx.strokeStyle = '#ffd400'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.55 + Math.sin(now / 200) * 2, 0, 7); ctx.stroke(); }
    ctx.restore();
  }

  function drawRain(now) {
    ctx.strokeStyle = 'rgba(220,235,255,.45)'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let k = 0; k < 40; k++) { const x = (hsh(k, 1) % 1000) / 1000 * cw, y = ((hsh(k, 2) % 1000) / 1000 * ch + now * 0.6) % ch; ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 12); }
    ctx.stroke();
  }

  function shake() { const a = $('app'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); }

  // ---------- Input ----------
  $('bL').onclick = () => setLane(-1);
  $('bR').onclick = () => setLane(1);
  $('bApp').onclick = () => G && openPhone(false);
  $('bCoffee').onclick = () => {
    if (!G || G.status !== 'ride') return;
    if (save.items.coffee < 1) return toast('Hết cà phê rồi. Mua thêm ở Tiệm đồ.');
    if (G.clock < 2) return toast('Mới nổ máy mà, để dành cà phê đi.');
    save.items.coffee--; persist(); G.coffee++;
    G.clock -= 2; G.nodePen -= 2;
    G.floats.push({ text: '−2 phút', at: performance.now(), color: '#ffc928' });
    beep(880, 0.1, 'sine'); refreshOutlook();
  };
  $('doom').onclick = () => G && restore();
  $('bHome').onclick = () => goHome();
  addEventListener('keydown', e => {
    if (!G || !$('game').classList.contains('on')) return;
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') { e.preventDefault(); setLane(-1); }
    if (k === 'arrowright' || k === 'd') { e.preventDefault(); setLane(1); }
  });
  let down = null;
  $('wrap').addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
  $('wrap').addEventListener('pointerup', e => {
    if (!down || !G || e.target.id === 'doom') return;
    const dx = e.clientX - down.x;
    down = null;
    if (Math.abs(dx) > 24) return setLane(dx > 0 ? 1 : -1);
    const r = cv.getBoundingClientRect();
    setLane(e.clientX - r.left < r.width / 2 ? -1 : 1);
  });

  // ---------- Screens ----------
  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }
  let toastT = 0;
  function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2300); }

  function goHome() {
    clearTimers(); hideSheet(); $('phone').classList.remove('on');
    G = null;
    show('home');
    const done = storyDone(), ts = totalStars();
    $('rank').textContent = RANKS.filter(r => ts >= r[0]).pop()[1];
    $('tipH').textContent = save.tips; $('tipTag').textContent = save.tips + 'đ';
    $('playT').textContent = done >= S.LEVELS.length ? 'Chơi lại cốt truyện' : done ? 'Đi giao tiếp' : 'Bắt đầu đi giao';
    $('playTag').textContent = 'Màn ' + unlocked();
    $('playS').textContent = done + '/' + S.LEVELS.length + ' màn cốt truyện';
    $('starS').textContent = save.stars.reduce((a, b) => a + (b || 0), 0) + '/' + S.LEVELS.length * 3 + ' sao';
    $('bookS').textContent = Object.keys(save.met).length + ' khách · ' + Object.keys(save.fates).length + '/' + FATES.length + ' kết cục';
    $('streakTag').textContent = (streakAlive() ? save.streak.count : 0) + ' ngày';
    $('dailyS').textContent = done < 2 ? 'Mở sau màn 2' : save.daily[today()] ? 'Đã xong hôm nay, mai có ca mới' : 'Ca mới đang chờ, giữ chuỗi ngày đi làm';
  }

  function dailySheet() {
    if (storyDone() < 2) return toast('Xong màn 2 để mở Ca hôm nay.');
    const alive = streakAlive(), n = alive ? save.streak.count : 0, d = today();
    const lv = S.makeDaily(d);
    const gifts = REWARDS.map(r => r.day);
    panel(`<h2>Ca hôm nay</h2><p>Mỗi ngày một ca mới với tuyến đường, thời tiết và khách khác nhau. Máy đã kiểm tra: ca nào cũng có cách kịp giờ.</p>
      <div class="lesson" style="background:#f4f2ec"><b style="color:var(--ink)">${esc(lv.base)}</b>${esc(lv.mods.map(k => S.MODS[k]).join(' · '))}</div>
      <p><strong>Chuỗi ngày đi làm: ${n} ngày</strong>${save.streak.best ? ' · kỷ lục ' + save.streak.best : ''}${save.streak.last && !alive ? ' · chuỗi cũ đã đứt, bắt đầu lại nhé' : ''}</p>
      <div class="cal">${Array.from({ length: 30 }, (_, i) => `<i class="${i < n ? 'on' : ''}${gifts.includes(i + 1) ? ' gift' : ''}">${i + 1}</i>`).join('')}</div>
      <p style="font-size:14px;color:var(--mute)">Thưởng chuỗi: ${REWARDS.map(r => `ngày ${r.day}: ${esc(r.text)}`).join(' · ')}</p>
      <button class="btn" data-act="daily">${save.daily[d] ? 'Chạy lại ca hôm nay' : 'Nhận ca'}</button><button class="btn alt" data-close>Để sau</button>`);
  }
  function levelsSheet() {
    const u = unlocked();
    panel(`<h2>Các màn</h2><div class="list">${S.LEVELS.map((l, i) => `<button class="item${i >= u ? ' lock' : ''}" ${i < u ? `data-act="level" data-i="${i}"` : 'disabled'}><span><b>${i + 1}. ${esc(l.name)}</b><small>${esc(l.tip.split('.')[0])}.</small></span><span class="tag" style="color:#b58a00">${i < u ? '★'.repeat(save.stars[i] || 0) + '☆'.repeat(3 - (save.stars[i] || 0)) : 'Khóa'}</span></button>`).join('')}</div><button class="btn alt" data-close>Đóng</button>`);
  }
  function bookSheet() {
    const all = [];
    S.LEVELS.forEach(l => { l.orders.forEach(o => all.push({ o, l })); Object.values(l.offers || {}).forEach(o => all.push({ o, l })); });
    const got = all.filter(x => save.met[metKey(x.o)]).length;
    panel(`<h2>Sổ tay shipper</h2>
      <h3 style="font-size:22px;margin-top:10px">Kết cục bi hài ${Object.keys(save.fates).length}/${FATES.length}</h3><p style="font-size:14px;color:var(--mute)">Thua cũng có cái hay: mỗi kiểu thua mở một kết cục. Sưu tầm đủ 12.</p>
      <div class="fates">${FATES.map(f => (save.fates[f.id] ? `<div><b>${esc(f.t)}</b>${esc(f.d)}</div>` : `<div class="lock"><b>???</b>${f.r === 'late' ? 'Trễ hạn' : f.r === 'caught' ? 'Bị công an túm' : 'Giao nhầm người'} để mở</div>`)).join('')}</div>
      <h3 style="font-size:22px">Khách quen ${got}/${all.length}</h3>
      <div class="list">${all.map(x => (save.met[metKey(x.o)] ? `<div class="item">${personSVG(x.o.person)}<span><b>${esc(x.o.who)}</b><small>Hay đặt: ${esc(x.o.item)}. Nhận dạng: ${esc(x.o.keys.map(k => S.describe(x.o.person, k)).join(', '))}. "${esc(x.o.line)}"</small></span></div>` : `<div class="item lock">${personSVG({ shirt: 'black', hair: 'bald' })}<span><b>???</b><small>Gặp ở màn "${esc(x.l.name)}".</small></span></div>`)).join('')}</div>
      <button class="btn alt" data-close>Đóng</button>`);
  }
  function shopSheet() {
    const it = (k, name, desc, price) => `<button class="item" data-act="buy" data-k="${k}"><span><b>${name}</b><small>${desc} · đang có ${save.items[k]}</small></span><span class="tag">${price}đ</span></button>`;
    panel(`<h2>Tiệm đồ</h2><p>Tiền tip: <strong>${save.tips}đ</strong>. Kiếm thêm bằng giao đơn và Ca hôm nay.</p>
      <div class="list">${it('coffee', 'Cà phê sữa đá', 'Lấy lại 2 phút khi đang chạy', 30)}${it('call', 'Gọi khách', 'Khách vẫy tay trong đám đông', 20)}</div>
      <h3 style="font-size:22px;margin-top:8px">Mũ áo</h3>
      <div class="list">${Object.entries(SKINS).map(([k, s]) => {
        const own = save.owned.includes(k), on = save.skin === k;
        const tag = on ? 'Đang mặc' : own ? 'Mặc' : s.streak ? 'Chuỗi ' + s.streak + ' ngày' : s.price + 'đ';
        return `<button class="item${!own && s.streak ? ' lock' : ''}" data-act="buy" data-k="${k}"><span class="sw" style="background:linear-gradient(135deg,${s.helmet} 50%,${s.box} 50%)"></span><span><b>${esc(s.name)}</b><small>Mũ, áo và thùng hàng mới</small></span><span class="tag">${tag}</span></button>`;
      }).join('')}</div><button class="btn alt" data-close>Đóng</button>`);
  }
  $('bPlay').onclick = () => startLevel({ mode: 'story', idx: storyDone() >= S.LEVELS.length ? 0 : unlocked() - 1 });
  $('bDaily').onclick = dailySheet;
  $('bLevels').onclick = levelsSheet;
  $('bBook').onclick = bookSheet;
  $('bShop').onclick = shopSheet;

  window.claude?.hot?.snapshot?.(() => ({ save }));
  function boot(data) { load(data && data.save); goHome(); }
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? null);
}
