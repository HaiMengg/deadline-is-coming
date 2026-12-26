{
  const D = window.DATA, A = window.ART, $ = id => document.getElementById(id);
  const KEY = 'shipper.deadline.v4', TAU = Math.PI * 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const cash = k => '💵 ' + Math.round(k); // money is always written icon first, then the number
  const signed = k => '💵 ' + (k < 0 ? '−' : '+') + Math.abs(Math.round(k));
  // One real second is one minute on the street clock. clock(order, minutes since setting off) -> "09:12"
  const two = n => String(n).padStart(2, '0'), clock = (o, t) => { const q = Math.floor(o.start * 60 + t + 1e-6); return two(Math.floor(q / 60) % 24) + ':' + two(q % 60); };
  const mins = t => Math.max(1, Math.ceil(t)) + ' phút';
  function rng(seed) { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h += 0x6d2b79f5; let t = Math.imul(h ^ h >>> 15, 1 | h); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- save ----------
  const fresh = () => ({ story: 0, money: 0, level: 1, stars: {}, rent: 0, late: 0, read: 0, up: { box: 0, dmg: 0, hat: 0 } }) // level = the furthest one unlocked;
  let save = fresh();
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) save = { ...save, ...s, up: { ...save.up, ...s.up } }; } catch (e) { /* storage blocked or empty */ }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage blocked */ } };

  // ---------- sound ----------
  let ac;
  let wood = null; // the barrel's cracking sound: decoded once the first tap has allowed audio, then played on demand
  function loadWood() { wood = 0; ac.decodeAudioData(Uint8Array.from(atob(A.barrel.snd), c => c.charCodeAt(0)).buffer, b => { wood = b; }, () => { /* the beep stands in */ }); }
  function crack() {
    if (!wood) return beep(170, .18, 'square', .06, 60);
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = wood; g.gain.value = .6; s.connect(g).connect(ac.destination); s.start();
  }
  function beep(f, d = .07, type = 'triangle', vol = .04, to) {
    try {
      ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume(); if (wood === null) loadWood();
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
      if (to) o.frequency.linearRampToValueAtTime(to, ac.currentTime + d);
      g.gain.value = vol; g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
    } catch (e) { /* no audio */ }
  }

  // ---------- screens ----------
  const show = id => document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id || (id === 'home' && s.id === 'ride'))); // home sits on top of the live street
  // Outlined icons used across the game. Text may contain these emoji; they are swapped for the drawings on the page and on the canvas.
  const ICONS = { '❤️': { d: 'M0 13C-22 -2 -13 -17 0 -7C13 -17 22 -2 0 13Z', c: '#ff4d4d', n: 'tim' }, '🛡️': { d: 'M0 -14C4 -10 9 -9 13 -9C13 3 9 10 0 14C-9 10 -13 3 -13 -9C-9 -9 -4 -10 0 -14Z', c: '#4aa8ff', n: 'khiên' } }, ICON = /(❤️|🛡️)/;
  const icons = html => html.replace(/❤️|🛡️/g, k => k === '❤️' ? '<em class="ico hrt" role="img" aria-label="tim"></em>' : `<svg class="ico" viewBox="-18 -18 36 36" role="img" aria-label="${ICONS[k].n}"><path d="${ICONS[k].d}" fill="${ICONS[k].c}" stroke="#20242e" stroke-width="6" paint-order="stroke" stroke-linejoin="round"/></svg>`);
  function sheet(html) { $('box').innerHTML = icons(html); $('sheet').classList.add('on'); $('box').scrollTop = 0; }
  const hideSheet = () => $('sheet').classList.remove('on');

  // Two reels: the opening, and the one for rent that is due but not paid.
  const REELS = { intro: { pics: A.story, caps: D.STORY, go: 'Mở app Giao Lẹ', end: () => { save.story = 1; persist(); phone(); } }, late: { pics: A.late, caps: D.LATE, go: 'Chạy tiếp kiếm tiền', end: () => { save.late = 1; persist(); home(LAST); } } };
  let page = 0, reel = REELS.intro;
  function story(i, name) {
    if (name) reel = REELS[name]; page = i; R = null; hideSheet(); show('story'); const end = i === reel.caps.length - 1;
    $('dots').innerHTML = reel.caps.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('');
    $('pic').innerHTML = `<img alt="" src="${A.url(reel.pics[i])}">`; $('cap').textContent = reel.caps[i]; $('next').textContent = end ? reel.go : 'Tiếp';
  }
  $('next').onclick = () => { beep(520, .06); page < reel.caps.length - 1 ? story(page + 1) : reel.end(); };
  $('pic').onclick = () => $('next').click();
  $('skip').onclick = () => reel.end();

  // ---------- orders ----------
  function route(r, corners) { // north-up polyline on a unit map, shop -> customer
    const pts = [[.5, .5]]; let dir = Math.floor(r() * 4), n = corners + 1, same = 0, was = 0;
    for (let i = 0; i < n; i++) { const l = .14 + r() * .16, [x, y] = pts[pts.length - 1], v = [[0, -1], [1, 0], [0, 1], [-1, 0]][dir]; pts.push([x + v[0] * l, y + v[1] * l]); let q = r() < .5 ? 1 : 3; if (q === was && ++same > 1) { q = 4 - q; } if (q !== was) same = 0; was = q; dir = (dir + q) % 4; }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), s = .62 / Math.max(b - a, d - c, .3);
    const P = pts.map(p => [.5 + (p[0] - (a + b) / 2) * s, .5 + (p[1] - (c + d) / 2) * s]);
    const seg = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), tot = seg.reduce((x, y) => x + y, 0);
    const turns = []; let acc = 0;
    for (let i = 0; i < seg.length - 1; i++) { acc += seg[i] / tot; const u = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], w = [P[i + 2][0] - P[i + 1][0], P[i + 2][1] - P[i + 1][1]]; turns.push({ at: acc, dir: Math.sign(u[0] * w[1] - u[1] * w[0]) }); }
    return { P, seg, tot, turns };
  }
  function makeLevel(n) { // one order per level, always the same road so a retry can be planned
    const lv = D.LEVELS[n - 1], id = 'level' + n, r = rng(id), k = Math.floor(r() * D.ITEMS.length);
    return { ...lv, id, n, item: D.ITEMS[k], shop: D.SHOPS[k], from: `Số ${1 + Math.floor(r() * 90)} ${pick(r, D.STREETS)}`, to: `Số ${1 + Math.floor(r() * 90)} ${pick(r, D.STREETS)}`,
      time: Math.ceil((lv.len / V * lv.ease + 2.5 + (lv.boss ? 11 : 0) + lv.lights.length * 3) / 5) * 5, route: route(r, lv.turns) };
  }
  const custOf = o => A.CUST.find(c => c.id === o.cust);
  const meters = u => Math.round(u * 3 / 10) * 10;

  let sel = 0;
  const LAST = D.LEVELS.length, starRow = n => `<span class="st" role="img" aria-label="${n} trên 3 sao">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
  function home(n) {
    sel = Math.min(n || sel || save.level, save.level, LAST); idle(); show('home'); hideSheet(); resize();
    $('hcash').textContent = cash(save.money);
    $('wing').innerHTML = `<b>LEVEL ${sel}</b><span>${D.LEVELS[sel - 1].name}</span>`;
    $('lv').innerHTML = D.LEVELS.map((l, i) => { const k = i + 1, lock = k > save.level; return `<button data-lv="${k}" class="${k === sel ? 'on' : ''}" ${lock ? 'disabled' : ''} aria-label="Level ${k}${lock ? ', chưa mở' : ''}"><b>${k}</b>${l.boss && !save.stars[k] ? '<span class="st">BOSS</span>' : starRow(save.stars[k] || 0)}</button>`; }).join('');
    const first = save.level < 2; // the very first visit only shows the road and Play
    $('home').classList.toggle('first', first); $('play').textContent = 'PLAY'; $('mailb').classList.toggle('new', save.level - 1 > save.read);
    $('pay').hidden = !!save.rent; $('pay').className = save.money >= D.RENT ? 'ok' : ''; $('pay').innerHTML = `Đóng trọ<b>${cash(D.RENT)}</b>`; // grey until there is enough money
    $('ups').innerHTML = icons(Object.entries(D.UP).map(([k, u]) => { const l = save.up[k], p = u.price[l], max = l >= u.max; return `<div class="uc"><b>${u.n}</b><i>${u.i}</i><span>${Array.isArray(u.d) ? u.d[Math.min(l, u.max - 1)] : u.d}</span><button data-up="${k}" ${max || save.money < p ? 'disabled' : ''} aria-label="Mua ${u.n}">${max ? 'Tối đa' : cash(p)}</button></div>`; }).join(''));
  }
  function phone(n) { // the delivery app: only this level's order
    R = null; show('phone'); hideSheet(); sel = Math.min(n || sel || save.level, save.level, LAST);
    $('pnow').textContent = clock(D.LEVELS[sel - 1], 0); // the hour this order comes in
    const f = $('feed'); f.scrollTop = 0;
    const o = makeLevel(sel), again = sel < save.level;
    f.innerHTML = `<article class="card"><div class="oh"><div class="who"><i style="background-image:url(&quot;${A.url(A.src['c_' + o.cust]).replace(/'/g, '%27')}&quot;)"></i><div><span class="fine">Người đặt</span><b>${custOf(o).n}</b></div></div><span class="pay">${cash(again ? o.pay / 2 : o.pay)}</span></div><h3>${o.item}</h3>
        <canvas id="omap" width="640" height="400"></canvas><p class="pt"><b>${o.shop}</b><span>${o.from}</span></p><p class="pt to"><b>Giao tới</b><span>${o.to}</span></p>
        <p class="tip"><small>Ghi chú của khách</small>“${o.note}”</p><div class="ft"><span class="fine">Giao trước ${clock(o, o.time)}</span><button class="btn" data-go="${sel}">Nhận đơn</button></div></article>`;
    drawMap(f.querySelector('canvas'), o, 0);
  }
  $('play').onclick = () => { beep(520, .12, 'triangle', .05, 900); save.story ? phone() : story(0, 'intro'); };
  $('back').onclick = () => home(); $('pay').onclick = () => payRent(); $('tale').onclick = () => story(0, 'intro');
  $('mailb').onclick = () => { beep(500, .05); mailbox(); };
  $('feed').onclick = e => { const b = e.target.closest('[data-go]'); if (b) startRide(makeLevel(+b.dataset.go)); };
  $('lv').onclick = e => { const b = e.target.closest('button'); if (b) { beep(500, .05); home(+b.dataset.lv); } };
  $('ups').onclick = e => {
    const k = e.target.dataset.up; if (!k) return; const p = D.UP[k].price[save.up[k]];
    if (save.money >= p) { save.money -= p; save.up[k]++; persist(); beep(700, .12, 'triangle', .05, 1100); home(); }
  };

  // ---------- map ----------
  function along(rt, t) { let d = clamp(t, 0, 1) * rt.tot; for (let i = 0; i < rt.seg.length; i++) { if (d <= rt.seg[i] || i === rt.seg.length - 1) { const f = Math.min(1, d / rt.seg[i]), a = rt.P[i], b = rt.P[i + 1]; return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), a: Math.atan2(b[1] - a[1], b[0] - a[0]), i }; } d -= rt.seg[i]; } }
  function drawMap(c, o, t, zoom = 1) {
    const g = c.getContext('2d'), W = c.width, H = c.height, S = zoom > 1 ? Math.max(W, H) * zoom : Math.min(W, H / .8), // the whole route fits when not zoomed in
       me = along(o.route, t), k = S / 184;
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
  const TANK = 520, V = 6.3, KV = 9, FAR = 52, CAM = 9, STEP = 1 / 60;
  let R = null, cw = 0, ch = 0, dpr = 1;
  const cv = $('cv'), ctx = cv.getContext('2d');
  function resize() { const b = cv.getBoundingClientRect(); if (!b.width) return; dpr = Math.min(2, window.devicePixelRatio || 1); cw = b.width; ch = b.height; cv.width = cw * dpr; cv.height = ch * dpr; }
  window.addEventListener('resize', resize);

  // Three boards, two sides each: plus or minus hearts. The roadblock needs o.need of what a perfect run collects,
  // so early levels forgive a wrong side and later ones only a crash.
  const add = (p, n) => Math.max(1, p + n), runPath = (g, path, p) => path.reduce((q, c, i) => add(q, g[i][c].add), p);
  function puzzle(o) {
    const r = rng(o.id + 'puzzle'), W = D.POWER, best = [];
    const g = [0, 1, 2].map(i => { const a = 4 + i + Math.floor(r() * 4), b = r() < .5 ? -1 - Math.floor(r() * 3) : 1 + Math.floor(r() * (a - 2)), left = r() < .5; best.push(left ? 0 : 1); return left ? [W(a), W(b)] : [W(b), W(a)]; });
    return { g, need: Math.floor(runPath(g, best, 2) * o.need), best, wall: pick(r, Object.keys(D.WALLS)) };
  }
  // Every obstacle needs a strength (req): strong enough drives it off the road, otherwise it has to be dodged.
  const kindFor = (r, o, req) => { const fit = o.kinds.filter(k => D.KINDS[k].req[0] <= req && req <= D.KINDS[k].req[1]); return pick(r, fit.length ? fit : o.kinds); };
  function plan(o) {
    const r = rng(o.id + 'plan'), ev = [], L = o.len, pz = puzzle(o), mid = .43 * L;
    const fixed = [[.13, 'pow'], [.28, 'pow'], o.gate && [.43, 'gate'], [.58, 'pow'], o.crate && [.665, 'crate'], [.75, 'wall']].filter(Boolean).map(f => ({ s: f[0] * L, t: f[1] })).concat(o.lights.flatMap(p => [{ s: p, t: 'pad', x: r() < .5 ? 0 : 1 }, { s: p + 34, t: 'light' }])).sort((a, b) => a.s - b.s);
    // keep a clear stretch around boards so there is time to choose a side, then dodge
    const CLEAR = { gate: [12, 15], pow: [12, 15], crate: [9, 10], wall: [13, 14], pad: [9, 34], light: [0, 8] }, free = x => { for (const f of fixed) if (x > f.s - CLEAR[f.t][0] && x < f.s + CLEAR[f.t][1]) return f.s + CLEAR[f.t][1]; return x; };
    let nth = 0; fixed.forEach(f => ev.push({ s: f.s, t: f.t, x: f.x, wx: f.t === 'gate' && o.wx, low: f.t === 'gate' && o.low, g: f.t === 'pow' ? pz.g[nth++] : null }));
    if (o.wx) ev.push({ s: mid - 64, t: 'wx' });
    const boards = fixed.filter(f => f.t === 'pow'), power = x => runPath(pz.g, pz.best.slice(0, boards.filter(b => b.s < x).length), 2);
    let s = 26;
    while (s < L - 26) { // leave the last stretch free for spotting the customer
      const f = free(s); if (f !== s) { s = f; continue; }
      const q = r();
      if (q < o.bots) ev.push({ s, t: 'horde', n: 1 + Math.floor(r() * 2), x: r() * 1.2 - .6 });
      else if (q > .93 && o.n > 1) ev.push({ s, t: 'hole', x: r() * 1.4 - .7 });
      else { const p = power(s), req = Math.max(1, Math.round(r() < o.red ? p + 1 + r() * p * .4 : p * (.3 + r() * .6))); ev.push({ s, t: 'e', k: kindFor(r, o, req), req, x: r() * 1.4 - .7 }); }
      s += o.gap + r() * 4;
    }
    if (o.boss) ev.push({ s: L * .84, t: 'boss' });
    if (o.debt) ev.push({ s: mid + FAR + 4, t: 'debt' }); // shows up only after the middle board is behind
    if (o.over) for (let p = L * (.08 + r() * .06); p < L * .9; p += V * (9 + r() * 6)) if (!fixed.some(f => f.t !== 'crate' && f.t !== 'light' && f.s > p + 8 && f.s < p + 30)) ev.push({ s: p, t: 'over', k: pick(r, Object.keys(D.OVERTAKE)), aim: r() < .7, x: r() * 1.4 - .7 });
    ev.sort((a, b) => a.s - b.s);
    return { ev, r, pz };
  }

  function newRide(o, p) {
    R = { o, ...p, dist: 0, scroll: 0, t: 0, x: 0, tx: 0, shield: save.up.hat, buff: {}, pow: 2 + save.up.box, path: [], fuel: o.low ? o.len * .66 / TANK : 1, sky: o.weather, flash: 0, wear: '', cough: 0, extra: 0, dx: 0, ents: [], fx: [], bubbles: [], coins: 0, slow: 0, inv: 0, shake: 0, boss: null, end: null, state: 'ride', bend: 0, puffs: [], puffIn: 0, pan: 0, sway: 0, overAt: 0, hits: 0 };
  }
  function idle() { newRide(makeLevel(sel), { ev: [], pz: null }); R.state = 'home'; } // the bike cruising behind the home screen
  function startRide(o) {
    newRide(o, plan(o));
    hideSheet(); show('ride'); resize(); hudAt = 0; hint(o.n > 1 ? `Level ${o.n}: ${o.tip}` : 'Kéo ngang để lái. Số lớn hơn số của bạn thì né!', 4.5); $('buffs').innerHTML = '';
    beep(180, .3, 'sawtooth', .03, 420);
  }
  let hintT = 0;
  function hint(t, s = 2) { $('hint').innerHTML = icons(t); $('hint').classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => $('hint').classList.remove('on'), s * 1000); }

  const say = (e, t, d = 1.9) => { if (R.bubbles.length < 2 && !(e.t === 'e' && R.ents.some(g => (g.t === 'gate' || g.t === 'pow' || g.t === 'wall') && g.z > 0 && g.z < 24))) R.bubbles.push({ e, t, d }); };
  const pop = (t, x, z, c = '#fff', y = .5) => R.fx.push({ t, x, z, y, c, a: 0 });
  const OUCH = ['Không sao... chắc vậy!', 'Ui, cái lưng của tui!', 'Đau hơn bị HR từ chối!', 'Fix sau, giao trước!'];
  const mend = n => { R.pow = Math.max(1, R.pow + n); };
  const bump = () => Math.min(R.pow, Math.max(1, Math.round(R.pow * .25 * (1 - save.up.dmg * .25)))); // hearts lost in a crash
  function crash(e, why) {
    if (R.inv > 0 || R.state !== 'ride') return;
    R.inv = 1.3; R.shake = reduce ? 0 : .35;
    if (R.shield > 0) { R.shield--; hint('🛡️ chặn rồi, không mất ❤️!', 1.6); beep(500, .2, 'triangle', .06, 250); return; }
    R.slow = 1.2; R.hits++; const lost = bump(); R.pow -= lost; beep(150, .22, 'sawtooth', .06, 70); pop(`−${lost} ❤️`, R.x, 0, '#ffb3a8', .95);
    if (why) hint(why, 1.8);
    if (R.pow <= 0) { hudAt = 0; hud(); return finish(false); }
    say({ x: R.x, z: 0, h: .695 }, OUCH[R.hits % OUCH.length], 1.4);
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
    if (b.hp) mend(b.hp);
    pop(b.up, R.x, 1, '#b8ffcb', .9); hint(b.n, 2); beep(520, .2, 'triangle', .06, 1000);
  }
  function pickPower(op) {
    const was = R.pow, up = op.add > 0; R.pow = add(was, op.add); R.path.push(op.big);
    pop(`❤️ ${was} → ${R.pow}`, R.x, 1, up ? '#ffe08a' : '#ffb3a8', .9); beep(up ? 520 : 300, .22, 'triangle', .06, up ? 700 + Math.min(900, R.pow * 40) : 160);
  }
  function breakWall(e) {
    e.dead = 1; const w = D.WALLS[e.k];
    if (R.pow < e.need) { R.shake = reduce ? 0 : .5; beep(140, .5, 'sawtooth', .08, 50); return finish(false, true); }
    R.wall = null; R.pz.open = 1; R.coins += 4; R.inv = Math.max(R.inv, .8); R.shake = reduce ? 0 : .3; hint(w.bye, 2.2); beep(200, .35, 'square', .06, 900);
    [-.66, 0, .66].forEach((x, i) => R.fx.push({ img: e.k, x, z: 1.2, fly: i === 1 ? .4 : x < 0 ? -1 : 1, a: 0, y: 0, dw: .7 })); pop('PHÁ CHỐT! 💵 +4', R.x, 1, '#b8ffcb', 1);
  }
  function defeat(e, k) { // things go flying, people and animals just hop aside
    e.dead = 1; R.coins += k.coin * .25; beep(420 + Math.random() * 160, .07, 'square', .025, 760);
    R.fx.push({ img: e.k, x: e.x, z: e.z, fly: e.x < R.x ? -1 : 1, soft: k.alive, a: 0, y: 0, dw: k.dw });
    if (e.k !== 'bot' || Math.random() < .25) R.fx.push({ t: pick(Math.random, k.bye), x: e.x, z: e.z, y: k.dw + .45, c: '#fff', a: 0 });
  }

  let gid = 0;
  function spawn(v, z = FAR) {
    const n = R.ents.length; place(v, z); gid++; for (const e of R.ents.slice(n)) { e.gid = gid; e.born = z < FAR - 3 && z > 0 ? R.t : -9; }
  }
  function place(v, z) {
    if (v.t === 'e') { const k = D.KINDS[v.k]; R.ents.push({ t: 'e', k: v.k, x: v.x, z, req: v.req, ph: R.r() * 6, x0: v.x }); }
    else if (v.t === 'horde') for (let i = 0; i < v.n; i++) R.ents.push({ t: 'e', k: 'bot', x: clamp(v.x + (i % 3 - 1) * .34 + R.r() * .06, -.88, .88), z: z + Math.floor(i / 3) * 2.2, req: 1, ph: R.r() * 6, x0: 0, mute: i });
    else if (v.t === 'hole') R.ents.push({ t: 'hole', x: v.x, z });
    else if (v.t === 'wx') { const w = D.WEATHER[R.o.wx]; R.sky = R.o.wx; R.flash = 1; hint(w.say, 3.2); beep(140, .5, 'sawtooth', .04, 80); }
    else if (v.t === 'pow') { R.ents.push({ t: 'pow', z, g: v.g, x: 0 }); if (!R.path.length) hint(`Gom đủ ❤️ ${R.pz.need} để phá ${D.WALLS[R.pz.wall].n.toLowerCase()} cuối đường!`, 4); }
    else if (v.t === 'wall') { R.wall = { t: 'wall', k: R.pz.wall, need: R.pz.need, z, x: 0 }; R.ents.push(R.wall); hint(R.pow >= R.pz.need ? 'Đủ ❤️ rồi, phá thôi!' : 'Chưa đủ ❤️ rồi...', 2.4); beep(120, .5, 'sawtooth', .05, 90); }
    else if (v.t === 'gate' && v.wx) { const w = D.WEATHER[v.wx], g = [w.right, pick(R.r, w.wrong)]; if (R.r() < .5) g.reverse(); R.ents.push({ t: 'gate', z, g: g.map(k => ({ k })), x: 0, wx: v.wx }); }
    else if (v.t === 'gate') { // a trade: skip sides that make no sense right now
      const ok = Object.keys(D.BOARDS).filter(k => !D.BOARDS[k].wx && k !== 'fuel' && !(k === 'shortcut' && R.pow < 4)), a = v.low ? 'fuel' : pick(R.r, ok), g = [a, pick(R.r, ok.filter(k => k !== a))];
      if (R.r() < .5) g.reverse(); hint(v.low ? 'Kim xăng sắp chạm đáy. Tính sao đây?' : 'Được cái này, mất cái kia. Chọn một bên!', 2.8); R.ents.push({ t: 'gate', z, g: g.map(k => ({ k })), x: 0 });
    }
    else if (v.t === 'crate') { const c = pick(R.r, ['coffee', 'mend', 'helmet']); R.ents.push({ t: 'crate', x: R.r() < .5 ? -.55 : .55, z, c }); }
    else if (v.t === 'pad') R.ents.push({ t: 'pad', x: 0, fast: v.x, z }); // fast = the side with x2
    else if (v.t === 'light') R.ents.push({ t: 'light', x: 0, z, go: v.go || 5.2, stop: 5.5 });
    else if (v.t === 'debt') R.ents.push({ t: 'debt', x: 0, z: 34, at: 0, c: 0 });
    else if (v.t === 'over') R.ents.push({ t: 'over', k: v.k, z: -2.75, v: .75, x: aimX(v), x0: null, ph: R.r() * 6 });
    else if (v.t === 'boss') { const b = D.BOSSES[R.o.boss]; R.boss = { t: 'boss', k: R.o.boss, x: 0, z, hp: b.hp, max: b.hp, at: 0, shot: 2.6 }; R.ents.push(R.boss); hint(b.n + ' chặn đường! Né hết giấy là nó nản.', 3); beep(110, .6, 'sawtooth', .05, 90); say(R.boss, b.say, 3); }
  }
  // Vehicles from behind mostly pick the rider's line, but never one already taken by another vehicle.
  function aimX(v) { const busy = R.ents.filter(e => e.t === 'over' && e.z < 6).map(e => e.x); let x = v.aim ? clamp(R.x, -.74, .74) : v.x; if (busy.some(b => Math.abs(b - x) < .55)) x = busy[0] > 0 ? -.6 : .6; return x; }

  // exhaust: small puffs left behind on the road; two or three at a time, fewer at a red light, none when out of petrol
  function exhaust(dt, sp) {
    for (const p of R.puffs) { p.a += dt / .75; p.z -= (.5 + sp * .3) * dt; p.x += p.v * dt; } R.puffs = R.puffs.filter(p => p.a < 1);
    if (reduce || !R.fuel || (R.puffIn -= dt) > 0) return;
    R.puffIn = sp < 1 ? .45 : .3; R.puffs.push({ x: R.x, z: -.12, a: 0, v: (Math.random() - .5) * .26, r: .8 + Math.random() * .4 });
  }

  function update(dt) {
    R.t += dt; R.inv -= dt; R.slow -= dt; R.shake -= dt;
    const o = R.o, held = !!R.boss; let sp = V * (R.slow > 0 ? .4 : 1) * (R.buff.half ? .5 : R.buff.boost ? 1.9 : R.buff.speed ? 1.35 : 1) * (R.buff.jam || R.buff.broken ? .7 : 1) * (R.fuel > 0 ? 1 : .55) * (R.buff.sick || R.buff.sun || R.buff.cold ? .62 : 1);
    // a light starts counting when it is close: riding normally just misses the green, the speed pad makes it
    const lamp = R.ents.find(e => e.t === 'light' && e.z > 1);
    if (lamp && lamp.z < 44) {
      if (lamp.go > 0) lamp.go -= dt; else if (lamp.stop > 0) { lamp.stop -= dt; if (lamp.stop <= 0 && lamp.held) { hint('Đèn xanh rồi, đi thôi!', 1.4); beep(660, .15, 'triangle', .06, 990); } }
      if (lamp.go <= 0 && lamp.stop > 0 && lamp.z < 7) {
        delete R.buff.boost; sp = lamp.z < 2 ? 0 : sp * clamp((lamp.z - 1) / 6, .12, 1);
        if (!lamp.held) { lamp.held = 1; hint('Đèn đỏ! Chờ xíu nha.', 2.4); beep(300, .25, 'triangle', .05, 200); say({ x: R.x, z: 0, h: .695 }, pick(Math.random, ['Đèn này dài hơn sprint!', 'Trễ giờ cũng không vượt đèn!', 'Đứng chờ, tranh thủ check mail...']), 2.4); }
      }
    }
    if (R.flash > 0) R.flash -= dt * 1.5;
    if (R.buff.sick || R.buff.sun || R.buff.cold) { if ((R.cough -= dt) <= 0) { R.cough = 3.4; say({ x: R.x, z: 0, h: .695 }, pick(Math.random, D.WEATHER[R.o.wx].moan), 1.5); beep(700, .12, 'sawtooth', .03, 200); } }
    for (const k in R.buff) if ((R.buff[k] -= dt) <= 0) delete R.buff[k];
    R.sp = sp; R.scroll += sp * dt; if (!held) R.dist += sp * dt;
    if (!held && R.fuel > 0) { R.fuel -= sp * dt / TANK; if (R.fuel <= 0) { R.fuel = 0; R.cough = .5; hint('Hết xăng! Dắt bộ thôi...', 3); beep(200, .7, 'sawtooth', .05, 50); } }
    if (!R.fuel && (R.cough -= dt) <= 0) { R.cough = 3.6; say({ x: R.x, z: 0, h: .695 }, pick(Math.random, ['Dắt bộ cho khỏe chân!', 'Biết vậy đổ xăng...', 'Xe ơi, cố lên xe!']), 1.6); }
    const px = R.x; R.x += (R.tx - R.x) * Math.min(1, dt * 16);
    const vx = (R.x - px) / dt;
    R.dx += (clamp(vx * .09, -.2, .2) - R.dx) * Math.min(1, dt * 8);
    exhaust(dt, sp); R.sway += dt * (1.2 + 3 * Math.min(1.3, sp / V)); // slow sway on the suspension, calmer when stopped
    // road bends as a turn comes up
    const pos = R.dist / o.len, nt = o.route.turns.find(q => q.at * o.len > R.dist - 4);
    const dTurn = nt ? nt.at * o.len - R.dist : 1e9;
    R.pan += R.bend * 72 * dt; R.bend += ((dTurn < 30 && !held ? nt.dir : 0) - R.bend) * Math.min(1, dt * 1.6);
    // corners push the rider outward; never while a board is close enough to be choosing
    if (Math.abs(R.bend) > .25 && !held && !R.ents.some(e => (e.t === 'gate' || e.t === 'pow' || e.t === 'end') && e.z > 0 && e.z < 26)) { const d = -R.bend * dt * .2; R.tx = clamp(R.tx + d, -.86, .86); if (drag) drag.t += d; }
    R.next = nt ? { dir: nt.dir, d: Math.max(0, dTurn) } : null;
    // at most two obstacles ahead: the next one shows up once an earlier one is behind
    const solid = { e: 1, hole: 1, crate: 1, wall: 1, horde: 1 }, ahead = () => new Set(R.ents.filter(e => !e.dead && (solid[e.t] ? e.z > -.5 : e.t === 'over' && e.z > -1 && e.z < 22)).map(e => e.gid || e)).size;
    R.ev = R.ev.filter(e => {
      if (e.t === 'over' || e.t === 'wx') { if (e.s > R.dist) return true; if (e.t === 'over' && ahead() > 1) return e.s > R.dist - 12; spawn(e); return false; }
      const own = e.t === 'horde' ? D.KINDS.bot.v : e.t === 'e' ? D.KINDS[e.k].v : 0, z = (e.s - R.dist) * (1 - own / KV);
      if (held || z > FAR || (solid[e.t] && z > (e.t === 'wall' ? 24 : 14) && ahead() > 1)) return true;
      spawn(e, z); return false;
    });
    // finish line: three people wait, only one ordered
    if (!R.end && !held && !R.ev.some(e => e.t === 'boss') && o.len - R.dist < FAR) {
      const other = A.CUST.filter(c => c.id !== o.cust), a = Math.floor(R.r() * other.length), b = (a + 1 + Math.floor(R.r() * (other.length - 1))) % other.length, ids = [o.cust, other[a].id, other[b].id];
      ids.sort(() => R.r() - .5); R.end = { t: 'end', z: o.len - R.dist, ids }; R.end.born = -9; R.ents.push(R.end); beep(660, .1); setTimeout(() => beep(880, .14), 120);
    }
    move(dt); hud();
    if (R.end && !R.asked && R.pz.open && R.end.z < 32) { R.asked = 1; hint(`<b class="ask">Chọn người cần giao</b>${custOf(o).d}`, 12); } // once the roadblock is gone, so nothing covers it
    if (R.end && R.end.z <= 2.2 && R.state === 'ride') { const i = R.x < -.33 ? 0 : R.x > .33 ? 2 : 1; R.got = R.end.ids[i]; finish(true); }
  }

  function bossOut() { // out of patience
    const b = R.boss; if (!b) return; b.dead = 1; R.boss = null; const k = D.BOSSES[b.k];
    R.coins += 6;
    R.fx.push({ img: b.k, x: b.x, z: b.z, fly: 1, a: 0, y: 0, dw: k.dw }); say({ x: b.x * .5, z: b.z, h: .7 }, k.bye, 2.2);
    R.ents.forEach(e => { if (e.t === 'jd') e.dead = 1; }); beep(300, .4, 'triangle', .07, 900);
  }

  function openCrate(e) {
    e.dead = 1; R.fx.push({ burst: 1, x: e.x, z: e.z, a: 0 }, { loot: e.c, x: e.x, z: e.z, a: 0 }); crack(); beep(600, .2, 'triangle', .06, 1200);
    if (e.c === 'coffee') { delete R.buff.jam; R.buff.speed = 5; hint('Cà phê sữa đá: chạy nhanh 5 giây!'); } else if (e.c === 'mend') { mend(2); hint('Nước mía mát lạnh! Thêm 2 ❤️'); } else { R.shield = Math.min(2, R.shield + 1); hint('Nhặt được mũ bảo hiểm: +1 🛡️'); }
  }
  function move(dt) {
    const near = (e, w, dz) => Math.abs(R.x - e.x) < w + .09 && Math.abs(e.z) < dz;
    for (const e of R.ents) {
      if (e.dead) continue; if (e.f > 0) e.f -= dt;
      if (e.t === 'e') {
        const k = D.KINDS[e.k]; e.z -= R.sp * (1 - k.v / KV) * dt; if (k.walk) e.x = clamp(e.x0 + Math.sin(R.t * 1.3 + e.ph) * k.walk, -.9, .9);
        if (!e.said && e.z < 17 && !e.mute) { e.said = 1; if (e.k !== 'bot' || Math.random() < .6) say(e, pick(Math.random, k.say)); }
        if (R.pow >= e.req) { if (near(e, k.w, k.alive ? 1.3 : .7)) defeat(e, k); }
        else if (near(e, k.w, .4) && R.inv <= 0) { const hits = R.hits; crash(e, `Cần ❤️ ${e.req}, mới có ${R.pow}. Xe hư rồi!`); if (R.state !== 'ride') return; if (R.hits > hits) R.buff.broken = 4; defeat(e, { ...k, coin: 0 }); }
      } else if (e.t === 'hole') { e.z -= R.sp * dt; if (!e.hit && Math.abs(e.x - R.x) < .42 && Math.abs(e.z) < .5) { e.hit = 1; R.slow = 1; R.coins = Math.max(0, R.coins - 1); hint('Ổ gà! Xóc rớt 💵 −1', 1.5); beep(120, .15, 'square', .05); } }
      else if (e.t === 'light') {
        e.z -= R.sp * dt;
        if (e.z < .3 && !e.past) { e.past = 1; if (!e.held) { R.bubbles = []; say({ get x() { return R.x; }, z: 0, h: .695 }, pick(Math.random, D.PHEW), 1.7); beep(700, .14, 'triangle', .05, 1200); } } // made the green
      }
      else if (e.t === 'pad') { e.z -= R.sp * dt; if (e.z < .1) { e.dead = 1; const up = (R.x < 0 ? 0 : 1) === e.fast; for (const b of ['jam', 'speed', 'boost', 'half']) delete R.buff[b]; R.buff[up ? 'boost' : 'half'] = 3.4; if (up) { const l = R.ents.find(q => q.t === 'light' && q.z > 1), next = R.ev.find(q => q.t === 'light'); if (l) l.go = Math.max(l.go, 5.2); else if (next) next.go = 7; } hint(up ? 'x2 SPEED! Vượt kịp đèn xanh nào!' : '/2 SPEED! Chậm như rùa...', 2); beep(400, .4, 'sawtooth', .04, up ? 1400 : 120); } }
      else if (e.t === 'gate') { e.z -= R.sp * dt; if (e.z < .1) { e.dead = 1; board(e.g[R.x < 0 ? 0 : 1], e.wx); } }
      else if (e.t === 'pow') { e.z -= R.sp * dt; if (e.z < .1) { e.dead = 1; pickPower(e.g[R.x < 0 ? 0 : 1]); } }
      else if (e.t === 'wall') { e.z -= R.sp * dt; if (e.z < 1.1) breakWall(e); }
      else if (e.t === 'crate') { e.z -= (R.sp + .6) * dt; // it rolls towards the rider
        if (near(e, .24, .5)) openCrate(e); }
      else if (e.t === 'end') e.z = R.o.len - R.dist;
      else if (e.t === 'over') {
        // peek in slowly at the bottom edge, draw level, then pull ahead
        const past = e.z > .9; e.v = Math.min(past ? 7 : 1.8, e.v + dt * (past ? 3 : .4)); e.z += (e.v + (V - R.sp) * .6) * dt; // others keep rolling when we slow down
        e.x0 = e.x0 == null ? e.x : e.x0; e.x = clamp(e.x0 + Math.sin(R.t * 1.1 + e.ph) * .05, -.8, .8);
        if (!e.said && e.z > -2.3) { e.said = 1; say(e, pick(Math.random, D.OVERTAKE[e.k].say), 2.6); beep(e.k === 'punk' ? 240 : 360, .2, 'sawtooth', .02, e.k === 'punk' ? 320 : 350); }
        if (!e.hit && Math.abs(e.z) < .55 && Math.abs(e.x - R.x) < D.OVERTAKE[e.k].w + .1) { e.hit = 1; e.v = 3.2; e.x0 = clamp(e.x0 + (e.x0 >= R.x ? .4 : -.4), -.8, .8); crash(e, 'Bị xe vượt ẩu quẹt trúng!'); }
        if (e.z > FAR) e.dead = 1;
      } else if (e.t === 'debt') { // runs ahead; tail him to get the money back, then he escapes
        e.at += dt; e.z += (e.at < 7 ? (13 - e.z) * Math.min(1, dt * 2) : 16 * dt); e.x = Math.sin(e.at * 1.5) * .6;
        if (!e.said && e.z < 18) { e.said = 1; say(e, 'Tháng sau tao trả mà!', 2.6); hint('Thằng bạn nợ tiền kìa! Bám sát sau lưng nó để đòi!', 2.6); }
        if (e.z < 18 && e.c < 12 && Math.abs(e.x - R.x) < .24 && (e.owe = (e.owe || 0) + dt) > .25) { e.owe = 0; e.c++; e.f = .1; R.coins++; pop('💵 +1', e.x, e.z, '#ffe08a'); beep(980, .06, 'triangle', .03, 1300); }
        if (e.z > 46) e.dead = 1;
      } else if (e.t === 'boss') {
        const k = D.BOSSES[e.k]; e.z += (15 - e.z) * Math.min(1, dt * 1.5); e.at += dt; e.x = Math.sin(e.at * .9) * .5; e.shot -= dt;
        if (e.shot <= 0) { e.shot = 1.5; R.ents.push({ t: 'jd', born: -9, x: e.x, z: e.z - .5, vx: clamp((R.x - e.x) / 2.1, -.7, .7), s: pick(Math.random, k.shots) }); }
      } else if (e.t === 'jd') { e.z -= 6.5 * dt; e.x += e.vx * dt; if (Math.abs(e.x - R.x) < .22 && Math.abs(e.z) < .4) { e.dead = 1; crash(e, `Trúng “${e.s}”!`); } else if (e.z < -.5 && R.boss) { e.dead = 1; pop('Né đẹp!', R.x, 0, '#b8ffcb', .9); R.boss.f = .15; if (--R.boss.hp <= 0) bossOut(); } }
      if (e.z < -3.4) e.dead = 1;
    }
    R.ents = R.ents.filter(e => !e.dead);
    for (const f of R.fx) { f.a += dt; if (f.fly) { f.x += f.fly * dt * 1.7; f.z -= R.sp * .35 * dt; } else if (f.burst) f.z = Math.max(-1.5, f.z - R.sp * .35 * dt); }
    R.fx = R.fx.filter(f => f.a < 1.1);
    for (const b of R.bubbles) b.d -= dt; R.bubbles = R.bubbles.filter(b => b.d > 0 && !b.e.dead);
  }

  // ---------- ride: hud ----------
  let hudAt = 0;
  function hud() {
    if (R.t < hudAt) return; hudAt = R.t + .1;
    const o = R.o, left = o.time + R.extra - R.t, t = $('time');
    t.innerHTML = `<span><small>Bây giờ</small>${clock(o, R.t)}</span><span><small>Giao trước</small>${clock(o, o.time + R.extra)}</span>`; t.classList.toggle('hot', left < 10);
    $('turn').textContent = R.boss ? D.BOSSES[R.o.boss].n : R.next ? (R.next.d < 8 ? 'Đang rẽ ' + (R.next.dir > 0 ? 'phải' : 'trái') : `Rẽ ${R.next.dir > 0 ? 'phải' : 'trái'} · ${meters(R.next.d)} m`) : `Còn ${meters(Math.max(0, o.len - R.dist))} m`;
    $('title').textContent = 'LEVEL ' + o.n;
    $('hpbox').innerHTML = R.shield ? icons(`<b>🛡️ ${R.shield}</b>`) : ''; cv.setAttribute('aria-label', `Đường phố. Còn ${R.pow} tim`);
    $('fuelBar').style.width = R.fuel * 100 + '%'; $('fuel').className = R.fuel < .25 ? 'low' : R.fuel < .55 ? 'mid' : ''; $('fuel').setAttribute('aria-label', `Bình xăng còn ${Math.round(R.fuel * 100)}%`);
    $('buffs').innerHTML = Object.entries(R.buff).map(([k, v]) => `<span class="${D.BUFFS[k][1] ? '' : 'bad'}">${D.BUFFS[k][0]} · ${Math.ceil(v)}s</span>`).join('');
    $('prog').firstElementChild.style.width = clamp(R.dist / o.len * 100, 0, 100) + '%';
    drawMap($('mapS'), o, Math.max(.001, R.dist / o.len), 1.7);
  }
  function openPhone() {
    if (!R || R.state !== 'ride') return; R.state = 'pause'; const o = R.o, c = custOf(o), late = o.time + R.extra - R.t;
    sheet(`<div class="bh"><span>Level ${o.n}</span><span>${cash(save.money)}</span></div><canvas id="big" width="740" height="440"></canvas><div class="in"><h2>Giao cho ${c.n}</h2><b>${o.to}</b><p class="q">“${o.note}”</p>
      <div class="kv"><span>Nhận diện</span><b style="white-space:normal;text-align:right">${c.d}</b></div>${R.pz.open ? '' : `<div class="kv"><span>${D.WALLS[R.pz.wall].n} cuối đường</span><b>${R.pow >= R.pz.need ? 'đủ ❤️ phá' : `thiếu ${R.pz.need - R.pow} ❤️`}</b></div>`}<div class="kv"><span>Còn lại</span><b>${meters(Math.max(0, o.len - R.dist))} m</b></div><div class="kv"><span>Bây giờ</span><b>${clock(o, R.t)}</b></div><div class="kv"><span>Giao trước</span><b class="${late < 10 ? 'neg' : ''}">${clock(o, o.time + R.extra)}</b></div>
      <button class="btn" id="go">Chạy tiếp</button><button class="btn line" id="quit">Về nhà</button></div>`);
    drawMap($('big'), o, Math.max(.001, R.dist / o.len));
    $('go').onclick = () => { hideSheet(); R.state = 'ride'; }; $('quit').onclick = () => home();
  }
  $('mini').onclick = openPhone;
  document.addEventListener('visibilitychange', () => { if (document.hidden) openPhone(); });

  // ---------- results ----------
  function finish(ok, wall) {
    if (R.state === 'over') return; R.state = 'over'; $('hint').classList.remove('on');
    if (!ok) { // lost: same order, same boards, try another way
      const run = R, w = D.WALLS[R.pz.wall]; beep(200, .3, 'triangle', .07, 90);
      setTimeout(() => { if (R !== run) return;
        sheet(`<div class="in"><img class="cust" alt="" src="${A.url(A.src[wall ? R.pz.wall : 'hero' + R.wear])}"><h2>${wall ? 'Không đủ ❤️!' : 'Hết ❤️ rồi!'}</h2><p class="q">${wall ? `${w.n}: “${w.win}”` : 'Nằm bẹp dí như cái CV bị từ chối.'}</p>
          ${wall ? `<div class="kv"><span>❤️ của bạn</span><b class="neg">${R.pow}</b></div><div class="kv"><span>Cần có</span><b>${R.pz.need}</b></div><div class="kv"><span>Đã chọn</span><b style="white-space:normal;text-align:right">${R.path.join(', ')}</b></div><p class="q">Các bảng vẫn y như cũ. Thử đổi một lựa chọn xem!</p>` : ''}
          <button class="btn" id="again">Chơi lại level ${run.o.n}</button><button class="btn line" id="give">Về nhà</button></div>`);
        $('again').onclick = () => startRide(run.o); $('give').onclick = () => home();
      }, 900); return;
    }
    const o = R.o, late = Math.max(0, R.t - o.time - R.extra), right = R.got === o.cust, first = o.n >= save.level, rows = [], face = `<img class="cust" alt="" src="${A.url(A.src['c_' + R.got])}">`;
    const title = !right ? 'Giao nhầm người!' : late > 0 ? `Giao muộn ${mins(late)}` : 'Giao đúng hẹn!', who = A.CUST.find(q => q.id === R.got), talk = pick(Math.random, D.TALK[R.got][!right ? 'wrong' : late > 0 ? 'late' : 'ok']), line = `${who.n}: “${talk[0]}”<br>Mình: “${talk[1]}”`;
    const chat = [[{ x: (R.end.ids.indexOf(R.got) - 1) * .66, z: R.end.z + .5, h: .75 }, talk[0]], [{ x: R.x, z: 0, h: .695 }, talk[1]]], stars = right ? 1 + (late ? 0 : 1) + (R.hits ? 0 : 1) : 0;
    if (right) {
      const pay = first ? o.pay : Math.round(o.pay / 2); rows.push([first ? 'Phí ship' : 'Phí ship (chạy lại)', pay]);
      if (Math.round(R.coins)) rows.push([R.coins > 0 ? 'Nhặt dọc đường' : 'Tiêu dọc đường', Math.round(R.coins)]);
      if (!late) rows.push(['Tip đúng giờ', 5]); else rows.push([`Phạt muộn ${mins(late)}`, -Math.min(pay, Math.ceil(late / 10) * 4)]);
      save.stars[o.n] = Math.max(save.stars[o.n] || 0, stars); if (first) save.level = o.n + 1;
    }
    const sum = rows.reduce((q, w) => q + w[1], 0); save.money = Math.max(0, save.money + sum); persist();
    beep(right ? 523 : 200, .2, 'triangle', .07, right ? 1046 : 90);
    const run = R, receipt = () => {
      if (R !== run || run.closed) return; run.closed = 1; run.skip = null; const next = o.n < LAST;
      sheet(`<div class="in">${face}<h2>${title}</h2>${right ? `<p class="big">${starRow(stars)}</p>` : ''}<p class="q">${line}</p>${right ? rows.map(q => `<div class="kv"><span>${q[0]}</span><b class="${q[1] < 0 ? 'neg' : 'pos'}">${signed(q[1])}</b></div>`).join('') + `<div class="kv t"><span>Tổng</span><b>${signed(sum)}</b></div>${stars < 3 ? `<p class="q">Thiếu sao vì: ${[late ? 'giao trễ' : '', R.hits ? 'bị va chạm' : ''].filter(Boolean).join(', ')}.</p>` : ''}` : `<p class="q">Đơn này của ${custOf(o).n}: ${custOf(o).d}</p>`}<button class="btn" id="ok">${!right ? `Chơi lại level ${o.n}` : first ? 'Về phòng trọ' : next ? `Tới level ${o.n + 1}` : 'Về nhà'}</button></div>`);
      $('ok').onclick = () => !right ? startRide(o) : first ? night(o.n) : home(next ? o.n + 1 : o.n);
    };
    R.bubbles = [];
    chat.forEach((c, i) => setTimeout(() => { if (!run.closed) { run.bubbles = [{ e: c[0], t: c[1], d: 9 }]; beep(i ? 420 : 600, .08, 'triangle', .05); } }, 150 + i * 1900));
    setTimeout(receipt, chat.length ? 3900 : 700); run.skip = chat.length ? receipt : null; // tap to skip the chat
  }
  function mailbox() { // job replies so far, newest first; opening it clears the red dot
    save.read = save.level - 1; persist(); $('mailb').classList.remove('new');
    sheet(`<div class="bh"><span>Hộp thư</span></div><div class="in">${D.MAIL.slice(0, save.level - 1).reverse().map(m => `<h3>${m[0]}</h3><p class="q">${m[1]}</p>`).join('')}<button class="btn" id="ok">Đóng</button></div>`);
    $('ok').onclick = hideSheet;
  }
  function night(n) { // a job reply after every new level, rent after the last one
    const m = D.MAIL[n - 1], end = n >= LAST;
    sheet(`<div class="bh"><span>Hộp thư, 23:58</span></div><div class="in"><h2>${m[0]}</h2><p class="q">${m[1]}</p><button class="btn" id="ok">${end ? 'Có tiếng gõ cửa...' : `Ngủ, mai chạy level ${n + 1}`}</button></div>`);
    $('ok').onclick = () => !end ? home(n + 1) : save.rent || save.money >= D.RENT ? payRent() : story(0, 'late');
  }
  function payRent() { // can be paid early; it falls due after the last level
    const left = LAST - save.level + 1, paid = save.rent || save.money >= D.RENT; if (paid && !save.rent) { save.money -= D.RENT; save.rent = 1; persist(); beep(700, .2, 'triangle', .06, 1200); }
    sheet(`<div class="in"><img class="cust" alt="" src="${A.url(A.src.bossRent)}"><h2>${paid ? 'Đóng đủ tiền trọ!' : left > 0 ? 'Chưa đủ tiền trọ' : 'Thiếu tiền trọ!'}</h2><p class="q">${paid ? `Bà Sáu: “${save.late ? 'Đủ rồi hả? Nè, trả lại cái laptop. Cô có lau bụi giùm đó!' : 'Giỏi! Vậy mà cô tưởng con trốn rồi.'}”${left > 0 ? '' : '<br>Bạn đã qua hết 5 level. Chạy lại để gom đủ 3 sao nhé!'}` : left > 0 ? `Còn thiếu ${cash(D.RENT - save.money)}. Hạn đóng: còn ${left} ngày.` : `Bà Sáu: “Thiếu ${cash(D.RENT - save.money)} nữa. Laptop cô vẫn giữ đó nha!”<br>Chạy lại level cũ để kiếm thêm.`}</p><button class="btn" id="ok">${paid || left > 0 ? 'Về nhà' : 'Con xin cảm ơn cô'}</button></div>`);
    $('ok').onclick = () => home();
  }

  // ---------- ride: drawing ----------
  const SKY = { day: ['#5db4ee', '#d5f0ff', '#8fb9d9', '#6c727f'], dusk: ['#f07f5a', '#ffd9a0', '#b9718f', '#6a6678'], rain: ['#7d93a8', '#c3ced8', '#8898a8', '#575f6d'], heat: ['#ff9d2e', '#ffeeb0', '#e3a35c', '#857a74'], cold: ['#9fb4c6', '#e9f0f4', '#a3b4c4', '#69737f'], night: ['#1b2350', '#55508f', '#333a6e', '#444a5e'] };
  // old Saigon shophouses: faded walls [face, trim, end wall], louvred shutters, tin awnings
  const HOUSE = [['#f3cb72', '#fdeab8', '#b8975a'], ['#eebb62', '#fbe2a6', '#b08a4c'], ['#f5dca0', '#fff3d2', '#b9a274'], ['#e8b38a', '#fbdcc0', '#ab8163'], ['#c9d8b6', '#eaf2dc', '#94a184'], ['#f1c981', '#fdebc4', '#b5935c']], SHUT = [['#3f8f78', '#2f7462'], ['#4a86a0', '#386b82'], ['#3f8f78', '#2f7462'], ['#96603c', '#784a2c']], AWN = [['#cf5f45', '#b34c36'], ['#4f978a', '#3e7d72'], ['#c4523c', '#a8422f'], ['#dd9445', '#c07a30']];
  let hy, py, half;
  const sc = z => CAM / (CAM + z);
  function P(x, y, z) { const s = sc(z), b = R.bend * (1 - s) * (1 - s) * cw * .55; return [cw / 2 + b + (x - R.x * .16 * 1) * half * s, hy + (py - hy) * s - y * half * s, s]; }
  function quad(a, b, c, d, f) { ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); }
  function strip(x0, x1, z0, z1, f, y = 0) { quad(P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1), f); }
  function sprite(name, x, z, w, o = {}) {
    const im = A.img[name]; if (!im.complete || !im.naturalWidth) return; const p = P(x, o.y || 0, z), W = w * half * p[2], H = W * im.naturalHeight / im.naturalWidth;
    if (o.shadow !== 0) { ctx.fillStyle = 'rgba(20,24,34,.22)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], W * .46, W * .1, 0, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(p[0], p[1]); if (o.rot) { ctx.translate(0, -H * (o.piv || 0)); ctx.rotate(o.rot); ctx.translate(0, H * (o.piv || 0)); } if (o.alpha != null) ctx.globalAlpha = o.alpha; if (o.flip) ctx.scale(-1, 1); if (o.sq) ctx.scale(1 - o.sq * .5, 1 + o.sq);
    if (o.flash) ctx.filter = 'brightness(1.6)';
    ctx.drawImage(im, -W / 2, -H, W, H); if (o.over) o.over(W, H); ctx.restore(); return [p[0], p[1] - H, W, H];
  }
  const HW = 1.02; for (const k in ICONS) ICONS[k].p = new Path2D(ICONS[k].d); // HW: width of an icon inside text, in font sizes
  function icon(k, x, y, rad) { const pic = k === '❤️' && A.img.heart; if (pic && pic.naturalWidth) { const w = rad * 2.45, h = w * pic.naturalHeight / pic.naturalWidth; ctx.drawImage(pic, x - w / 2, y - h / 2, w, h); return; } ctx.save(); ctx.translate(x, y); ctx.scale(rad / 13, rad / 13); ctx.lineJoin = 'round'; ctx.strokeStyle = '#20242e'; ctx.lineWidth = 6; ctx.stroke(ICONS[k].p); ctx.fillStyle = ICONS[k].c; ctx.fill(ICONS[k].p); ctx.restore(); }
  const wide = (t, size) => String(t).split(ICON).reduce((w, p) => w + (ICONS[p] ? size * HW : ctx.measureText(p).width), 0); // uses the current font
  function rich(t, x, y, size, paint) { // centred text with the icons drawn in place
    let l = x - wide(t, size) / 2; ctx.textAlign = 'left'; for (const p of String(t).split(ICON)) { if (ICONS[p]) { icon(p, l + size * HW / 2, y - size * .34, size * .4); l += size * HW; } else if (p) { paint(p, l); l += ctx.measureText(p).width; } } ctx.textAlign = 'center';
  }
  function label(t, x, y, size, fill = '#fff', stroke = '#20242e') {
    ctx.font = `800 ${size}px "Baloo 2",sans-serif`; rich(t, x, y, size, (p, l) => { ctx.lineJoin = 'round'; ctx.lineWidth = size * .28; ctx.strokeStyle = stroke; ctx.strokeText(p, l, y); ctx.fillStyle = fill; ctx.fillText(p, l, y); });
  }
  function hpBar(x, y, w, f) { ctx.fillStyle = '#20242e'; ctx.fillRect(x - w / 2 - 2, y - 9, w + 4, 8); ctx.fillStyle = '#ff5a4a'; ctx.fillRect(x - w / 2, y - 7, w * clamp(f, 0, 1), 4); }

  // Vietnamese flags on slanted poles fixed to the house fronts; the cloth hangs over the pavement, never over the road
  const STAR = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? .115 : .3; return [Math.cos(a) * q, Math.sin(a) * q]; });
  function flag(s, z, k) {
    const wall = P(s * 1.72, .68, z), tip = P(s * 1.21, 1.07, z), u = half * wall[2], w = Math.max(1, u * .024), dx = wall[0] - tip[0], dy = wall[1] - tip[1], t = reduce ? k : R.t * 2.6 + k * 2;
    if (Math.min(wall[0], tip[0]) > cw + u * .2 || Math.max(wall[0], tip[0]) < -u * .2) return;
    const at = (a, b) => [tip[0] + dx * (.05 + a * .56) + s * u * b * (-.07 + Math.sin(b * 3.2 + a * 1.5 - t) * .035), tip[1] + dy * (.05 + a * .56) + u * b * (.52 + Math.sin(a * 5 - t) * .015)]; // a: along the pole, b: down the cloth
    const shape = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](...q)); ctx.closePath(); ctx.fill(); }, n = 6, side = a => Array.from({ length: n + 1 }, (_, i) => at(a, i / n)), hem = Array.from({ length: n + 1 }, (_, i) => at(i / n, 1));
    shape([...side(0), ...hem, ...side(1).reverse()], '#e3312a');
    shape([...side(.68), ...side(.86).reverse()], 'rgba(120,10,20,.16)'); // a soft fold down the cloth
    shape(STAR.map(([x, y]) => at(.5 + y, .5 + x / 1.5)), '#ffd92e'); // the star points along the pole, as on a real flag
    ctx.lineCap = 'round'; ctx.strokeStyle = '#5b6270'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(wall[0], wall[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
    ctx.fillStyle = '#ffd92e'; ctx.beginPath(); ctx.arc(tip[0], tip[1], w * .95, 0, TAU); ctx.fill();
  }
  function cloud(x, y, r, turn) { // a round puff with a bumpy edge: one outline, filled once so the lumps never show through
    ctx.beginPath(); ctx.arc(x, y, r * .85, 0, TAU);
    for (let i = 0; i < 6; i++) { const a = turn + i * TAU / 6, cx = x + Math.cos(a) * r * .72, cy = y + Math.sin(a) * r * .72, c = r * (i % 2 ? .5 : .43); ctx.moveTo(cx + c, cy); ctx.arc(cx, cy, c, 0, TAU); } ctx.fill();
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (R.shake > 0) ctx.translate(Math.sin(R.t * 90) * 5 * R.shake, 0);
    hy = R.state === 'home' ? ch * .31 : Math.max(ch * .31, 250); py = ch * (R.state === 'home' ? .64 : .8); half = Math.min(cw * .43, ch * .27);
    const sky = SKY[R.sky], g = ctx.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); ctx.fillStyle = g; ctx.fillRect(-9, 0, cw + 18, hy + 2);
    ctx.fillStyle = sky[2]; ctx.globalAlpha = .75;
    for (let i = -1; i < 12; i++) { const w = cw / 8, x = ((i * w - R.pan) % (cw + w * 2) + cw + w * 2) % (cw + w * 2) - w, h = 24 + (i * 37 % 5 + 2) * 9; ctx.fillRect(x, hy - h, w * .8, h); } ctx.globalAlpha = 1;
    ctx.fillStyle = '#c9bda8'; ctx.fillRect(-9, hy, cw + 18, ch - hy);
    // ground in slices so the bend curves smoothly
    const zs = [R.state === 'home' ? -5.6 : -3.6, -1.6, -.5, 0, 1.5, 3.5, 6, 9, 13, 18, 25, 35, 50, 80, 160];
    for (const [x0, x1, c] of [[-1.72, 1.72, '#d8cdb8'], [-1.12, 1.12, '#efe9dc'], [-1.06, 1.06, sky[3]], [-1, -.975, '#e8ebf0'], [.975, 1, '#e8ebf0']])
      for (let i = zs.length - 2; i >= 0; i--) strip(x0, x1, zs[i] - (CAM + zs[i]) ** 2 / 3000, zs[i + 1], c); // slices overlap by about a pixel at any distance, so no seams show
    for (let z = 125 - R.scroll % 4 + 3; z > -5; z -= 4) for (const x of [-.345, .32]) if (z > -4.6) strip(x, x + .025, Math.max(z, -3.6), z + 1.7, '#e8ebf0');
    const list = [];
    const B = 7, off = R.scroll % B, n0 = Math.floor(R.scroll / B);
    for (let i = 7; i >= -1; i--) { const z = i * B - off; for (const s of [-1, 1]) list.push({ z: z + 3.5, f: () => house(n0 + i, s, z, B) }); }
    for (let i = 6; i >= -1; i--) { const z = i * B - off + .25, k = n0 + i; if (z > -3.4) list.push({ z, f: () => flag(k % 2 ? 1 : -1, z, k) }); }
    // zebra crossings and potholes lie flat on the road: painted first, so they never cover the rider
    for (const e of R.ents) if (e.t === 'light' && e.z > -3.6) { ctx.globalAlpha = clamp((R.t - e.born) * 2.5, 0, 1); for (let x = -.94; x < .9; x += .27) strip(x, x + .15, e.z + .5, e.z + 1.7, '#eef0f4'); strip(-1, 1, e.z, e.z + .16, '#eef0f4'); ctx.globalAlpha = 1; }
    for (const e of R.ents) if (e.z > -3.6) list.push({ z: e.t === 'hole' ? 99 : e.z, f: () => { ctx.save(); ctx.globalAlpha = clamp((R.t - e.born) * 2.5, 0, 1); ent(e); ctx.restore(); } });
    list.push({ z: 0, f: () => { const q = sprite('hero' + R.wear, R.x, 0, .35, { rot: R.dx + (reduce ? 0 : Math.sin(R.sway) * .012), sq: reduce ? 0 : Math.sin(R.sway * 2) * .012, alpha: R.inv > 0 && R.state === 'ride' ? .7 + .3 * Math.cos(R.inv * 20) : 1 }); if (q && R.shield) { ctx.strokeStyle = 'rgba(120,220,255,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(q[0], q[1] + q[3] / 2, q[2] * .62, q[3] * .58, 0, 0, TAU); ctx.stroke(); } } });
    list.push({ z: -.02, f: () => { for (const q of R.puffs) { const p = P(q.x, .1 + q.a * .03, q.z); ctx.fillStyle = `rgba(240,243,248,${.75 * (1 - q.a) * Math.min(1, q.a * 8)})`; cloud(p[0], p[1], half * p[2] * (.024 + q.a * .046) * q.r, q.v * 20); } } });
    for (const f of R.fx) if (f.burst) list.push({ z: f.z - .1, f: () => burst(f) });
    for (const f of R.fx) if (f.img) list.push({ z: f.z, f: () => sprite(f.img, f.x, f.z, f.dw || .36, { rot: f.soft ? 0 : f.fly * f.a * 7, piv: .5, y: Math.sin(Math.min(1, f.a) * Math.PI) * (f.soft ? .18 : .7), alpha: 1 - Math.max(0, f.a - .7) * 2.4, shadow: 0 }) });
    tops = []; list.sort((a, b) => b.z - a.z).forEach(q => { if (q.z > -3.6) q.f(); }); tops.forEach(f => f());
    // destination pin on the horizon
    if (!R.end && R.state !== 'home') { const p = P(0, 0, 60), y = hy - 14 + (reduce ? 0 : Math.sin(R.t * 3) * 3); ctx.fillStyle = '#12924f'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p[0], y - 22, 12, Math.PI * .85, Math.PI * .15); ctx.lineTo(p[0], y); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p[0], y - 23, 4.5, 0, TAU); ctx.fill(); p[0] = clamp(p[0], 70, cw - 70); label(meters(Math.max(0, R.o.len - R.dist)) + ' m', p[0], y - 41, 15); label(custOf(R.o).n, p[0], y - 59, 14, '#d6ffe2'); }
    for (const f of R.fx) if (f.loot && f.a < .6) { // what was inside flies over to the rider
      const k = (f.a / .6) ** 2, p = P(f.x + (R.x - f.x) * k, .78 - .3 * k + Math.sin(k * Math.PI) * .3, f.z * (1 - k)); loot(f.loot, p[0], p[1], half * .17 * (1 - k * .5));
    }
    for (const f of R.fx) if (f.t) { const p = P(f.x, f.y + f.a * .5, Math.max(-.5, f.z)); ctx.globalAlpha = clamp(2.2 - f.a * 2, 0, 1); label(f.t, clamp(p[0], 60, cw - 60), p[1], clamp(30 * p[2], 14, 24), f.c); ctx.globalAlpha = 1; }
    if (R.buff.broken) for (let i = 0; i < 4; i++) { const k = reduce ? i / 4 : (R.t * .9 + i / 4) % 1, p = P(R.x + Math.sin(i * 5) * .07, .12 + k * .5, -.3); ctx.fillStyle = `rgba(60,64,76,${.6 * (1 - k)})`; ctx.beginPath(); ctx.arc(p[0], p[1], 7 + k * 15, 0, TAU); ctx.fill(); }
    R.bubbles.forEach(bubble);
    if (R.state !== 'home') { const lead = P(R.x, .62, 0); power(R.pow, lead[0], lead[1] + 7, 32); }
    if (R.sky === 'rain' && !reduce) { ctx.strokeStyle = 'rgba(235,245,255,.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 46; i++) { const x = (i * 97.3 + R.t * 60) % (cw + 40), y = (i * 53.7 + R.t * 760) % ch; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17); } ctx.stroke(); }
    if (R.sky === 'heat') { const sx = cw * .78, sy = hy * .52; ctx.fillStyle = 'rgba(255,250,210,.35)'; ctx.beginPath(); ctx.arc(sx, sy, 48 + (reduce ? 0 : Math.sin(R.t * 3) * 4), 0, TAU); ctx.fill(); ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(sx, sy, 28, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,170,40,.13)'; ctx.fillRect(-9, 0, cw + 18, ch); }
    if (R.sky === 'cold') { ctx.fillStyle = 'rgba(215,232,245,.2)'; ctx.fillRect(-9, 0, cw + 18, ch); if (!reduce) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { const x = (i * 143 + R.t * 330) % (cw + 200) - 100, y = ch * (.2 + (i * 37 % 60) / 100); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 9, x + 64, y); ctx.stroke(); } } }
    if (R.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${R.flash * .7})`; ctx.fillRect(-9, 0, cw + 18, ch); }
    if (R.sky === 'night') { const p = P(R.x, 0, 0), h = ctx.createRadialGradient(p[0], p[1] - ch * .2, cw * .2, p[0], p[1] - ch * .2, ch * .7); h.addColorStop(0, 'rgba(16,20,50,0)'); h.addColorStop(1, 'rgba(16,20,50,.5)'); ctx.fillStyle = h; ctx.fillRect(-9, 0, cw + 18, ch); }
  }
  // Strength reads the same everywhere: a heart and a number, over the rider and over every obstacle.
  function power(n, x, y, size) {
    ctx.font = `800 ${size}px "Baloo 2",sans-serif`; const rad = size * .42, gap = size * .16, w = ctx.measureText(n).width, all = rad * 2 + gap + w; x = clamp(x, all / 2 + 6, cw - all / 2 - 6);
    label(n, x - all / 2 + rad * 2 + gap + w / 2, y, size);
    icon('❤️', x - all / 2 + rad, y - size * .34, rad);
  }
  let batch = new Map(); // same-coloured shapes of one layer go out in a single fill; anything off screen is skipped
  function face4(a, b, c, d, f) { if (Math.max(a[0], b[0], c[0], d[0]) < 0 || Math.min(a[0], b[0], c[0], d[0]) > cw || Math.max(a[1], b[1], c[1], d[1]) < 0) return; if (!batch.has(f)) batch.set(f, []); batch.get(f).push(a, b, c, d); }
  function flush() { for (const [f, p] of batch) { ctx.fillStyle = f; ctx.beginPath(); for (let i = 0; i < p.length; i += 4) { ctx.moveTo(p[i][0], p[i][1]); for (let j = 1; j < 4; j++) ctx.lineTo(p[i + j][0], p[i + j][1]); ctx.closePath(); } ctx.fill(); } batch.clear(); }
  function house(k, s, z, B) {
    const id = Math.abs(k * 7 + (s > 0 ? 3 : 0)), a = Math.max(z, -3.6), b = z + B - .25; if (b < -3.4) return;
    const floors = [2, 3, 4, 3][id % 4], top = .98 + floors * .56, h = top + .34, x = s * 1.72, night = R.sky === 'night', far = z > 24, near = clamp((17 - z) / 7, 0, 1), fine = f => { flush(); if (near) { ctx.globalAlpha = near; f(); flush(); ctx.globalAlpha = 1; } }; // small details fade in as the house comes closer
    const [face, trim, end] = HOUSE[id % HOUSE.length], [sh, shd] = SHUT[(id >> 1) % 4], [tin, tind] = AWN[id % 4], u = f => lerp(z, z + B - .25, f), vis = f => Math.max(u(f), -3.6);
    if (z > -3.4) quad(P(x, 0, z), P(x + s * 2, 0, z), P(x + s * 2, h, z), P(x, h, z), end); // end wall
    quad(P(x, 0, a), P(x, 0, b), P(x, h, b), P(x, h, a), face);
    const win = (f0, f1, y0, y1, c, q = x) => { if (u(f1) > -3.5) face4(P(q, y0, vis(f0)), P(q, y0, u(f1)), P(q, y1, u(f1)), P(q, y1, vis(f0)), c); };
    const ledge = (y, t) => { flush(); const q = x - s * .06; if (z > -3.4) quad(P(x, y, z), P(q, y, z), P(q, y + t, z), P(x, y + t, z), end); quad(P(x, y, a), P(x, y, b), P(q, y, b), P(q, y, a), end); win(0, 1, y, y + t, trim, q); };
    // folding wooden doors with a barred transom
    win(.1, .9, 0, .74, night ? '#ffdf94' : '#2f5b50'); win(.1, .9, .54, .74, night ? '#e8b95e' : '#234740');
    const each = f => { for (let i = 0; i < floors; i++) for (let j = 0; j < 3; j++) f(.1 + j * .3, 1.06 + i * .56, night && (id + i * 3 + j) % 3 === 0); };
    each((f, y, lit) => { win(f, f + .2, y, y + .36, lit ? '#ffdf94' : sh); if (!far) win(f - .02, f + .22, y + .385, y + .42, trim); });
    fine(() => {
      for (let i = 0; i < 5; i++) { const f = .1 + i * .16; if (i) win(f - .006, f + .006, 0, .74, '#1b3831'); win(f + .035, f + .125, .06, .22, night ? '#f2cb78' : '#3f7567'); }
      each((f, y, lit) => { if (lit) return; for (let l = 0; l < 3; l++) win(f + .02, f + .18, y + .05 + l * .1, y + .09 + l * .1, shd); win(f + .094, f + .106, y, y + .36, trim); });
    });
    ledge(.92, .06); ledge(top - .02, .07);
    if (!far) for (let j = 0; j < 3; j++) win(.1 + j * .3, .3 + j * .3, top + .11, top + .23, trim); // parapet panels
    if (!far) ledge(h - .05, .05);
    // corrugated tin awning
    const slope = (f0, f1, c) => { if (u(f1) > -3.5) face4(P(x, .92, vis(f0)), P(x, .92, u(f1)), P(x - s * .28, .77, u(f1)), P(x - s * .28, .77, vis(f0)), c); };
    slope(0, 1, tin); fine(() => { for (let i = 0; i < 10; i++) slope(i / 10, i / 10 + .045, tind); }); win(0, 1, .745, .775, tind, x - s * .28); flush();
  }
  const even = z => Math.min(1, 1 / sc(z)); // behind the rider nothing grows any further, so overtakers stay the shipper's size
  const seen = (w, z) => w * (1 + .45 * (1 - sc(Math.max(0, z)))); // draw far things a little bigger than true perspective so they read early
  const BW = .56; // width of the barrel on the road
  function loot(c, x, y, s) { if (c === 'mend') return icon('❤️', x, y, s * .55); ctx.font = `${s}px sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#20242e'; ctx.fillText({ coffee: '☕', helmet: '⛑️' }[c], x, y + s * .36); }
  function roll(e) {
    const B = A.barrel, w = seen(BW, e.z), p = P(e.x, 0, e.z), W = w * half * p[2], g = B.regs[Math.floor(R.t * 12) % 3], H = W * g[3] / g[2]; if (!B.img.naturalWidth) return;
    ctx.fillStyle = 'rgba(20,24,34,.22)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], W * .5, W * .1, 0, 0, TAU); ctx.fill();
    ctx.drawImage(B.img, ...g, p[0] - W / 2, p[1] - H, W, H); loot(e.c, p[0], p[1] - H - W * .26 + Math.sin(R.t * 5) * W * .03, W * .42);
  }
  function burst(f) {
    const B = A.barrel, n = f.a * 30, i = Math.floor(n), a = B.burst[i], b = B.burst[i + 1]; if (!b || !B.img.naturalWidth) return;
    const p = P(f.x, 0, f.z), u = BW * half * p[2] / 584, mix = k => a[k] + (b[k] - a[k]) * (n - i);
    for (let k = 0; k < 15; k++) { const g = B.regs[k + 3], j = k * 4; ctx.save(); ctx.globalAlpha = mix(j + 3); ctx.translate(p[0] + mix(j) * u, p[1] - mix(j + 1) * u); ctx.rotate(-mix(j + 2) * Math.PI / 180); ctx.drawImage(B.img, ...g, -g[2] * 1.5 * u, -g[3] * 1.5 * u, g[2] * 3 * u, g[3] * 3 * u); ctx.restore(); }
  }
  // the cat breathes, blinks, and its pupils follow the rider; eye positions are in the picture's own pixels (532 wide)
  function catLife(e) {
    const t = R.t + e.ph, shut = !reduce && t % 2.8 < .14;
    return { sq: reduce ? 0 : Math.sin(t * 3.4) * .05, over: (W, H) => {
      const near = Math.max(0, 1 - e.z / 14), px = clamp((R.x - e.x) * 1.6, -1, 1) * 18, py = near * 5; ctx.translate(-W / 2, -H); ctx.scale(W / 532, W / 532); ctx.strokeStyle = '#050a14'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      for (const [x, y, tilt, skin] of [[139, 196, -.27, '#f3cfba'], [264, 155, -.13, '#fff']]) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.beginPath(); ctx.ellipse(0, 0, shut ? 45 : 40, shut ? 25 : 19, 0, 0, TAU); ctx.fillStyle = shut ? skin : '#fff'; ctx.fill();
        if (shut) { ctx.beginPath(); ctx.moveTo(-36, 0); ctx.quadraticCurveTo(0, 14, 36, 0); ctx.stroke(); }
        else { ctx.save(); ctx.clip(); ctx.beginPath(); ctx.arc(px, py, 16, 0, TAU); ctx.fillStyle = '#050a14'; ctx.fill(); ctx.restore(); ctx.beginPath(); ctx.ellipse(0, 0, 40, 19, 0, 0, TAU); ctx.stroke(); }
        ctx.restore();
      } } };
  }
  let tops = [];
  function ent(e) {
    if (e.t === 'e') { const k = D.KINDS[e.k], q = sprite(e.k, e.x, e.z, seen(k.dw, e.z), { ...(e.k === 'cat' ? catLife(e) : 0), flash: e.f > 0, flip: k.walk && Math.cos(R.t * 1.3 + e.ph) < 0 && e.k === 'chicken', rot: k.walk || e.k === 'bot' ? Math.sin(R.t * 8 + e.ph) * .06 : e.k === 'cat' && !reduce ? Math.sin(R.t * 1.7 + e.ph) * .03 : 0 }); if (q && e.k !== 'bot') power(e.req, q[0], q[1] - 2, clamp(q[2] * .38, 18, 34)); }
    else if (e.t === 'over') sprite(e.k, e.x, e.z, D.OVERTAKE[e.k].dw * even(e.z), { rot: Math.cos(R.t * 1.1 + e.ph) * .03 });
    else if (e.t === 'hole') { const p = P(e.x, 0, e.z), w = seen(.42, e.z) * half * p[2]; ctx.fillStyle = '#2b2f3a'; ctx.beginPath(); ctx.ellipse(p[0], p[1], w, w * .34, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#7a93a8'; ctx.beginPath(); ctx.ellipse(p[0], p[1] + w * .06, w * .68, w * .2, 0, 0, TAU); ctx.fill(); }
    else if (e.t === 'crate') roll(e);
    else if (e.t === 'pad') { // speed boards: x2 on one side, /2 on the other
      [0, 1].forEach(k => {
        const x0 = k ? .03 : -1, p = P(x0, 0, e.z), b = P(x0 + .97, 0, e.z), t = P(x0, .82, e.z), w = b[0] - p[0], h = p[1] - t[1];
        ctx.fillStyle = k === e.fast ? '#1c78d0' : '#d03a2b'; ctx.fillRect(p[0], t[1], w, h);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, 5 * p[2]); ctx.strokeRect(p[0], t[1], w, h);
        label(k === e.fast ? 'x2' : '/2', p[0] + w / 2, t[1] + h * .5, h * .46); label('SPEED', p[0] + w / 2, t[1] + h * .84, h * .28);
      });
    } else if (e.t === 'light') {
      const red = e.go <= 0 && e.stop > 0, soon = e.go > 0 && e.go < 1.6;
      const f = P(1.15, 0, e.z), t = P(1.15, 1.05, e.z), u = Math.max(half * f[2] * .15, 9);
      const fs = clamp(u * 1.3, 17, 40); // the lamp keeps room for the seconds on its right, and is painted after the houses so they never cover it
      const x = clamp(f[0], 0, cw - u * .8 - fs * 1.75 + Math.max(0, 1 - e.z) * u * 1.6), y = t[1]; ctx.fillStyle = '#5b6270'; ctx.fillRect(x - u * .16, y, u * .32, f[1] - y); tops.push(() => { ctx.fillStyle = '#20242e'; ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1, u * .08); ctx.beginPath(); ctx.roundRect(x - u * .6, y - u * 3.1, u * 1.2, u * 3.3, u * .3); ctx.fill(); ctx.stroke();
      [['#ff4b3a', red], ['#ffc21a', soon], ['#3fdc6a', !red && !soon]].forEach(([c, on], i) => { ctx.fillStyle = on ? c : '#4a5163'; ctx.beginPath(); ctx.arc(x, y - u * (2.55 - i), u * .42, 0, TAU); ctx.fill(); });
      if (e.z < 44 && !e.past && (red || e.go > 0)) label(Math.ceil(red ? e.stop : e.go) + 's', x + u * .75 + fs * .8, y - u * 1.1, fs); });
    }
    else if (e.t === 'debt') sprite('debt', e.x, e.z, seen(.5, e.z), { flash: e.f > 0, rot: Math.sin(R.t * 14) * .1 });
    else if (e.t === 'boss') { const q = sprite(e.k, e.x, e.z, D.BOSSES[e.k].dw * 1.35, { flash: e.f > 0, rot: Math.sin(R.t * 3) * .03 }); if (q) hpBar(q[0], q[1] - 3, q[2], e.hp / e.max); }
    else if (e.t === 'jd') { const p = P(e.x, .2, e.z), s = clamp(30 * p[2], 11, 21); ctx.font = `800 ${s}px "Baloo 2",sans-serif`; const w = ctx.measureText(e.s).width + s; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#d92d20'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(p[0] - w / 2, p[1] - s * 1.1, w, s * 1.6, 5); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d92d20'; ctx.textAlign = 'center'; ctx.fillText(e.s, p[0], p[1] + s * .05); }
    else if (e.t === 'wall') { strip(-1.06, 1.06, e.z - .3, e.z + .5, '#ffcf33'); [-.66, 0, .66].forEach((x, i) => sprite(e.k, x, e.z, .7, { flash: e.f > 0, rot: Math.sin(R.t * 5 + i) * .025 })); if (e.f > 0) e.f -= STEP; const p = P(0, .55, e.z); power(e.need, p[0], p[1], clamp(64 * p[2], 24, 50)); }
    else if (e.t === 'gate' || e.t === 'pow') e.g.forEach((q, i) => {
      const x0 = i ? .03 : -1, x1 = i ? 1 : -.03, a = P(x0, 0, e.z), b = P(x1, 0, e.z), t = P(x0, .82, e.z), bd = q.big ? q : D.BOARDS[q.k], w = b[0] - a[0], h = a[1] - t[1];
      // blue = plus, red = minus; navy = trade, purple = weather
      ctx.fillStyle = e.t === 'pow' ? q.add > 0 ? '#1c78d0' : '#d03a2b' : e.wx ? '#5c3ea0' : '#1d3f72'; ctx.fillRect(a[0], t[1], w, h);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, 5 * a[2]); ctx.strokeRect(a[0], t[1], w, h);
      const mx = a[0] + w / 2, fit = (t, f, max) => { ctx.font = f.replace('$', 20); return Math.min(max, 20 * w * .9 / wide(t, 20)); }, BF = '700 $px "Be Vietnam Pro",sans-serif';
      const row = (x, y, c, k) => { const z = fit(x, BF, h * k); ctx.font = BF.replace('$', z); rich(x, mx, t[1] + h * y, z, (p, l) => { ctx.fillStyle = c; ctx.fillText(p, l, t[1] + h * y); }); };
      ctx.textAlign = 'center'; const f = '800 $px "Baloo 2",sans-serif';
      if (!bd.up) { const z = fit(bd.big, f, h * .42); label(bd.big, mx, t[1] + h * .5 + z * .34, z); }
      else { label(bd.big, mx, t[1] + h * .4, fit(bd.big, f, h * .28)); if (h > 36) { row('▲ ' + bd.up, .67, '#9dffb4', .15); row('▼ ' + bd.down, .87, '#ffb9ae', .15); } }
    });
    else if (e.t === 'end') { strip(-1.06, 1.06, e.z, e.z + .7, '#12924f'); e.ids.forEach((id, i) => { const q = sprite('c_' + id, (i - 1) * .66, e.z + .5, .44 + Math.min(.06, e.z * .003), { rot: Math.sin(R.t * 6 + i * 2) * .04 }); }); }
  }
  function bubble(b) {
    const e = b.e, kind = D.KINDS[e.k] || D.OVERTAKE[e.k] || D.BOSSES[e.k], h = e.h || (e.t === 'debt' ? .72 : 0) || (e.t === 'boss' ? 1.35 : kind ? kind.dw * (e.t === 'over' ? A.img[e.k].naturalHeight / A.img[e.k].naturalWidth * even(e.z) : .95) : .55), p = P(e.x, h, Math.max(-2.4, e.z));
    ctx.font = '700 14px "Be Vietnam Pro",sans-serif'; const w = Math.min(cw - 12, ctx.measureText(b.t).width + 20), x = clamp(p[0], w / 2 + 6, cw - w / 2 - 6), y = clamp(p[1] - (e.req > 1 ? 34 : 12), 128, ch - 50); // stay clear of the number
    ctx.globalAlpha = Math.min(1, b.d * 4); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#20242e'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 28, w, 28, 10); ctx.fill(); ctx.stroke();
    const tx = clamp(p[0], x - w / 2 + 14, x + w / 2 - 14); ctx.beginPath(); ctx.moveTo(tx - 6, y - 1.5); ctx.lineTo(tx, y + 8); ctx.lineTo(tx + 6, y - 1.5); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#20242e'; ctx.textAlign = 'center'; ctx.fillText(b.t, x, y - 9, w - 14); ctx.globalAlpha = 1;
  }

  // ---------- input and loop ----------
  let drag = null; const keys = {};
  cv.addEventListener('pointerdown', e => { if (!R) return; if (R.skip) { R.skip(); return; } drag = { x: e.clientX, t: R.tx }; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* synthetic pointer */ } });
  cv.addEventListener('pointermove', e => { if (drag && R) R.tx = clamp(drag.t + (e.clientX - drag.x) / half * 1.35, -.86, .86); });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { drag = null; }));
  addEventListener('keydown', e => { keys[e.key.toLowerCase()] = 1; if (e.key === 'Escape') openPhone(); }); addEventListener('keyup', e => { keys[e.key.toLowerCase()] = 0; });
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now; if (!R) return;
// split the real frame time evenly: every frame moves exactly as far as the time it stays on screen
    const n = Math.ceil(dt / STEP - .05), h = dt / n;
    for (let i = 0; i < n; i++) {
      if (R.state === 'ride') { const d = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0); if (d) R.tx = clamp(R.tx + d * h * 2.3, -.86, .86); update(h); }
      else if (R.state === 'home') { R.t += h; R.scroll += V * .6 * h; R.sway += h * 3; exhaust(h, V * .6); }
    }
    draw();
  }
  home();
  requestAnimationFrame(frame);
}
