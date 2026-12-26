{
  const D = window.DATA, A = window.ART, $ = id => document.getElementById(id);
  const KEY = 'shipper.deadline.v3', TAU = Math.PI * 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const vnd = k => Math.round(k).toLocaleString('vi-VN') + (Math.round(k) ? '.000đ' : 'đ');
  const signed = k => (k < 0 ? '−' : '+') + vnd(Math.abs(k));
  const mmss = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function rng(seed) { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6d2b79f5; let t = Math.imul(h ^ h >>> 15, 1 | h); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- save ----------
  const fresh = () => ({ story: 0, money: 0, month: 1, day: 1, slot: 0, roll: 0, up: { box: 0, dmg: 0, rate: 0 }, mail: [], done: 0 });
  let save = fresh();
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) save = { ...save, ...s, up: { ...save.up, ...s.up } }; } catch (e) { /* storage blocked or empty */ }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage blocked */ } };

  // ---------- sound ----------
  let ac;
  function beep(f, d = .07, type = 'triangle', vol = .04, to) {
    try {
      ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
      if (to) o.frequency.linearRampToValueAtTime(to, ac.currentTime + d);
      g.gain.value = vol; g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
    } catch (e) { /* no audio */ }
  }

  // ---------- screens ----------
  const show = id => document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id));
  function sheet(html) { $('box').innerHTML = html; $('sheet').classList.add('on'); $('box').scrollTop = 0; }
  const hideSheet = () => $('sheet').classList.remove('on');

  let page = 0;
  function story(i) {
    page = i; show('story');
    $('dots').innerHTML = D.STORY.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('');
    $('pic').innerHTML = `<img alt="" src="${A.url(A.story[i])}">`;
    $('cap').textContent = D.STORY[i];
    $('next').textContent = i === D.STORY.length - 1 ? 'Mở app Giao Lẹ' : 'Tiếp';
  }
  const endStory = () => { save.story = 1; persist(); phone('new'); };
  $('next').onclick = () => { beep(520, .06); page < D.STORY.length - 1 ? story(page + 1) : endStory(); };
  $('pic').onclick = () => $('next').click();
  $('skip').onclick = endStory;

  // ---------- orders ----------
  function route(r) { // north-up polyline on a unit map, shop -> customer
    const pts = [[.5, .5]]; let dir = Math.floor(r() * 4), n = 3 + Math.floor(r() * 2), same = 0, was = 0;
    for (let i = 0; i < n; i++) { const l = .14 + r() * .16, [x, y] = pts[pts.length - 1], v = [[0, -1], [1, 0], [0, 1], [-1, 0]][dir]; pts.push([x + v[0] * l, y + v[1] * l]); let q = r() < .5 ? 1 : 3; if (q === was && ++same > 1) { q = 4 - q; } if (q !== was) same = 0; was = q; dir = (dir + q) % 4; }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), s = .62 / Math.max(b - a, d - c, .3);
    const P = pts.map(p => [.5 + (p[0] - (a + b) / 2) * s, .5 + (p[1] - (c + d) / 2) * s]);
    const seg = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), tot = seg.reduce((x, y) => x + y, 0);
    const turns = []; let acc = 0;
    for (let i = 0; i < seg.length - 1; i++) { acc += seg[i] / tot; const u = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], w = [P[i + 2][0] - P[i + 1][0], P[i + 2][1] - P[i + 1][1]]; turns.push({ at: acc, dir: Math.sign(u[0] * w[1] - u[1] * w[0]) }); }
    return { P, seg, tot, turns };
  }
  function makeOrders() {
    const seed = `${save.month}/${save.day}/${save.slot}/${save.roll}`, r = rng(seed), lvl = (save.month - 1) * 5 + save.day - 1, out = [], used = new Set(), folks = [...A.CUST].sort(() => r() - .5);
    for (let i = 0; i < 3; i++) {
      let k; do k = Math.floor(r() * D.ITEMS.length); while (used.has(k)); used.add(k);
      const len = Math.round([310, 370, 430][i] + r() * 40 + lvl * 6), boss = i === 2 || (i === 1 && save.slot === 2);
      const cust = folks[i];
      out.push({ id: seed + '#' + i, item: D.ITEMS[k], shop: D.SHOPS[k], cust: cust.id, from: `Số ${1 + Math.floor(r() * 90)} ${pick(r, D.STREETS)}`, to: `Số ${1 + Math.floor(r() * 90)} ${pick(r, D.STREETS)}`, note: pick(r, D.NOTES),
        len, lvl, boss: boss ? ['bossHR', 'bossRent', 'bossRoller'][(lvl + i) % 3] : null, time: Math.round((len / V * 1.02 + 2.5 + (boss ? 11 : 0)) * 6 / 5) * 5, pay: Math.round(26 + i * 9 + (boss ? 10 : 0) + lvl * 1.5 + r() * 6), fine: 3 + i, route: route(r), weather: pick(r, ['day', 'day', 'dusk', 'night']), wx: r() < .5 ? pick(r, Object.keys(D.WEATHER)) : null, dry: r() < .6 });
      out[i].low = !out[i].wx && out[i].dry; // the middle board is weather, petrol or a plain boost
    }
    return out;
  }
  const custOf = o => A.CUST.find(c => c.id === o.cust);
  const meters = u => Math.round(u * 3 / 10) * 10;

  let orders = [], tab = 'new';
  function phone(t) {
    tab = t || tab; R = null; show('phone'); hideSheet();
    const rent = D.RENT(save.month), left = D.DAYS - save.day + 1;
    $('cash').textContent = vnd(save.money);
    $('rent').textContent = `Tiền trọ ${vnd(rent)} · ${left > 1 ? 'còn ' + left + ' ngày' : 'hạn chót hôm nay!'} · Đơn ${save.slot + 1}/${D.PER_DAY}`;
    $('rentBar').style.width = clamp(save.money / rent * 100, 0, 100) + '%';
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    const f = $('feed'); f.scrollTop = 0;
    if (tab === 'new') {
      orders = makeOrders();
      f.innerHTML = orders.map((o, i) => `<article class="card"><div class="oh"><div class="who"><i style="background-image:url(&quot;${A.url(A.src['c_' + o.cust]).replace(/'/g, '%27')}&quot;)"></i><div><span class="fine">Người đặt</span><b>${custOf(o).n}</b></div></div><span class="pay">${o.pay}k</span></div><h3>${o.item}</h3>
        <div class="rt"><canvas width="184" height="184" data-m="${i}"></canvas><div><p class="pt"><b>${o.shop}</b><span>${o.from}</span></p><p class="pt to"><b>Giao tới</b><span>${o.to}</span></p></div></div>
        <div class="ft"><span class="fine">${meters(o.len)} m · hạn ${mmss(o.time)}${o.wx ? `<br>Dự báo: ${D.WEATHER[o.wx].n}` : o.low ? '<br>Xe gần hết xăng' : ''}<br>${o.boss ? `<span class="warn">Coi chừng ${D.BOSSES[o.boss].n}</span>` : `Muộn: −${o.fine}k/phút`}</span><button class="btn" data-go="${i}">Nhận đơn</button></div></article>`).join('');
      f.querySelectorAll('canvas').forEach(c => drawMap(c, orders[c.dataset.m], 0));
    } else if (tab === 'up') {
      f.innerHTML = '<p class="fine">Mua đồ nghề thì chạy khỏe hơn, nhưng nhớ chừa tiền trọ.</p>' + Object.entries(D.UP).map(([k, u]) => { const l = save.up[k], p = u.price[l]; return `<div class="card up"><div><h3>${u.n}</h3><span class="fine">${u.d}</span><div class="lv">${u.price.map((_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div></div><button class="btn" data-up="${k}" ${l >= u.max || save.money < p ? 'disabled' : ''}>${l >= u.max ? 'Tối đa' : p + 'k'}</button></div>`; }).join('') + '<button class="btn line" data-story>Xem lại cốt truyện</button>';
    } else f.innerHTML = save.mail.length ? save.mail.slice().reverse().map(i => `<article class="card"><h3>${D.MAIL[i][0]}</h3><p>${D.MAIL[i][1]}</p></article>`).join('') : '<p class="card">Chưa có ai trả lời CV. Chạy hết ca hôm nay rồi tối về xem lại nhé.</p>';
  }
  $('tabs').onclick = e => { const t = e.target.dataset.t; if (t) { beep(500, .05); phone(t); } };
  $('feed').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.go) startRide(orders[b.dataset.go]);
    else if (b.dataset.up) { const k = b.dataset.up, p = D.UP[k].price[save.up[k]]; if (save.money >= p) { save.money -= p; save.up[k]++; persist(); beep(700, .12, 'triangle', .05, 1100); phone('up'); } }
    else if ('story' in b.dataset) story(0);
  };

  // ---------- map ----------
  function along(rt, t) { let d = clamp(t, 0, 1) * rt.tot; for (let i = 0; i < rt.seg.length; i++) { if (d <= rt.seg[i] || i === rt.seg.length - 1) { const f = Math.min(1, d / rt.seg[i]), a = rt.P[i], b = rt.P[i + 1]; return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), a: Math.atan2(b[1] - a[1], b[0] - a[0]), i }; } d -= rt.seg[i]; } }
  function drawMap(c, o, t, zoom = 1) {
    const g = c.getContext('2d'), W = c.width, H = c.height, S = Math.max(W, H) * zoom, me = along(o.route, t), k = S / 184;
    const ox = zoom > 1 ? W / 2 - me.x * S : (W - S) / 2, oy = zoom > 1 ? H / 2 - me.y * S : (H - S) / 2;
    const X = p => ox + p[0] * S, Y = p => oy + p[1] * S, r = rng(o.id);
    g.fillStyle = '#e9dfc8'; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
    g.fillStyle = '#b5d99a'; g.beginPath(); g.ellipse(ox + (.15 + r() * .7) * S, oy + (.15 + r() * .7) * S, S * .15, S * .1, 1, 0, TAU); g.fill();
    // streets run through every corner of the route so it reads as a grid
    g.strokeStyle = '#fff'; g.lineWidth = 9 * k; g.beginPath();
    o.route.P.forEach(p => { g.moveTo(X(p), oy - S); g.lineTo(X(p), oy + 2 * S); g.moveTo(ox - S, Y(p)); g.lineTo(ox + 2 * S, Y(p)); }); g.stroke();
    const line = (from, col, w) => { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); g.moveTo(X([from.x]), oy + from.y * S); o.route.P.slice(from.i + 1).forEach(p => g.lineTo(X(p), Y(p))); g.stroke(); };
    line(along(o.route, 0), '#c9c2b2', 7); line(me, '#f4661b', 7);
    const dot = (p, col, rad) => { g.fillStyle = col; g.strokeStyle = '#20242e'; g.lineWidth = 2.5 * k; g.beginPath(); g.arc(X(p), Y(p), rad * k, 0, TAU); g.fill(); g.stroke(); };
    dot(o.route.P[0], '#f4661b', 7);
    const e = o.route.P[o.route.P.length - 1], ex = clamp(X(e), 16 * k, W - 16 * k), ey = clamp(Y(e), 26 * k, H - 8 * k);
    g.fillStyle = '#12924f'; g.strokeStyle = '#20242e'; g.lineWidth = 2.5 * k; g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(ex - 16 * k, ey - 16 * k, ex - 9 * k, ey - 22 * k); g.quadraticCurveTo(ex, ey - 30 * k, ex + 9 * k, ey - 22 * k); g.quadraticCurveTo(ex + 16 * k, ey - 16 * k, ex, ey); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey - 16 * k, 4 * k, 0, TAU); g.fill();
    if (t > 0 || zoom > 1) { g.save(); g.translate(X([me.x]), oy + me.y * S); g.rotate(me.a + Math.PI / 2); g.scale(k, k); g.fillStyle = '#2f7fe0'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -14); g.lineTo(10, 11); g.lineTo(0, 5); g.lineTo(-10, 11); g.closePath(); g.stroke(); g.fill(); g.restore(); }
  }

  // ---------- ride: world ----------
  // V is the riding speed; speeds in DATA.KINDS are written against KV, so changing V keeps traffic in proportion.
  // Road space: x -1..1 across, z forward from the lead rider. Speeds are units per second.
  const TANK = 520, V = 6.3, KV = 9, FAR = 52, CAM = 9, STEP = 1 / 60, CLOCK = 6; // one real second = six app seconds
  let R = null, cw = 0, ch = 0, dpr = 1;
  const cv = $('cv'), ctx = cv.getContext('2d');
  function resize() { const b = cv.getBoundingClientRect(); if (!b.width) return; dpr = Math.min(2, window.devicePixelRatio || 1); cw = b.width; ch = b.height; cv.width = cw * dpr; cv.height = ch * dpr; }
  window.addEventListener('resize', resize);

  // Power puzzle: three boards, two choices each, then a roadblock that needs the total to be high enough.
  // Grabbing the bigger number every time stops working after the first day.
  const powUp = (p, op, twice) => { for (let i = 0; i < (twice ? 2 : 1); i++) p = op.add ? p + op.add : op.mul ? p * op.mul : p; return p; };
  function runPath(g, path, p) { let twice = false; path.forEach((c, i) => { const op = g[i][c]; p = powUp(p, op, twice); twice = !!op.next; }); return p; }
  function puzzle(o) {
    const r = rng(o.id + 'puzzle'), W = D.POWER, paths = [...Array(8)].map((_, i) => [i >> 2 & 1, i >> 1 & 1, i & 1]);
    for (let t = 0; ; t++) {
      const g = [0, 1, 2].map(i => {
        const a = W.add(2 + Math.floor(r() * (4 + i))), q = r(), b = q < .5 ? W.mul : q < .72 && i < 2 ? W.next : q < .86 ? W.cash : W.add(1 + Math.floor(r() * 6));
        return r() < .5 ? [a, b] : [b, a];
      });
      if (g.some(p => p[0].big === p[1].big) || g.flat().filter(q => q.cash).length > 1) continue;
      const sum = paths.map(p => runPath(g, p, 2)), sorted = [...sum].sort((a, b) => b - a), need = sorted[o.lvl < 1 ? 2 : o.lvl < 4 ? 1 : 0], pass = sum.filter(v => v >= need).length;
      let p = 2, twice = false; for (const pair of g) { const v = pair.map(q => powUp(p, q, twice)), c = v[1] > v[0] ? 1 : 0; p = v[c]; twice = !!pair[c].next; }
      if (pass > 3 || need < 8 || (o.lvl > 0 && p >= need && t < 400)) continue;
      return { g, need, best: paths[sum.indexOf(sorted[0])], wall: pick(r, Object.keys(D.WALLS)) };
    }
  }
  function plan(o) {
    const r = rng(o.id + 'plan'), ev = [], L = o.len, hard = 1 + o.lvl * .09;
    const easy = ['chicken', 'stools', 'dog', 'uncle'], mid = ['cart', 'aunties', 'ninja', 'balloon'], big = ['barrier', 'tin', 'buffalo'];
    const pz = puzzle(o), fixed = [[.13, 'pow'], [.28, 'pow'], [.43, 'gate'], [.58, 'pow'], [.665, 'crate'], [.75, 'wall']].map(f => ({ s: f[0] * L, t: f[1] }));
    // keep a clear stretch around boards so there is time to choose a side, then dodge
    const CLEAR = { gate: [12, 15], pow: [12, 15], crate: [9, 10], wall: [13, 14] }, free = x => { for (const f of fixed) if (x > f.s - CLEAR[f.t][0] && x < f.s + CLEAR[f.t][1]) return f.s + CLEAR[f.t][1]; return x; };
    let nth = 0; fixed.forEach(f => ev.push({ s: f.s, t: f.t, wx: f.t === 'gate' && o.wx, low: f.t === 'gate' && o.low, g: f.t === 'pow' ? pz.g[nth++] : null, last: nth === 3 }));
    if (o.wx) ev.push({ s: fixed[2].s - 64, t: 'wx' });
    let s = 26, n = 0;
    while (s < L * .93) {
      const f = free(s); if (f !== s) { s = f; continue; }
      const q = r(), late = s / L + o.lvl * .06;
      if (q < .3) ev.push({ s, t: 'horde', n: 2 + Math.floor(r() * (3 + late * 4)), x: r() * 1.2 - .6 });
      else if (q < .72 || n < 2) { const a = pick(r, late > .35 && r() < .55 ? mid : easy); ev.push({ s, t: 'e', k: a, x: r() * 1.5 - .75 }); }
      else if (q < .9) ev.push({ s, t: 'e', k: pick(r, late > .3 ? big : mid), x: r() * 1.3 - .65 });
      else ev.push({ s, t: 'hole', x: r() * 1.4 - .7 });
      n++; s += Math.max(15, 19 - o.lvl * .3) + r() * 4; // about two seconds apart
    }
    if (o.boss) ev.push({ s: L * .84, t: 'boss' }); else ev.push({ s: fixed[2].s + FAR + 4, t: 'debt' }); // shows up only after the middle board is behind
    for (let p = L * (.08 + r() * .06); p < L * .9; p += V * (9 + r() * 6)) if (!fixed.some(f => f.t !== 'crate' && f.s > p + 8 && f.s < p + 30)) ev.push({ s: p, t: 'over', k: pick(r, Object.keys(D.OVERTAKE)), aim: r() < .7, x: r() * 1.4 - .7 });
    ev.sort((a, b) => a.s - b.s);
    return { ev, hard, r, pz };
  }

  function startRide(o) {
    const p = plan(o);
    R = { o, ...p, dist: 0, scroll: 0, t: 0, x: 0, tx: 0, hp: 3 + save.up.box, full: 3 + save.up.box, shield: 0, buff: {}, pow: 2 + save.up.dmg, twice: false, path: [], fuel: o.low ? o.len * .66 / TANK : 1, sky: o.weather, flash: 0, wear: '', cough: 0, extra: 0, dx: 0, ents: [], shots: [], fx: [], bubbles: [], coins: 0, fire: 0, gun: 'dep', gunT: 0, slow: 0, inv: 0, shake: 0, boss: null, end: null, state: 'ride', bend: 0, overAt: 0, hits: 0 };
    hideSheet(); show('ride'); resize(); hudAt = 0; hint(save.done ? `${D.WALLS[R.pz.wall].n} chặn đường phía trước, cần lực ném ${R.pz.need}!` : 'Kéo ngang để lái. Dép tự bay!', 3); $('buffs').innerHTML = '';
    beep(180, .3, 'sawtooth', .03, 420);
  }
  let hintT = 0;
  function hint(t, s = 2) { $('hint').textContent = t; $('hint').classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => $('hint').classList.remove('on'), s * 1000); }

  const say = (e, t, d = 1.9) => { if (R.bubbles.length < 2 && !(e.t === 'e' && R.ents.some(g => (g.t === 'gate' || g.t === 'pow' || g.t === 'wall') && g.z > 0 && g.z < 24))) R.bubbles.push({ e, t, d }); };
  const pop = (t, x, z, c = '#fff', y = .5) => R.fx.push({ t, x, z, y, c, a: 0 });
  const OUCH = ['Không sao... chắc vậy!', 'Ui, cái lưng của tui!', 'Đau hơn bị HR từ chối!', 'Fix sau, giao trước!'];
  const mend = n => { R.hp = Math.min(R.full, R.hp + n); };
  function crash(e, why) {
    if (R.inv > 0 || R.state !== 'ride') return;
    R.inv = 1.3; R.shake = reduce ? 0 : .35;
    if (R.shield > 0) { R.shield--; hint('Mũ bảo hiểm đỡ giúp một cú!', 1.6); beep(500, .2, 'triangle', .06, 250); return; }
    R.slow = 1.2; R.hits++; R.hp--; beep(150, .22, 'sawtooth', .06, 70); pop('Ui da!', R.x, 0, '#ffb3a8', .8);
    if (why) hint(why, 1.8);
    if (R.hp <= 0) return finish(false);
    say({ x: R.x, z: 0, h: .62 }, OUCH[R.hits % OUCH.length], 1.4);
  }
  function board(q, wx) {
    const b = D.BOARDS[q.k];
    if (wx) { // dressed for the weather or not
      const w = D.WEATHER[wx];
      if (b.good) { R.wear = w.wear; R.coins += 2; hint(w.ok, 2.4); beep(520, .2, 'triangle', .06, 1000); } else { R.buff[w.ill] = 14; R.cough = .6; hint(w.bad, 2.6); beep(260, .3, 'triangle', .06, 110); }
      return;
    }
    if (b.buff) { delete R.buff[{ jam: 'speed', speed: 'jam' }[b.buff[0]]]; R.buff[b.buff[0]] = b.buff[1]; }
    if (b.time) R.extra += b.time; if (b.coins) R.coins += b.coins; if (b.fuel) R.fuel = 1; if (b.shield) R.shield = Math.min(2, R.shield + 1);
    if (b.hp > 0) mend(b.hp); else if (b.hp) R.hp = Math.max(1, R.hp + b.hp);
    pop(b.up, R.x, 1, '#b8ffcb', .9); hint(b.n, 2); beep(520, .2, 'triangle', .06, 1000);
  }
  function pickPower(op) {
    const was = R.pow; R.pow = powUp(was, op, R.twice); const dbl = R.twice && (op.add || op.mul); R.twice = !!op.next; R.path.push(op.big + (dbl ? ' (2 lần)' : ''));
    if (op.cash) R.coins += op.cash;
    pop(op.cash ? `+${op.cash}k` : op.next ? 'Bảng sau x2!' : `Lực ${was} → ${R.pow}`, R.x, 1, '#ffe08a', .9); hint(op.n, 1.8); beep(520, .22, 'triangle', .06, 700 + Math.min(900, R.pow * 40));
  }
  function breakWall(e) {
    e.dead = 1; const w = D.WALLS[e.k];
    if (R.pow < e.need) { R.shake = reduce ? 0 : .5; beep(140, .5, 'sawtooth', .08, 50); return finish(false, false, true); }
    R.wall = null; R.pz.open = 1; R.coins += 4; R.inv = Math.max(R.inv, .8); R.shake = reduce ? 0 : .3; hint(w.bye, 2.2); beep(200, .35, 'square', .06, 900);
    [-.66, 0, .66].forEach((x, i) => R.fx.push({ img: e.k, x, z: 1.2, fly: i === 1 ? .4 : x < 0 ? -1 : 1, a: 0, y: 0, dw: .7 })); pop('PHÁ CHỐT! +4k', R.x, 1, '#b8ffcb', 1);
  }
  function defeat(e, k) {
    e.dead = 1; R.coins += k.coin * .25; beep(420 + Math.random() * 160, .07, 'square', .025, 760);
    R.fx.push({ img: e.k, x: e.x, z: e.z, fly: e.x < 0 ? -1 : 1, a: 0, y: 0, dw: k.dw });
    if (e.k !== 'bot' || Math.random() < .25) R.fx.push({ t: pick(Math.random, k.bye), x: e.x, z: e.z, y: k.dw, c: '#fff', a: 0 });
  }

  function spawn(v, z = FAR) {
    const h = R.hard;
    if (v.t === 'e') { const k = D.KINDS[v.k]; R.ents.push({ t: 'e', k: v.k, x: v.x, z, hp: k.hp * h, max: k.hp * h, ph: R.r() * 6, x0: v.x }); }
    else if (v.t === 'horde') for (let i = 0; i < v.n; i++) R.ents.push({ t: 'e', k: 'bot', x: clamp(v.x + (i % 3 - 1) * .34 + R.r() * .06, -.88, .88), z: z + Math.floor(i / 3) * 2.2, hp: h, max: h, ph: R.r() * 6, x0: 0, mute: i });
    else if (v.t === 'hole') R.ents.push({ t: 'hole', x: v.x, z });
    else if (v.t === 'wx') { const w = D.WEATHER[R.o.wx]; R.sky = R.o.wx; R.flash = 1; hint(w.say, 3.2); beep(140, .5, 'sawtooth', .04, 80); }
    else if (v.t === 'pow') { R.ents.push({ t: 'pow', z, g: v.g, x: 0 }); if (!save.done && !R.path.length) hint(`Chọn bảng cho đủ lực ${R.pz.need} để phá ${D.WALLS[R.pz.wall].n.toLowerCase()}!`, 4); }
    else if (v.t === 'wall') { R.wall = { t: 'wall', k: R.pz.wall, need: R.pz.need, z, x: 0 }; R.ents.push(R.wall); hint(R.pow >= R.pz.need ? 'Đủ lực rồi, phá thôi!' : 'Chưa đủ lực rồi...', 2.4); beep(120, .5, 'sawtooth', .05, 90); }
    else if (v.t === 'gate' && v.wx) { const w = D.WEATHER[v.wx], g = [w.right, pick(R.r, w.wrong)]; if (R.r() < .5) g.reverse(); R.ents.push({ t: 'gate', z, g: g.map(k => ({ k })), x: 0, wx: v.wx }); }
    else if (v.t === 'gate') { // a trade: skip sides that make no sense right now
      const ok = Object.keys(D.BOARDS).filter(k => !D.BOARDS[k].wx && k !== 'fuel' && !(k === 'mend' && R.hp >= R.full) && !(k === 'shortcut' && R.hp < 2)), a = v.low ? 'fuel' : pick(R.r, ok), g = [a, pick(R.r, ok.filter(k => k !== a))];
      if (R.r() < .5) g.reverse(); hint(v.low ? 'Kim xăng sắp chạm đáy. Tính sao đây?' : 'Được cái này, mất cái kia. Chọn một bên!', 2.8); R.ents.push({ t: 'gate', z, g: g.map(k => ({ k })), x: 0 });
    }
    else if (v.t === 'crate') { const c = pick(R.r, ['kb', 'cv', 'horn', 'coffee', 'mend']); R.ents.push({ t: 'crate', x: R.r() < .5 ? -.55 : .55, z, hp: 7 * h, max: 7 * h, c }); }
    else if (v.t === 'debt') R.ents.push({ t: 'debt', x: 0, z: 34, at: 0, c: 0 });
    else if (v.t === 'over') R.ents.push({ t: 'over', k: v.k, z: -2.75, v: .75, x: aimX(v), x0: null, ph: R.r() * 6 });
    else if (v.t === 'boss') { const b = D.BOSSES[R.o.boss]; R.boss = { t: 'boss', k: R.o.boss, x: 0, z, hp: b.hp * h, max: b.hp * h, at: 0, shot: 2.6 }; R.ents.push(R.boss); hint(b.n + ' chặn đường!', 2.2); beep(110, .6, 'sawtooth', .05, 90); say(R.boss, b.say, 3); }
  }
  // Vehicles from behind mostly pick the rider's line, but never one already taken by another vehicle.
  function aimX(v) { const busy = R.ents.filter(e => e.t === 'over' && e.z < 6).map(e => e.x); let x = v.aim ? clamp(R.x, -.74, .74) : v.x; if (busy.some(b => Math.abs(b - x) < .55)) x = busy[0] > 0 ? -.6 : .6; return x; }

  function update(dt) {
    R.t += dt; R.inv -= dt; R.slow -= dt; R.shake -= dt;
    const o = R.o, held = !!R.boss, sp = V * (R.slow > 0 ? .4 : 1) * (R.buff.speed ? 1.35 : 1) * (R.buff.jam ? .7 : 1) * (R.fuel > 0 ? 1 : .55) * (R.buff.sick || R.buff.sun || R.buff.cold ? .62 : 1);
    if (R.flash > 0) R.flash -= dt * 1.5;
    if (R.buff.sick || R.buff.sun || R.buff.cold) { if ((R.cough -= dt) <= 0) { R.cough = 3.4; say({ x: R.x, z: 0, h: .62 }, pick(Math.random, D.WEATHER[R.o.wx].moan), 1.5); beep(700, .12, 'sawtooth', .03, 200); } }
    for (const k in R.buff) if ((R.buff[k] -= dt) <= 0) delete R.buff[k];
    R.sp = sp; R.scroll += sp * dt; if (!held) R.dist += sp * dt;
    if (!held && R.fuel > 0) { R.fuel -= sp * dt / TANK; if (R.fuel <= 0) { R.fuel = 0; R.cough = .5; hint('Hết xăng! Dắt bộ thôi...', 3); beep(200, .7, 'sawtooth', .05, 50); } }
    if (!R.fuel && (R.cough -= dt) <= 0) { R.cough = 3.6; say({ x: R.x, z: 0, h: .62 }, pick(Math.random, ['Dắt bộ cho khỏe chân!', 'Biết vậy đổ xăng...', 'Xe ơi, cố lên xe!']), 1.6); }
    const px = R.x; R.x += (R.tx - R.x) * Math.min(1, dt * 16);
    const vx = (R.x - px) / dt;
    R.dx += (clamp(vx * .09, -.22, .22) - R.dx) * Math.min(1, dt * 10);
    // road bends as a turn comes up
    const pos = R.dist / o.len, nt = o.route.turns.find(q => q.at * o.len > R.dist - 4);
    const dTurn = nt ? nt.at * o.len - R.dist : 1e9;
    R.bend += ((dTurn < 30 && !held ? nt.dir : 0) - R.bend) * Math.min(1, dt * 1.6);
    R.next = nt ? { dir: nt.dir, d: Math.max(0, dTurn) } : null;
    R.ev = R.ev.filter(e => {
      if (e.t === 'over' || e.t === 'wx') { if (e.s <= R.dist) { spawn(e); return false; } return true; }
      const own = e.t === 'horde' ? D.KINDS.bot.v : e.t === 'e' ? D.KINDS[e.k].v : 0, z = (e.s - R.dist) * (1 - own / KV);
      if (held || z > FAR) return true;
      spawn(e, z); return false;
    });
    // finish line: three people wait, only one ordered
    if (!R.end && !held && !R.ev.some(e => e.t === 'boss') && o.len - R.dist < FAR) {
      const other = A.CUST.filter(c => c.id !== o.cust), a = Math.floor(R.r() * other.length), b = (a + 1 + Math.floor(R.r() * (other.length - 1))) % other.length, ids = [o.cust, other[a].id, other[b].id];
      ids.sort(() => R.r() - .5); R.end = { t: 'end', z: o.len - R.dist, ids }; R.ents.push(R.end); hint(`Khách: ${custOf(o).d}`, 7); beep(660, .1); setTimeout(() => beep(880, .14), 120);
    }
    shoot(dt); move(dt); hud();
    if (R.end && R.end.z <= 2.2 && R.state === 'ride') { const i = R.x < -.33 ? 0 : R.x > .33 ? 2 : 1; R.got = R.end.ids[i]; finish(true); }
  }

  function shoot(dt) {
    const W = D.WEAPONS[R.gun]; R.gunT -= dt; if (R.gun !== 'dep' && R.gunT <= 0) { R.gun = 'dep'; hint('Hết đồ, quay về dép lào', 1.4); }
    R.fire -= dt;
    const bd = R.ents.find(e => (e.t === 'gate' || e.t === 'pow') && e.z > -1 && e.z < 27), clear = bd && !R.ents.some(e => (e.t === 'e' || e.t === 'crate') && e.z > 0 && e.z < bd.z);
    if (clear) R.fire = Math.max(R.fire, .05);
    if (R.fire <= 0 && !(R.end && R.end.z < 24)) { // nobody throws slippers at customers
      R.fire += .25 / (W.rate * (1 + save.up.rate * .15) * (R.buff.fast ? 2 : 1)); if (R.fire < 0) R.fire = 0;
      const dmg = W.dmg * (1 + (R.pow - 2) * .07);
      const fan = [0]; if (W.spread) fan.push(-1, 1); if (R.buff.triple) fan.push(-.5, .5);
      fan.forEach(a => R.shots.push({ x: R.x, z: .3, vx: a * .24, dmg, g: R.gun, a: 0, hit: W.pierce ? new Set() : null, max: W.pierce ? 17 : 27 }));
      beep(R.gun === 'horn' ? 340 : 760, .04, 'square', .008);
    }
    for (const s of R.shots) {
      s.a += dt; s.z += 27 * dt; s.x += s.vx * dt; if (s.z > s.max) { s.dead = 1; continue; }
      const half = D.WEAPONS[s.g].size / 2;
      for (const e of R.ents) {
        if (e.dead || s.dead || Math.abs(e.z - s.z) > .55 || (s.hit && s.hit.has(e))) continue;
        let w; if (e.t === 'wall') { s.dead = 1; e.f = .1; if (R.pow < e.need && Math.random() < .25) pop('Cốp!', s.x, e.z, '#ffd0c8', .5); break; }
        if (e.t === 'e') w = D.KINDS[e.k].w; else if (e.t === 'crate') w = .2; else if (e.t === 'boss') w = .38; else if (e.t === 'gate' || e.t === 'pow') { s.dead = 1; break; } else if (e.t === 'debt') w = .16; else continue;
        if (Math.abs(e.x - s.x) > w + half) continue;
        if (s.hit) s.hit.add(e); else s.dead = 1;
        if (e.t === 'debt') { e.f = .1; if (++e.c % 3 === 0 && e.c <= 30) { R.coins++; pop('+1k', e.x, e.z, '#ffe08a'); beep(980, .06, 'triangle', .03, 1300); } if (s.dead) break; continue; }
        e.hp -= s.dmg; e.f = .1;
        if (e.hp <= 0) {
          if (e.t === 'e') defeat(e, D.KINDS[e.k]);
          else if (e.t === 'crate') { e.dead = 1; if (e.c === 'coffee') { delete R.buff.jam; R.buff.speed = 5; hint('Cà phê sữa đá: chạy nhanh 5 giây!'); } else if (e.c === 'mend') { mend(1); hint('Nước mía mát lạnh! Khỏe lại một nấc.'); } else { R.gun = e.c; R.gunT = 13; R.fire = 0; hint('Nhặt được: ' + D.WEAPONS[e.c].n + '!'); } beep(600, .2, 'triangle', .06, 1200); }
          else bossOut(true);
        }
        if (s.dead) break;
      }
    }
    R.shots = R.shots.filter(s => !s.dead);
  }
  function bossOut(win) {
    const b = R.boss; if (!b) return; b.dead = 1; R.boss = null; const k = D.BOSSES[b.k];
    if (win) R.coins += 6;
    R.fx.push({ img: b.k, x: b.x, z: b.z, fly: 1, a: 0, y: 0, dw: k.dw }); say({ x: b.x * .5, z: b.z, h: .7 }, win ? k.bye : 'Thôi, bận rồi, tha cho đó!', 2.2);
    R.ents.forEach(e => { if (e.t === 'jd') e.dead = 1; }); beep(300, .4, 'triangle', .07, 900);
  }

  function move(dt) {
    const near = (e, w, dz) => Math.abs(R.x - e.x) < w + .09 && Math.abs(e.z) < dz;
    for (const e of R.ents) {
      if (e.dead) continue; if (e.f > 0) e.f -= dt;
      if (e.t === 'e') {
        const k = D.KINDS[e.k]; e.z -= R.sp * (1 - k.v / KV) * dt; if (k.walk) e.x = clamp(e.x0 + Math.sin(R.t * 1.3 + e.ph) * k.walk, -.9, .9);
        if (!e.said && e.z < 17 && !e.mute) { e.said = 1; if (e.k !== 'bot' || Math.random() < .6) say(e, pick(Math.random, k.say)); }
        if (near(e, k.w, .4)) { if (R.inv <= 0) { crash(e); defeat(e, { ...k, coin: 0 }); } }
      } else if (e.t === 'hole') { e.z -= R.sp * dt; if (!e.hit && Math.abs(e.x - R.x) < .28 && Math.abs(e.z) < .4) { e.hit = 1; R.slow = 1; R.coins = Math.max(0, R.coins - 1); hint('Ổ gà! Xóc rớt mất 1.000đ', 1.5); beep(120, .15, 'square', .05); } }
      else if (e.t === 'gate') { e.z -= R.sp * dt; if (e.z < .1) { e.dead = 1; board(e.g[R.x < 0 ? 0 : 1], e.wx); } }
      else if (e.t === 'pow') { e.z -= R.sp * dt; if (e.z < .1) { e.dead = 1; pickPower(e.g[R.x < 0 ? 0 : 1]); } }
      else if (e.t === 'wall') { e.z -= R.sp * dt; if (e.z < 1.1) breakWall(e); }
      else if (e.t === 'crate') { e.z -= R.sp * dt; if (near(e, .18, .4) && R.inv <= 0) { e.dead = 1; crash(e, 'Đụng thùng hàng! Phải ném vỡ nó trước.'); } }
      else if (e.t === 'end') e.z = R.o.len - R.dist;
      else if (e.t === 'over') {
        // peek in slowly at the bottom edge, draw level, then pull ahead
        const past = e.z > .9; e.v = Math.min(past ? 7 : 1.8, e.v + dt * (past ? 3 : .4)); e.z += (e.v + (V - R.sp) * .6) * dt; // others keep rolling when we slow down
        e.x0 = e.x0 == null ? e.x : e.x0; e.x = clamp(e.x0 + Math.sin(R.t * 1.1 + e.ph) * .05, -.8, .8);
        if (!e.said && e.z > -2.3) { e.said = 1; say(e, pick(Math.random, D.OVERTAKE[e.k].say), 2.6); beep(e.k === 'punk' ? 240 : 360, .2, 'sawtooth', .02, e.k === 'punk' ? 320 : 350); }
        if (!e.hit && Math.abs(e.z) < .55 && Math.abs(e.x - R.x) < D.OVERTAKE[e.k].w + .1) { e.hit = 1; e.v = 3.2; e.x0 = clamp(e.x0 + (e.x0 >= R.x ? .4 : -.4), -.8, .8); crash(e, 'Bị xe vượt ẩu quẹt trúng!'); }
        if (e.z > FAR) e.dead = 1;
      } else if (e.t === 'debt') { // runs ahead dropping money when hit, then escapes
        e.at += dt; e.z += (e.at < 7 ? (13 - e.z) * Math.min(1, dt * 2) : 16 * dt); e.x = Math.sin(e.at * 1.5) * .6;
        if (!e.said && e.z < 18) { e.said = 1; say(e, 'Tháng sau tao trả mà!', 2.6); hint('Thằng bạn nợ tiền kìa! Ném dép đòi nợ!', 2.2); } if (e.z > 46) e.dead = 1;
      } else if (e.t === 'boss') {
        const k = D.BOSSES[e.k]; e.z += (15 - e.z) * Math.min(1, dt * 1.5); e.at += dt; e.x = Math.sin(e.at * .9) * .5; e.shot -= dt;
        if (e.shot <= 0) { e.shot = Math.max(1, 1.7 - R.o.lvl * .04); R.ents.push({ t: 'jd', x: e.x, z: e.z - .5, vx: clamp((R.x - e.x) / 2.1, -.7, .7), s: pick(Math.random, k.shots) }); }
        if (e.at > 24) bossOut(false);
      } else if (e.t === 'jd') { e.z -= 6.5 * dt; e.x += e.vx * dt; if (Math.abs(e.x - R.x) < .22 && Math.abs(e.z) < .4) { e.dead = 1; crash(e, `Trúng “${e.s}”!`); } }
      if (e.z < -3.4) e.dead = 1;
    }
    R.ents = R.ents.filter(e => !e.dead);
    for (const f of R.fx) { f.a += dt; if (f.fly) { f.x += f.fly * dt * 1.7; f.z -= R.sp * .35 * dt; } }
    R.fx = R.fx.filter(f => f.a < 1.1);
    for (const b of R.bubbles) b.d -= dt; R.bubbles = R.bubbles.filter(b => b.d > 0 && !b.e.dead);
  }

  // ---------- ride: hud ----------
  let hudAt = 0;
  function hud() {
    if (R.t < hudAt) return; hudAt = R.t + .1;
    const o = R.o, left = o.time + R.extra - R.t * CLOCK, t = $('time');
    t.textContent = left >= 0 ? mmss(left) : 'Muộn ' + mmss(-left); t.classList.toggle('hot', left < 60);
    $('turn').textContent = R.boss ? D.BOSSES[R.o.boss].n : R.next ? (R.next.d < 8 ? 'Đang rẽ ' + (R.next.dir > 0 ? 'phải' : 'trái') : `Rẽ ${R.next.dir > 0 ? 'phải' : 'trái'} · ${meters(R.next.d)} m`) : `Còn ${meters(Math.max(0, o.len - R.dist))} m`;
    $('hpbox').innerHTML = R.shield ? `<b>+${R.shield} mũ</b>` : ''; cv.setAttribute('aria-label', `Đường phố. Sức khỏe ${R.hp}/${R.full}`);
    $('fuelBar').style.width = R.fuel * 100 + '%'; $('fuel').className = R.fuel < .25 ? 'low' : R.fuel < .55 ? 'mid' : ''; $('fuel').setAttribute('aria-label', `Bình xăng còn ${Math.round(R.fuel * 100)}%`);
    $('buffs').innerHTML = (R.pz.open ? '' : `<span class="goal${R.pow >= R.pz.need ? ' ok' : ''}">Lực ${R.pow} / cần ${R.pz.need}</span>`) + (R.twice ? '<span>Bảng sau x2</span>' : '') + Object.entries(R.buff).map(([k, v]) => `<span class="${D.BUFFS[k][1] ? '' : 'bad'}">${D.BUFFS[k][0]} · ${Math.ceil(v)}s</span>`).join('');
    $('prog').firstElementChild.style.width = clamp(R.dist / o.len * 100, 0, 100) + '%';
    drawMap($('mapS'), o, Math.max(.001, R.dist / o.len), 1.7);
  }
  function openPhone() {
    if (!R || R.state !== 'ride') return; R.state = 'pause'; const o = R.o, c = custOf(o), late = o.time + R.extra - R.t * CLOCK;
    sheet(`<div class="bh"><span>Giao Lẹ</span><span>${vnd(save.money)}</span></div><canvas id="big" width="740" height="440"></canvas><div class="in"><h2>Giao cho ${c.n}</h2><b>${o.to}</b><p class="q">“${o.note}”</p>
      <div class="kv"><span>Nhận diện</span><b style="white-space:normal;text-align:right">${c.d}</b></div>${R.pz.open ? '' : `<div class="kv"><span>Chốt: ${D.WALLS[R.pz.wall].n}</span><b>lực ${R.pow}, cần ${R.pz.need}</b></div>`}<div class="kv"><span>Còn lại</span><b>${meters(Math.max(0, o.len - R.dist))} m</b></div><div class="kv"><span>Hạn giao</span><b class="${late < 60 ? 'neg' : ''}">${late >= 0 ? mmss(late) : 'muộn ' + mmss(-late)}</b></div>
      <button class="btn" id="go">Chạy tiếp</button><button class="btn line" id="quit">Hủy đơn</button></div>`);
    drawMap($('big'), o, Math.max(.001, R.dist / o.len));
    $('go').onclick = () => { hideSheet(); R.state = 'ride'; }; $('quit').onclick = () => { R.state = 'ride'; finish(false, true); };
  }
  $('mini').onclick = openPhone;
  document.addEventListener('visibilitychange', () => { if (document.hidden) openPhone(); });

  // ---------- results ----------
  function finish(ok, quit, wall) {
    if (R.state === 'over') return; R.state = 'over'; $('hint').classList.remove('on');
    if (!ok && !quit) { // lost: same order, same boards, try another way
      const run = R, w = D.WALLS[R.pz.wall]; beep(200, .3, 'triangle', .07, 90);
      setTimeout(() => { if (R !== run) return;
        sheet(`<div class="in"><img class="cust" alt="" src="${A.url(A.src[wall ? R.pz.wall : 'hero' + R.wear])}"><h2>${wall ? 'Không đủ lực!' : 'Kiệt sức rồi!'}</h2><p class="q">${wall ? `${w.n}: “${w.win}”` : 'Nằm bẹp dí như cái CV bị từ chối.'}</p>
          ${wall ? `<div class="kv"><span>Lực của bạn</span><b class="neg">${R.pow}</b></div><div class="kv"><span>Cần có</span><b>${R.pz.need}</b></div><div class="kv"><span>Đã chọn</span><b style="white-space:normal;text-align:right">${R.path.join(', ')}</b></div><p class="q">Các bảng vẫn y như cũ. Thử đổi một lựa chọn xem!</p>` : ''}
          <button class="btn" id="again">Chơi lại đơn này</button><button class="btn line" id="give">Bỏ đơn, đền ${vnd(Math.min(10, save.money))}</button></div>`);
        $('again').onclick = () => startRide(run.o); $('give').onclick = () => { run.state = 'ride'; finish(false, true); };
      }, 900); return;
    }
    const o = R.o, c = custOf(o), late = Math.max(0, R.t * CLOCK - o.time - R.extra), rows = [];
    let title, line, face = '', chat = [];
    if (!ok) { title = 'Đã hủy đơn'; line = 'App trừ điểm uy tín, khách trừ điểm nhân phẩm.'; rows.push(['Đền hàng', -Math.min(10, save.money)]); if (Math.round(R.coins)) rows.push([R.coins > 0 ? 'Nhặt dọc đường' : 'Tiêu dọc đường', Math.round(R.coins)]); }
    else {
      const right = R.got === o.cust; face = `<img class="cust" alt="" src="${A.url(A.src['c_' + R.got])}">`;
      title = !right ? 'Giao nhầm người!' : late > 0 ? `Giao muộn ${mmss(late)}` : 'Giao đúng hẹn!';
      const who = A.CUST.find(q => q.id === R.got), talk = pick(Math.random, D.TALK[R.got][!right ? 'wrong' : late > 0 ? 'late' : 'ok']);
      line = `${who.n}: “${talk[0]}”<br>Mình: “${talk[1]}”`;
      chat = [[{ x: (R.end.ids.indexOf(R.got) - 1) * .66, z: R.end.z + .5, h: .78 }, talk[0]], [{ x: R.x, z: 0, h: .62 }, talk[1]]];
      rows.push(['Phí ship + hoa hồng', o.pay]); if (Math.round(R.coins)) rows.push([R.coins > 0 ? 'Nhặt dọc đường' : 'Tiêu dọc đường', Math.round(R.coins)]);
      if (right && !late) rows.push(['Tip đúng giờ', 5 + (R.hits ? 0 : 5)]);
      if (late > 0) rows.push([`Phạt muộn ${mmss(late)}`, -Math.min(o.pay, Math.ceil(late / 60) * o.fine)]);
      if (!right) rows.push(['Đền vì giao nhầm', -Math.round(o.pay * .5)]);
    }
    const sum = rows.reduce((a, q) => a + q[1], 0); save.money = Math.max(0, save.money + sum); save.done++; save.slot++; persist();
    beep(ok ? 523 : 200, .2, 'triangle', .07, ok ? 1046 : 90);
    const run = R, receipt = () => {
      if (R !== run || run.closed) return; run.closed = 1; run.skip = null;
      sheet(`<div class="in">${face}<h2>${title}</h2><p class="q">${line}</p>${rows.map(q => `<div class="kv"><span>${q[0]}</span><b class="${q[1] < 0 ? 'neg' : 'pos'}">${signed(q[1])}</b></div>`).join('')}<div class="kv t"><span>Tổng</span><b>${signed(sum)}</b></div><button class="btn" id="ok">${save.slot >= D.PER_DAY ? 'Về phòng trọ' : 'Xem đơn tiếp theo'}</button></div>`);
      $('ok').onclick = () => save.slot >= D.PER_DAY ? night() : phone('new');
    };
    R.bubbles = [];
    chat.forEach((c, i) => setTimeout(() => { if (!run.closed) { run.bubbles = [{ e: c[0], t: c[1], d: 9 }]; beep(i ? 420 : 600, .08, 'triangle', .05); } }, 150 + i * 1900));
    setTimeout(receipt, chat.length ? 3900 : 700); run.skip = chat.length ? receipt : null; // tap to skip the chat
  }
  function night() { // one job reply per day, rent on the last one
    const i = save.day - 1, rent = D.RENT(save.month), last = save.day >= D.DAYS, m = D.MAIL[i];
    if (!save.mail.includes(i)) save.mail.push(i);
    save.slot = 0; save.day++; let tail = `<button class="btn" id="ok">Ngủ, mai chạy tiếp</button>`, after = () => phone('new');
    if (last) {
      const paid = save.money >= rent; save.day = 1; if (paid) { save.money -= rent; save.month++; } else save.roll++;
      after = () => { sheet(`<div class="in"><img class="cust" alt="" src="${A.url(A.src.bossRent)}"><h2>${paid ? 'Đóng đủ tiền trọ!' : 'Thiếu tiền trọ!'}</h2><p class="q">${paid ? `Bà Sáu: “Giỏi! Tháng sau tăng lên ${vnd(D.RENT(save.month))} nha con.”` : `Bà Sáu: “Thiếu ${vnd(rent - save.money)} nữa. Cô cho khất 5 ngày, đừng có trốn!”`}</p><button class="btn" id="ok">${paid ? 'Tháng ' + save.month + ', chạy tiếp' : 'Con xin cảm ơn cô'}</button></div>`); $('ok').onclick = () => phone('new'); };
      tail = '<button class="btn" id="ok">Có tiếng gõ cửa...</button>';
    }
    persist(); sheet(`<div class="bh"><span>Hộp thư, 23:58</span></div><div class="in"><h2>${m[0]}</h2><p class="q">${m[1]}</p>${tail}</div>`); $('ok').onclick = after;
  }

  // ---------- ride: drawing ----------
  const SKY = { day: ['#5db4ee', '#d5f0ff', '#8fb9d9', '#6c727f'], dusk: ['#f07f5a', '#ffd9a0', '#b9718f', '#6a6678'], rain: ['#7d93a8', '#c3ced8', '#8898a8', '#575f6d'], heat: ['#ff9d2e', '#ffeeb0', '#e3a35c', '#857a74'], cold: ['#9fb4c6', '#e9f0f4', '#a3b4c4', '#69737f'], night: ['#1b2350', '#55508f', '#333a6e', '#444a5e'] };
  const HOUSE = ['#f2d3a0', '#e9a48c', '#a9cfc3', '#f3e3b8', '#b9c6e6', '#e8b7c4'], AWN = ['#e8453a', '#2f8fd8', '#2fa866', '#f2a01c'];
  let hy, py, half;
  const sc = z => CAM / (CAM + z);
  function P(x, y, z) { const s = sc(z), b = R.bend * (1 - s) * (1 - s) * cw * .55; return [cw / 2 + b + (x - R.x * .16 * 1) * half * s, hy + (py - hy) * s - y * half * s, s]; }
  function quad(a, b, c, d, f) { ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); }
  function strip(x0, x1, z0, z1, f, y = 0) { quad(P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1), f); }
  function sprite(name, x, z, w, o = {}) {
    const im = A.img[name]; if (!im.complete || !im.naturalWidth) return; const p = P(x, o.y || 0, z), W = w * half * p[2], H = W * im.naturalHeight / im.naturalWidth;
    if (o.shadow !== 0) { ctx.fillStyle = 'rgba(20,24,34,.22)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], W * .46, W * .1, 0, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(p[0], p[1]); if (o.rot) { ctx.translate(0, -H * (o.piv || 0)); ctx.rotate(o.rot); ctx.translate(0, H * (o.piv || 0)); } if (o.alpha != null) ctx.globalAlpha = o.alpha; if (o.flip) ctx.scale(-1, 1);
    if (o.flash) ctx.filter = 'brightness(1.6)';
    ctx.drawImage(im, -W / 2, -H, W, H); ctx.restore(); return [p[0], p[1] - H, W, H];
  }
  function label(t, x, y, size, fill = '#fff', stroke = '#20242e') { ctx.font = `800 ${size}px "Baloo 2",sans-serif`; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = size * .28; ctx.strokeStyle = stroke; ctx.strokeText(t, x, y); ctx.fillStyle = fill; ctx.fillText(t, x, y); }
  function hpBar(x, y, w, f) { ctx.fillStyle = '#20242e'; ctx.fillRect(x - w / 2 - 2, y - 9, w + 4, 8); ctx.fillStyle = '#ff5a4a'; ctx.fillRect(x - w / 2, y - 7, w * clamp(f, 0, 1), 4); }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (R.shake > 0) ctx.translate(Math.sin(R.t * 90) * 5 * R.shake, 0);
    hy = ch * .31; py = ch * .8; half = Math.min(cw * .43, ch * .27);
    const sky = SKY[R.sky], g = ctx.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); ctx.fillStyle = g; ctx.fillRect(-9, 0, cw + 18, hy + 2);
    R.pan = (R.pan || 0) + R.bend * 1.2; ctx.fillStyle = sky[2]; ctx.globalAlpha = .75;
    for (let i = -1; i < 12; i++) { const w = cw / 8, x = ((i * w - R.pan) % (cw + w * 2) + cw + w * 2) % (cw + w * 2) - w, h = 24 + (i * 37 % 5 + 2) * 9; ctx.fillRect(x, hy - h, w * .8, h); } ctx.globalAlpha = 1;
    ctx.fillStyle = '#c9bda8'; ctx.fillRect(-9, hy, cw + 18, ch - hy);
    // ground in slices so the bend curves smoothly
    const zs = [-3.6, -1.6, -.5, 0, 1.5, 3.5, 6, 9, 13, 18, 25, 35, 50, 80, 160];
    for (const [x0, x1, c] of [[-1.72, 1.72, '#d8cdb8'], [-1.12, 1.12, '#efe9dc'], [-1.06, 1.06, sky[3]], [-1, -.975, '#e8ebf0'], [.975, 1, '#e8ebf0']])
      for (let i = zs.length - 2; i >= 0; i--) strip(x0, x1, zs[i] - .04 * (1 + zs[i] * .1), zs[i + 1], c);
    for (let z = 45 - R.scroll % 4 + 3; z > -5; z -= 4) for (const x of [-.345, .32]) if (z > -4.6) strip(x, x + .025, Math.max(z, -3.6), z + 1.7, '#e8ebf0');
    const list = [];
    const B = 7, off = R.scroll % B, n0 = Math.floor(R.scroll / B);
    for (let i = 7; i >= -1; i--) { const z = i * B - off; for (const s of [-1, 1]) list.push({ z: z + 3.5, f: () => house(n0 + i, s, z, B) }, { z: z + 1, f: () => { const k = (n0 + i) * 2 + (s > 0 ? 1 : 0); if (z > -3.6) k % 3 === 1 ? sprite('pole', s * 1.34, z + 1, .5, { shadow: 0 }) : sprite('tree', s * 1.4, z + 1, .62, { shadow: 0 }); } }); }
    for (const e of R.ents) list.push({ z: e.z, f: () => ent(e) });
    list.push({ z: 0, f: () => { if (R.inv > 0 && R.state === 'ride' && Math.floor(R.t * 14) % 2) return; const q = sprite('hero' + R.wear, R.x, 0, .44, { rot: R.dx + (reduce ? 0 : Math.sin(R.t * 22) * .008), y: reduce ? 0 : Math.abs(Math.sin(R.t * 17)) * .012 }); if (q && R.shield) { ctx.strokeStyle = 'rgba(120,220,255,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(q[0], q[1] + q[3] / 2, q[2] * .62, q[3] * .58, 0, 0, TAU); ctx.stroke(); } } });
    for (const s of R.shots) list.push({ z: s.z, f: () => shot(s) });
    for (const f of R.fx) if (f.img) list.push({ z: f.z, f: () => sprite(f.img, f.x, f.z, f.dw || .36, { rot: f.fly * f.a * 7, piv: .5, y: Math.sin(Math.min(1, f.a) * Math.PI) * .7, alpha: 1 - Math.max(0, f.a - .7) * 2.4, shadow: 0 }) });
    list.sort((a, b) => b.z - a.z).forEach(q => { if (q.z > -3.6) q.f(); });
    // destination pin on the horizon
    if (!R.end) { const p = P(0, 0, 60), y = hy - 14 + (reduce ? 0 : Math.sin(R.t * 3) * 3); ctx.fillStyle = '#12924f'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p[0], y - 22, 12, Math.PI * .85, Math.PI * .15); ctx.lineTo(p[0], y); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p[0], y - 23, 4.5, 0, TAU); ctx.fill(); label(meters(Math.max(0, R.o.len - R.dist)) + ' m', p[0], y - 41, 15); label(custOf(R.o).n, p[0], y - 59, 14, '#d6ffe2'); }
    for (const f of R.fx) if (f.t) { const p = P(f.x, f.y + f.a * .5, Math.max(-.5, f.z)); ctx.globalAlpha = clamp(2.2 - f.a * 2, 0, 1); label(f.t, clamp(p[0], 60, cw - 60), p[1], clamp(30 * p[2], 14, 24), f.c); ctx.globalAlpha = 1; }
    R.bubbles.forEach(bubble);
    const lead = P(R.x, .7, 0); health(lead[0], lead[1] - 8);
    if (R.gun !== 'dep') { ctx.fillStyle = '#20242e'; ctx.fillRect(lead[0] - 26, lead[1] + 4, 52, 7); ctx.fillStyle = '#ffc21a'; ctx.fillRect(lead[0] - 24, lead[1] + 6, 48 * clamp(R.gunT / 13, 0, 1), 3); }
    if (R.sky === 'rain' && !reduce) { ctx.strokeStyle = 'rgba(235,245,255,.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 46; i++) { const x = (i * 97.3 + R.t * 60) % (cw + 40), y = (i * 53.7 + R.t * 760) % ch; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17); } ctx.stroke(); }
    if (R.sky === 'heat') { const sx = cw * .78, sy = hy * .52; ctx.fillStyle = 'rgba(255,250,210,.35)'; ctx.beginPath(); ctx.arc(sx, sy, 48 + (reduce ? 0 : Math.sin(R.t * 3) * 4), 0, TAU); ctx.fill(); ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(sx, sy, 28, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,170,40,.13)'; ctx.fillRect(-9, 0, cw + 18, ch); }
    if (R.sky === 'cold') { ctx.fillStyle = 'rgba(215,232,245,.2)'; ctx.fillRect(-9, 0, cw + 18, ch); if (!reduce) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = (i * 143 + R.t * 330) % (cw + 200) - 100, y = ch * (.2 + (i * 37 % 60) / 100); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 9, x + 64, y); ctx.stroke(); } } }
    if (R.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${R.flash * .7})`; ctx.fillRect(-9, 0, cw + 18, ch); }
    if (R.sky === 'night') { const p = P(R.x, 0, 0), h = ctx.createRadialGradient(p[0], p[1] - ch * .2, cw * .2, p[0], p[1] - ch * .2, ch * .7); h.addColorStop(0, 'rgba(16,20,50,0)'); h.addColorStop(1, 'rgba(16,20,50,.5)'); ctx.fillStyle = h; ctx.fillRect(-9, 0, cw + 18, ch); }
  }
  // Face and bar over the rider: green, amber, then a pulsing red; purple whenever sick from the weather.
  function health(x, y) {
    const f = R.hp / R.full, ill = R.buff.sick || R.buff.sun || R.buff.cold, low = R.hp <= 1, hurt = R.inv > .7, w = 66, r = 13;
    R.hpv = R.hpv == null ? f : R.hpv + (f - R.hpv) * .12;
    const col = low ? '#f04a3a' : f < .99 ? '#ffb52e' : '#4fd07a', k = low && !reduce ? 1 + Math.sin(R.t * 10) * .09 : 1;
    ctx.save(); ctx.translate(clamp(x, 52, cw - 52), y); ctx.scale(k, k); ctx.lineJoin = ctx.lineCap = 'round';
    ctx.fillStyle = '#20242e'; ctx.beginPath(); ctx.roundRect(-w / 2 + 2, -8, w + 11, 16, 8); ctx.fill();
    ctx.fillStyle = '#565e70'; ctx.beginPath(); ctx.roundRect(-w / 2 + 5, -5, w + 5, 10, 5); ctx.fill();
    const full = w - 9, bw = full * clamp(R.hpv, 0, 1); if (bw > 1) { ctx.fillStyle = ill ? '#a77be8' : col; ctx.beginPath(); ctx.roundRect(-w / 2 + 14, -5, bw, 10, [0, 5, 5, 0]); ctx.fill(); }
    ctx.strokeStyle = '#20242e'; ctx.lineWidth = 2; for (let i = 1; i < R.full; i++) { const q = -w / 2 + 14 + full * i / R.full; ctx.beginPath(); ctx.moveTo(q, -5); ctx.lineTo(q, 5); ctx.stroke(); }
    ctx.translate(-w / 2 + 2, 0); ctx.fillStyle = ill ? '#b48cf0' : low ? '#ff8f80' : f < .99 ? '#ffd15c' : '#ffe15c'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.lineWidth = 2; ctx.fillStyle = '#20242e'; const line = (...p) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[2], p[3], p[4], p[5]); ctx.stroke(); };
    if (hurt) for (const e of [-5, 5]) { line(e - 2.5, -5, e, -3, e + 2.5, -1); line(e + 2.5, -5, e, -3, e - 2.5, -1); }
    else if (ill) for (const e of [-5, 5]) line(e - 3, -3, e, 0, e + 3, -3);
    else for (const e of [-4.5, 4.5]) { ctx.beginPath(); ctx.arc(e, -3, 1.9, 0, TAU); ctx.fill(); }
    if (ill || hurt) { line(-5, 6, -2.5, 2, 0, 5); line(0, 5, 2.5, 8, 5, 4); } else if (low) line(-5, 7, 0, 1, 5, 7); else if (f < .99) line(-4, 5, 0, 5, 4, 5); else line(-6, 2, 0, 10, 6, 2);
    if (low || ill) { ctx.fillStyle = '#7fd0ff'; ctx.beginPath(); ctx.arc(9, -8, 3, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  function house(k, s, z, B) {
    const id = Math.abs(k * 7 + (s > 0 ? 3 : 0)), a = Math.max(z, -3.6), b = z + B - .25; if (b < -3.4) return;
    const h = 1.5 + id % 4 * .38, x = s * 1.72, col = HOUSE[id % HOUSE.length], u = f => lerp(z, z + B - .25, f), vis = f => Math.max(u(f), -3.6);
    if (z > -3.4) quad(P(x, 0, z), P(x + s * 2, 0, z), P(x + s * 2, h, z), P(x, h, z), '#8d8478'); // end wall
    quad(P(x, 0, a), P(x, 0, b), P(x, h, b), P(x, h, a), col);
    const win = (f0, f1, y0, y1, c) => { if (u(f1) > -3.5) quad(P(x, y0, vis(f0)), P(x, y0, u(f1)), P(x, y1, u(f1)), P(x, y1, vis(f0)), c); };
    win(.1, .9, 0, .52, R.sky === 'night' ? '#ffdf94' : '#5c6675');
    for (let y = .86; y + .3 < h; y += .46) { const c = R.sky === 'night' && (id + y * 10 | 0) % 2 ? '#ffdf94' : '#7fa9c4'; win(.14, .4, y, y + .28, c); win(.58, .84, y, y + .28, c); }
    const aw = AWN[id % 4]; quad(P(x, .68, a), P(x, .68, b), P(x - s * .26, .54, b), P(x - s * .26, .54, a), aw);
    if (z > -1 && z < 24) { const p = P(x - s * .2, .74, z + .4), w = .5 * half * p[2], H = w * .36, t = ['PHỞ', 'CÀ PHÊ', 'NET', 'SỬA XE', 'BÚN CHẢ', 'TẠP HÓA', 'CẮT TÓC'][id % 7]; ctx.fillStyle = aw; ctx.fillRect(p[0] - w / 2, p[1] - H, w, H); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `800 ${H * .7}px "Baloo 2",sans-serif`; ctx.fillText(t, p[0], p[1] - H * .24, w * .92); }
  }
  const seen = (w, z) => w * (1 + .45 * (1 - sc(Math.max(0, z)))); // draw far things a little bigger than true perspective so they read early
  function ent(e) {
    if (e.t === 'e') { const k = D.KINDS[e.k], q = sprite(e.k, e.x, e.z, seen(k.dw, e.z), { flash: e.f > 0, flip: k.walk && Math.cos(R.t * 1.3 + e.ph) < 0 && e.k === 'chicken', rot: k.walk || e.k === 'bot' ? Math.sin(R.t * 8 + e.ph) * .06 : 0 }); if (q && e.hp < e.max && e.max > 1.9) hpBar(q[0], q[1], Math.max(18, q[2] * .7), e.hp / e.max); }
    else if (e.t === 'over') sprite(e.k, e.x, e.z, D.OVERTAKE[e.k].dw, { rot: Math.cos(R.t * 1.1 + e.ph) * .03 });
    else if (e.t === 'hole') { const p = P(e.x, 0, e.z), w = seen(.27, e.z) * half * p[2]; ctx.fillStyle = '#2b2f3a'; ctx.beginPath(); ctx.ellipse(p[0], p[1], w, w * .34, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#7a93a8'; ctx.beginPath(); ctx.ellipse(p[0], p[1] + w * .06, w * .68, w * .2, 0, 0, TAU); ctx.fill(); }
    else if (e.t === 'crate') { const q = sprite('crate', e.x, e.z, seen(.5, e.z), { flash: e.f > 0 }); if (q) { const im = e.c === 'coffee' || e.c === 'horn' || e.c === 'mend' ? null : A.img[D.WEAPONS[e.c].img]; if (im) ctx.drawImage(im, q[0] - q[2] * .16, q[1] - q[2] * .5, q[2] * .32, q[2] * .32 * im.naturalHeight / im.naturalWidth); else label({ coffee: 'CÀ PHÊ', horn: 'CÒI', mend: 'NƯỚC MÍA' }[e.c], q[0], q[1] - 8, clamp(q[2] * .3, 11, 22)); hpBar(q[0], q[1] + q[3] + 12, q[2], e.hp / e.max); } }
    else if (e.t === 'debt') sprite('debt', e.x, e.z, seen(.5, e.z), { flash: e.f > 0, rot: Math.sin(R.t * 14) * .1 });
    else if (e.t === 'boss') { const q = sprite(e.k, e.x, e.z, D.BOSSES[e.k].dw * 1.35, { flash: e.f > 0, rot: Math.sin(R.t * 3) * .03 }); if (q) hpBar(q[0], q[1] - 3, q[2], e.hp / e.max); }
    else if (e.t === 'jd') { const p = P(e.x, .2, e.z), s = clamp(30 * p[2], 11, 21); ctx.font = `800 ${s}px "Baloo 2",sans-serif`; const w = ctx.measureText(e.s).width + s; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#d92d20'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(p[0] - w / 2, p[1] - s * 1.1, w, s * 1.6, 5); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d92d20'; ctx.textAlign = 'center'; ctx.fillText(e.s, p[0], p[1] + s * .05); }
    else if (e.t === 'wall') { strip(-1.06, 1.06, e.z - .3, e.z + .5, '#ffcf33'); [-.66, 0, .66].forEach((x, i) => sprite(e.k, x, e.z, .7, { flash: e.f > 0, rot: Math.sin(R.t * 5 + i) * .025 })); if (e.f > 0) e.f -= STEP; const p = P(0, .95, e.z); label('CẦN LỰC ' + e.need, p[0], p[1], clamp(46 * p[2], 15, 34), R.pow >= e.need ? '#b8ffcb' : '#ffb3a8'); }
    else if (e.t === 'gate' || e.t === 'pow') e.g.forEach((q, i) => {
      const x0 = i ? .03 : -1, x1 = i ? 1 : -.03, a = P(x0, 0, e.z), b = P(x1, 0, e.z), t = P(x0, .82, e.z), bd = q.big ? q : D.BOARDS[q.k], w = b[0] - a[0], h = a[1] - t[1], mine = e.z < 20 && (R.x < 0 ? 0 : 1) === i;
      // one color per kind of board, never good versus bad: orange = strength, navy = trade, purple = weather
      ctx.globalAlpha = e.z < 20 && !mine ? .72 : 1; ctx.fillStyle = e.t === 'pow' ? '#d65408' : e.wx ? '#5c3ea0' : '#1d3f72'; ctx.fillRect(a[0], t[1], w, h); ctx.globalAlpha = 1;
      ctx.strokeStyle = mine ? '#ffd84a' : '#fff'; ctx.lineWidth = Math.max(2, (mine ? 10 : 5) * a[2]); ctx.strokeRect(a[0], t[1], w, h);
      const mx = a[0] + w / 2, fit = (t, f, max) => { ctx.font = f.replace('$', 20); return Math.min(max, 20 * w * .9 / ctx.measureText(t).width); }, BF = '700 $px "Be Vietnam Pro",sans-serif';
      const row = (x, y, c, k) => { const z = fit(x, BF, h * k); ctx.font = BF.replace('$', z); ctx.fillStyle = c; ctx.fillText(x, mx, t[1] + h * y); };
      ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = `${h * .26}px sans-serif`; ctx.fillText(bd.i, mx, t[1] + h * .29);
      label(bd.big, mx, t[1] + h * .55, fit(bd.big, '800 $px "Baloo 2",sans-serif', h * .24));
      if (h > 36) { if (bd.up) { row('▲ ' + bd.up, .74, '#9dffb4', .135); row('▼ ' + bd.down, .91, '#ffb9ae', .135); } else row(bd.e, .79, '#fff', .16); }
    });
    else if (e.t === 'end') { strip(-1.06, 1.06, e.z, e.z + .7, '#12924f'); e.ids.forEach((id, i) => { const q = sprite('c_' + id, (i - 1) * .66, e.z + .5, .42, { rot: Math.sin(R.t * 6 + i * 2) * .04 }); }); }
  }
  function shot(s) { const W = D.WEAPONS[s.g]; if (!W.img) { const p = P(s.x, .22, s.z), w = .2 * half * p[2]; ctx.strokeStyle = 'rgba(255,224,110,.9)'; ctx.lineWidth = Math.max(1.5, 5 * p[2]); ctx.beginPath(); ctx.arc(p[0], p[1] + w * .7, w, Math.PI * 1.2, Math.PI * 1.8); ctx.arc(p[0], p[1] + w * .7, w * .6, Math.PI * 1.8, Math.PI * 1.2, true); ctx.stroke(); return; } sprite(W.img, s.x, s.z, W.size, { y: .2, rot: s.g === 'cv' ? Math.sin(s.a * 16) * .4 : s.a * 15, piv: .5, shadow: 0 }); }
  function bubble(b) {
    const e = b.e, kind = D.KINDS[e.k] || D.OVERTAKE[e.k] || D.BOSSES[e.k], h = e.h || (e.t === 'debt' ? .72 : 0) || (e.t === 'boss' ? 1.35 : kind ? kind.dw * (e.t === 'over' ? 1.3 : .95) : .55), p = P(e.x, h, Math.max(-2.4, e.z));
    ctx.font = '700 14px "Be Vietnam Pro",sans-serif'; const w = Math.min(cw - 12, ctx.measureText(b.t).width + 20), x = clamp(p[0], w / 2 + 6, cw - w / 2 - 6), y = clamp(p[1] - 12, 128, ch - 50);
    ctx.globalAlpha = Math.min(1, b.d * 4); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#20242e'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 28, w, 28, 10); ctx.fill(); ctx.stroke();
    const tx = clamp(p[0], x - w / 2 + 14, x + w / 2 - 14); ctx.beginPath(); ctx.moveTo(tx - 6, y - 1.5); ctx.lineTo(tx, y + 8); ctx.lineTo(tx + 6, y - 1.5); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#20242e'; ctx.textAlign = 'center'; ctx.fillText(b.t, x, y - 9, w - 14); ctx.globalAlpha = 1;
  }

  // ---------- input and loop ----------
  let drag = null; const keys = {};
  cv.addEventListener('pointerdown', e => { if (!R) return; if (R.skip) { R.skip(); return; } drag = { x: e.clientX, t: R.tx }; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* synthetic pointer */ } });
  cv.addEventListener('pointermove', e => { if (drag && R) R.tx = clamp(drag.t + (e.clientX - drag.x) / half * 1.35, -.86, .86); });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { drag = null; }));
  addEventListener('keydown', e => { keys[e.key.toLowerCase()] = 1; if (e.key === 'Escape') openPhone(); }); addEventListener('keyup', e => { keys[e.key.toLowerCase()] = 0; });
  let last = 0, acc = 0;
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now; if (!R) return;
    acc += dt; while (acc >= STEP) { acc -= STEP; if (R.state === 'ride') { const d = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0); if (d) R.tx = clamp(R.tx + d * STEP * 2.3, -.86, .86); update(STEP); } }
    draw();
  }
  save.story ? phone('new') : story(0);
  requestAnimationFrame(frame);
}
