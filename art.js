// All artwork is drawn as SVG strings. To swap in a real image, set ART.src[name] to its URL.
{
  const K = '#20242e';
  const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}"><g stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  const R = (x, y, w, h, r, f, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${a}/>`;
  const C = (x, y, r, f, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`;
  const L = (x, y, rx, ry, f, a = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${a}/>`;
  const P = (d, f = 'none', a = '') => `<path d="${d}" fill="${f}" ${a}/>`;
  const N = 'stroke="none"';
  const T = (x, y, s, t, f = K, a = '') => `<text x="${x}" y="${y}" font-family="'Baloo 2','Arial Rounded MT Bold',Arial,sans-serif" font-weight="800" font-size="${s}" text-anchor="middle" fill="${f}" stroke="none" ${a}>${t}</text>`;
  const shine = (x, y, w, h, r) => R(x, y, w, h, r, '#fff', `${N} opacity=".35"`);

  // ----- riders seen from behind -----
  const bikeBack = (body, plate = '29-C1') =>
    R(51, 122, 18, 44, 8, '#2b2f38') + R(56, 126, 8, 38, 4, '#4a505c', N) +
    P('M40 98 L80 98 L74 126 L46 126 Z', body) + R(47, 100, 26, 9, 4, '#e8352c') + shine(50, 102, 9, 3, 1.5) +
    R(45, 124, 30, 18, 3, '#fff') + R(76, 128, 9, 24, 4, '#9aa1ad');
  const mirrors = P('M34 66 L20 50 M86 66 L100 50') + L(17, 46, 11, 8, '#bfe0f2') + L(103, 46, 11, 8, '#bfe0f2');
  const rider = (o) => svg(120, 170,
    mirrors +
    P('M36 88 Q26 104 34 124 L46 124 L50 96 Z', '#33415f') + P('M84 88 Q94 104 86 124 L74 124 L70 96 Z', '#33415f') +
    R(28, 120, 18, 9, 4, '#f4f4f4') + R(74, 120, 18, 9, 4, '#f4f4f4') +
    bikeBack(o.bike, o.plate) +
    P('M36 62 Q60 44 84 62 L96 72 L90 82 L80 78 L80 92 L40 92 L40 78 L30 82 L24 72 Z', o.jacket) +
    P('M42 58 Q60 48 78 58 L76 68 L44 68 Z', '#2a2f3a', N) +
    (o.box ? R(32, 62, 56, 46, 7, o.box) + R(32, 62, 56, 12, 6, '#fff', `${N} opacity=".25"`) + P('M32 75 L88 75') + R(56, 71, 8, 10, 2, '#cfd5de') : '') +
    C(60, 34, 25, o.helmet) + P('M37 42 Q60 56 83 42 L83 47 Q60 62 37 47 Z', '#2a2f3a') + shine(45, 15, 15, 9, 5) + (o.extra || ''));

  const hero = rider({ bike: '#ffc21a', jacket: '#ffc21a', helmet: '#ffc21a', box: '#ffc21a', plate: '29-404' });
  const inner = s => s.replace(/^<svg[^>]*>/, '').replace('</svg>', '');

  // Scooter lady wrapped head to toe against the sun
  const ninja = svg(120, 170, mirrors + bikeBack('#d9466f', 'NINJA') +
    P('M34 66 Q60 46 86 66 L98 78 L90 88 L84 82 L92 120 Q60 134 28 120 L36 82 L30 88 L22 78 Z', '#f3a9c4') +
    [[44, 78], [70, 74], [56, 94], [80, 100], [40, 108], [64, 112]].map(p => C(p[0], p[1], 4, '#fff', N) + C(p[0], p[1], 1.6, '#e8352c', N)).join('') +
    C(60, 36, 24, '#f3a9c4') + P('M36 34 Q60 4 84 34 Q60 42 36 34 Z', '#7cc4a4') + P('M44 56 Q60 66 76 56') +
    C(36, 106, 6, '#ffb020') + C(84, 106, 6, '#7a4a10'));
  const punk = rider({ bike: '#7a3ff2', jacket: '#1f2530', helmet: '#f4cfa8', plate: 'VÔ LO', extra: P('M35 30 Q34 4 46 12 Q50 -2 60 9 Q72 -2 75 12 Q88 6 85 32 Q60 18 35 30 Z', '#f2a51c') + P('M36 34 L36 44 M84 34 L84 44') });
  const roof = svg(130, 175, // bike with a huge load of balloons
    P('M65 90 L34 60 M65 90 L64 40 M65 90 L98 62 M65 90 L48 30 M65 90 L84 28') +
    C(34, 54, 17, '#ff5a5a') + C(98, 54, 17, '#4aa8ff') + C(50, 26, 17, '#ffcf33') + C(84, 26, 17, '#54cf7a') + C(66, 48, 18, '#c77bff') +
    `<g transform="translate(17 28) scale(.8)">${bikeBack('#2f9ad6', 'BÓNG') + P('M36 88 Q60 70 84 88 L88 112 L32 112 Z', '#ff8c42')}</g>`);

  const tin = svg(180, 170, // tricycle hauling sheet metal
    C(38, 146, 18, '#2b2f38') + C(142, 146, 18, '#2b2f38') + C(38, 146, 7, '#9aa1ad') + C(142, 146, 7, '#9aa1ad') +
    R(24, 104, 132, 32, 5, '#2f7d5b') + R(62, 110, 56, 18, 3, '#fff') +
    C(90, 40, 17, '#e8c39a') + P('M64 38 Q90 6 116 38 Z', '#dcb975') +
    [0, 1, 2, 3].map(i => R(4 + i * 3, 62 + i * 11, 172 - i * 6, 9, 2, i % 2 ? '#b9c4d2' : '#dfe6ee')).join('') +
    R(10, 56, 12, 16, 2, '#e8352c') + R(158, 56, 12, 16, 2, '#e8352c'));
  const car = (c, tag) => svg(170, 140, R(18, 104, 28, 32, 8, '#2b2f38') + R(124, 104, 28, 32, 8, '#2b2f38') +
    P('M38 52 Q42 14 60 12 L110 12 Q128 14 132 52 Z', c) + P('M48 50 Q52 24 64 22 L106 22 Q118 24 122 50 Z', '#9fd0ea') + P('M60 46 L70 26 M70 46 L80 26', 'none', 'stroke="#fff" opacity=".7"') +
    R(12, 50, 146, 66, 18, c) + shine(26, 56, 118, 8, 4) + R(20, 68, 28, 16, 6, '#e8352c') + R(122, 68, 28, 16, 6, '#e8352c') +
    R(58, 78, 54, 20, 4, '#fff') + R(18, 104, 134, 12, 6, '#5b6270'));
  const bus = svg(180, 210, R(20, 172, 30, 34, 8, '#2b2f38') + R(130, 172, 30, 34, 8, '#2b2f38') + R(12, 14, 156, 172, 18, '#e2574c') + R(26, 30, 128, 58, 10, '#9fd0ea') +
    P('M44 82 L64 36 M60 82 L80 36', 'none', 'stroke="#fff" opacity=".6"') + R(26, 98, 128, 32, 5, '#ffd84a') + R(20, 142, 24, 18, 5, '#ffb020') + R(136, 142, 24, 18, 5, '#ffb020') + R(62, 144, 56, 20, 3, '#fff') + R(14, 168, 152, 12, 5, '#5b6270'));

  // ----- street life, facing the camera -----
  const face = (x, y, r, skin, mood = 'smile') => C(x, y, r, skin) + C(x - r * .36, y - 1, 2.4, K, N) + C(x + r * .36, y - 1, 2.4, K, N) +
    (mood === 'angry' ? P(`M${x - r * .6} ${y - r * .45} L${x - r * .15} ${y - r * .22} M${x + r * .6} ${y - r * .45} L${x + r * .15} ${y - r * .22} M${x - 5} ${y + r * .5} Q${x} ${y + r * .25} ${x + 5} ${y + r * .5}`) :
      mood === 'open' ? L(x, y + r * .42, 5, 6, '#8d2b2b') : P(`M${x - 6} ${y + r * .32} Q${x} ${y + r * .7} ${x + 6} ${y + r * .32}`));
  const chicken = svg(80, 80, P('M34 68 L32 78 M48 68 L50 78', 'none', 'stroke="#e08a1e"') + P('M12 42 Q4 22 20 30 Q30 40 44 34 Q54 12 64 24 Q74 34 66 50 Q58 72 38 70 Q16 66 12 42 Z', '#fff4e0') + P('M22 46 Q36 62 48 46 Q38 38 22 46 Z', '#e9b97a') + P('M54 18 Q54 6 60 14 Q64 4 68 16 Q74 12 70 24 Z', '#e8352c') + P('M70 30 L80 34 L70 38 Z', '#f2a51c') + C(63, 28, 2.6, K, N));
  const dog = svg(120, 76, P('M14 50 Q2 40 8 26', 'none', 'stroke-width="8" stroke="#b87a3c"') + L(56, 54, 46, 20, '#d9964e') + P('M74 28 L70 8 L86 20 Z M108 28 L112 8 L96 20 Z', '#b87a3c') + C(91, 36, 22, '#d9964e') + P('M80 34 Q84 38 88 34 M96 34 Q100 38 104 34') + L(92, 46, 10, 7, '#fbe6cc') + C(92, 42, 3.4, K, N) + T(116, 14, 16, 'z', '#fff'));
  const stools = svg(130, 96, R(38, 42, 54, 10, 4, '#e8352c') + P('M44 52 L38 90 M86 52 L92 90', 'none', 'stroke-width="6" stroke="#b7241d"') + R(50, 20, 10, 22, 3, '#c98a3a') + R(68, 26, 10, 16, 3, '#c98a3a') +
    [4, 94].map(x => R(x, 60, 32, 9, 4, '#3d8be0') + P(`M${x + 4} 69 L${x + 1} 92 M${x + 28} 69 L${x + 31} 92`, 'none', 'stroke-width="5" stroke="#2461a8"')).join(''));
  const cart = svg(150, 160, C(36, 142, 15, '#2b2f38') + C(114, 142, 15, '#2b2f38') + R(14, 78, 122, 54, 6, '#ffd84a') + R(24, 90, 102, 28, 4, '#e8352c') + L(75, 104, 34, 9, '#e9b04a') + P('M56 100 L62 108 M72 98 L78 109 M88 99 L94 108', 'none') +
    face(75, 52, 19, '#f2c79c', 'open') + P('M44 48 Q75 6 106 48 Z', '#e4c27c') + R(22, 58, 106, 24, 4, '#cdeaf5', 'opacity=".85"') + L(46, 72, 14, 6, '#d98f3d') + L(78, 72, 14, 6, '#d98f3d') + L(108, 72, 12, 6, '#d98f3d') + P('M8 30 L16 78 M142 30 L134 78') + P('M2 32 Q75 2 148 32 Z', '#4bb77d'));
  const barrier = svg(160, 110, P('M28 40 L16 106 M28 40 L42 106 M132 40 L118 106 M132 40 L144 106', 'none', 'stroke-width="7" stroke="#6b7280"') + R(6, 32, 148, 30, 5, '#fff') +
    [0, 1, 2, 3].map(i => P(`M${14 + i * 38} 62 L${30 + i * 38} 32 L${46 + i * 38} 32 L${30 + i * 38} 62 Z`, '#ff7a1a', N)).join('') + R(6, 32, 148, 30, 5, 'none') + R(20, 70, 120, 24, 4, '#ffd84a') + P('M52 82 L104 82 M92 74 L104 82 L92 90', 'none', 'stroke-width="5"') + C(20, 24, 9, '#ff5a3c') + C(140, 24, 9, '#ff5a3c'));
  const uncle = svg(90, 150, P('M34 108 L30 142 M54 108 L62 140', 'none', 'stroke-width="12" stroke="#e8c39a"') + R(24, 92, 42, 24, 6, '#4a6fb5') + P('M22 60 Q45 48 68 60 L70 98 L20 98 Z', '#fff') + P('M22 64 L6 86 M68 64 L82 44', 'none', 'stroke-width="9" stroke="#e8c39a"') + R(76, 24, 12, 24, 4, '#4c9a4a') + face(45, 34, 21, '#f0a58a', 'open') + P('M25 28 Q45 6 65 28 Q45 20 25 28 Z', '#4a4f5c') + C(32, 40, 4, '#ff6b6b', `${N} opacity=".7"`) + C(58, 40, 4, '#ff6b6b', `${N} opacity=".7"`));
  const lady = (x, c, up) => `<g transform="translate(${x} 0)">` + P('M22 96 L18 134 M36 96 L42 134', 'none', 'stroke-width="10" stroke="#34405c"') + P('M12 56 Q29 46 46 56 L48 100 L10 100 Z', c) + P(up ? 'M14 60 L2 34 M44 60 L56 34' : 'M14 60 L-2 76 M44 60 L60 76', 'none', 'stroke-width="8" stroke="#f2c79c"') + C(29, 26, 22, '#3a3030') + face(29, 32, 17, '#f2c79c') + '</g>';
  const aunties = svg(190, 145, lady(6, '#ff7ab8', 1) + lady(126, '#7bd34f', 1) + lady(66, '#ffb020', 0));
  const buffalo = svg(160, 140, P('M40 100 L38 134 M62 104 L62 136 M98 104 L98 136 M120 100 L122 134', 'none', 'stroke-width="13" stroke="#4d5566"') + L(80, 78, 58, 38, '#6c7689') + P('M46 40 Q6 34 12 4 Q26 26 58 26 Z M114 40 Q154 34 148 4 Q134 26 102 26 Z', '#e9dcc0') + P('M48 34 Q80 14 112 34 L104 78 Q80 98 56 78 Z', '#7d889d') + L(80, 78, 23, 14, '#b8a0a0') + C(71, 78, 3.5, K, N) + C(89, 78, 3.5, K, N) + C(64, 50, 4, K, N) + C(96, 50, 4, K, N));
  const bot = svg(90, 120, P('M45 22 L45 8') + C(45, 7, 6, '#ff5a3c') + R(16, 22, 58, 44, 14, '#eef3f8') + R(24, 32, 42, 24, 9, '#1d2b45') + C(36, 44, 4.5, '#58e6ff', N) + C(54, 44, 4.5, '#58e6ff', N) + R(24, 70, 42, 32, 9, '#4aa8ff') + P('M24 78 L10 92 M66 78 L80 92', 'none', 'stroke-width="7" stroke="#9aa7b8"') + R(26, 102, 14, 14, 4, '#5b6270') + R(50, 102, 14, 14, 4, '#5b6270'));
  const crate = svg(110, 110, R(10, 26, 90, 76, 8, '#e9f4fa') + R(4, 14, 102, 20, 7, '#fff') + P('M10 58 L100 58 M55 34 L55 102', 'none', 'stroke="#e8352c" stroke-width="9"') + R(10, 26, 90, 76, 8, 'none'));

  // ----- bosses -----
  const bossHR = svg(220, 240, P('M110 40 L110 14') + C(110, 12, 10, '#ff5a3c') + R(48, 38, 124, 88, 26, '#eef3f8') + R(64, 56, 92, 50, 16, '#1d2b45') + P('M76 68 L98 78 M144 68 L122 78', 'none', 'stroke="#ff5a5a" stroke-width="7"') + P('M88 96 Q110 84 132 96', 'none', 'stroke="#ff5a5a" stroke-width="5"') +
    P('M58 134 L162 134 L172 210 L48 210 Z', '#33415f') + P('M96 134 L110 158 L124 134 Z', '#fff') + P('M106 144 L114 144 L118 184 L110 192 L102 184 Z', '#e8352c') +
    P('M56 146 L16 176 M164 146 L204 176', 'none', 'stroke-width="14" stroke="#9aa7b8"') + R(0, 160, 38, 52, 4, '#fff') + T(19, 180, 15, 'JD') + P('M8 188 L30 188 M8 196 L30 196 M8 204 L24 204', 'none', 'stroke-width="2"') + R(136, 158, 30, 16, 3, '#ffd84a') + T(151, 171, 12, 'HR') + R(64, 210, 34, 22, 6, '#5b6270') + R(122, 210, 34, 22, 6, '#5b6270'));
  const bossRent = svg(220, 240, R(92, 176, 36, 58, 14, '#2b2f38') + P('M66 150 L154 150 L142 206 L78 206 Z', '#54b6a0') + C(110, 168, 15, '#fff6cc') + P('M56 134 L30 112 M164 134 L190 112') + L(26, 106, 15, 11, '#bfe0f2') + L(194, 106, 15, 11, '#bfe0f2') +
    P('M58 104 Q110 76 162 104 L170 156 L50 156 Z', '#a34fd1') + [[76, 116], [100, 130], [128, 112], [146, 138], [82, 142]].map(p => C(p[0], p[1], 6, '#ffd84a', N)).join('') +
    C(110, 56, 42, '#3a3030') + [[74, 34], [94, 20], [118, 18], [142, 32], [150, 54], [70, 56]].map(p => C(p[0], p[1], 13, '#ff8fb3')).join('') + face(110, 64, 32, '#f2c79c', 'angry') +
    P('M162 110 L196 76', 'none', 'stroke-width="13" stroke="#f2c79c"') + R(176, 24, 42, 54, 4, '#fff') + T(197, 46, 14, 'TIỀN') + T(197, 63, 14, 'TRỌ'));
  const bossRoller = svg(240, 230, R(54, 10, 132, 92, 10, '#ffb020') + R(70, 24, 100, 50, 8, '#9fd0ea') + face(120, 54, 19, '#e8c39a', 'open') + P('M98 44 Q120 18 142 44 Z', '#ff7a1a') + R(38, 92, 164, 44, 10, '#ffb020') + T(120, 122, 25, 'THI CÔNG') + R(18, 134, 204, 86, 26, '#8a93a3') + [148, 164, 182, 200].map(y => P(`M30 ${y} L210 ${y}`, 'none', 'stroke="#6b7280"')).join('') + C(52, 14, 11, '#ff5a3c') + C(188, 14, 11, '#ff5a3c'));

  // ----- customers waiting at the finish -----
  const customer = (o) => svg(110, 180, P('M44 128 L42 170 M66 128 L68 170', 'none', `stroke-width="13" stroke="${o.pants || '#3a4766'}"`) + (o.long ? P('M32 84 Q55 72 78 84 L88 148 L22 148 Z', o.shirt) : P('M30 84 Q55 72 80 84 L80 132 L30 132 Z', o.shirt)) +
    P('M32 88 L14 112 M78 88 L96 62', 'none', 'stroke-width="10" stroke="#f2c79c"') + (o.long2 ? P('M28 44 Q55 6 82 44 L86 88 L24 88 Z', o.hair) : C(55, 44, 27, o.hair)) + face(55, 52, 22, '#f2c79c', o.mood || 'open') +
    (o.hat === 'non' ? P('M16 46 Q55 -10 94 46 Z', '#e9cc8c') : o.hat === 'cap' ? P('M31 40 Q55 8 79 40 Z', o.hatc) + P('M55 40 L94 42', 'none', `stroke="${o.hatc}" stroke-width="7"`) : o.hat === 'helmet' ? P('M27 50 Q26 14 55 14 Q84 14 83 50 Q55 34 27 50 Z', o.hatc) : o.nohair ? '' : P('M31 44 Q55 22 79 44 Q55 32 31 44 Z', o.hair)) +
    (o.extra || '') +
    (o.glasses ? C(47, 51, 8, '#dff3ff', 'fill-opacity=".5"') + C(63, 51, 8, '#dff3ff', 'fill-opacity=".5"') : ''));

  // ----- scenery -----

  // ----- story panels (360 x 400) -----
  const me = (x, y, s, o = {}) => `<g transform="translate(${x} ${y}) scale(${s})">` + P('M-46 92 Q-44 48 0 46 Q44 48 46 92 Z', o.shirt || '#5b7fd1') + P('M-12 46 L0 62 L12 46', '#fff') + C(0, 8, 40, '#2d2a33') + face(0, 14, 34, '#f5cfa6', o.mood) + P('M-34 6 Q-30 -34 4 -32 Q36 -30 34 8 Q22 -10 8 -12 Q-14 -8 -34 6 Z', '#2d2a33') +
    C(-12, 13, 11, '#e8f7ff', 'fill-opacity=".45"') + C(12, 13, 11, '#e8f7ff', 'fill-opacity=".45"') + P('M-1 13 L1 13') + (o.extra || '') + '</g>';
  const panel = b => svg(360, 400, b);
  const story = [
    panel(R(-5, -5, 370, 410, 0, '#ffd166', N) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M180 210 L${180 + 420 * Math.cos(i * .785)} ${210 + 420 * Math.sin(i * .785)} L${180 + 420 * Math.cos(i * .785 + .39)} ${210 + 420 * Math.sin(i * .785 + .39)} Z" fill="#ffe08f" stroke="none"/>`).join('') +
      me(180, 210, 1.7, { shirt: '#2b3350', extra: P('M-48 -26 L0 -48 L48 -26 L0 -6 Z', '#2b3350') + P('M34 -20 L38 8', 'none', 'stroke="#ffb020" stroke-width="4"') + C(38, 10, 4, '#ffb020') }) + `<g transform="rotate(-10 268 300)">` + R(212, 262, 124, 78, 6, '#fffdf2') + T(274, 290, 17, 'CỬ NHÂN') + T(274, 312, 20, 'I.T', '#e8352c') + C(318, 324, 10, '#e8352c') + '</g>' +
      [[40, 60, '#ff5a5a'], [310, 70, '#4aa8ff'], [70, 130, '#54cf7a'], [290, 150, '#c77bff'], [120, 40, '#fff'], [240, 36, '#ff8c42']].map(p => R(p[0], p[1], 14, 14, 3, p[2], `transform="rotate(25 ${p[0]} ${p[1]})"`)).join('')),
    panel(R(-5, -5, 370, 410, 0, '#a9c9e8', N) + R(30, 30, 130, 100, 6, '#dff1fb') + P('M95 30 L95 130 M30 80 L160 80') + R(190, 40, 140, 66, 8, '#fff') + T(260, 68, 17, 'Nhân viên') + T(260, 92, 17, 'xuất sắc: AI', '#e8352c') +
      `<g transform="translate(150 118) scale(1.7)"><g transform="translate(0 0)">${inner(bot)}</g></g>` + R(110, 268, 260, 22, 4, '#b9793f') + R(126, 290, 18, 120, 2, '#8d5a2c') + R(150, 208, 60, 46, 5, '#2b3350') + R(174, 254, 12, 14, 0, '#2b3350') + me(60, 292, 1.15, { mood: 'open', shirt: '#5b7fd1' })),
    panel(R(-5, -5, 370, 410, 0, '#f6b8a0', N) + R(-5, 318, 370, 90, 0, '#b9793f') + `<g transform="translate(92 176) scale(1.15)">` + P('M-46 92 Q-44 48 0 46 Q44 48 46 92 Z', '#33415f') + C(0, 6, 40, '#5a3326') + face(0, 14, 32, '#f5cfa6') + P('M-34 10 Q-20 -30 34 8 Q30 -36 -6 -32 Q-36 -24 -34 10 Z', '#5a3326') + '</g>' +
      P('M176 24 L338 24 L338 372 Q318 392 298 372 Q278 356 258 372 Q238 392 218 372 Q198 356 176 372 Z', '#fff') + T(257, 52, 16, 'TUYỂN THỰC TẬP', '#e8352c') + ['React, Java, C++', 'DevOps, SEO', 'Sửa ống nước', 'Sửa điều hòa', '10 năm k.nghiệm', 'Biết nấu cơm', 'Chịu áp lực'].map((t, i) => C(194, 81 + i * 32, 5, '#54cf7a') + T(266, 87 + i * 32, 14, t)).join('') + R(190, 302, 134, 46, 8, '#ffd84a') + T(257, 332, 21, 'LƯƠNG: 💵 0', '#e8352c')),
    panel(R(-5, -5, 370, 410, 0, '#2c3560', N) + R(210, 30, 116, 116, 6, '#141a38') + C(284, 70, 20, '#ffeeb0', N) + R(-5, 330, 370, 80, 0, '#574a72') + me(130, 226, 1.35, { mood: 'angry', shirt: '#7a86b8' }) + R(214, 290, 90, 50, 8, '#ff8c42') + T(259, 322, 22, 'MÌ TÔM', '#fff') + P('M238 280 Q230 266 240 254 M262 280 Q254 266 264 254', 'none', 'stroke="#fff" opacity=".7"') +
      `<g transform="rotate(-7 90 90)">` + R(26, 34, 150, 96, 5, '#fff6c9') + T(101, 64, 20, 'TIỀN TRỌ') + T(101, 94, 26, '💵 300', '#e8352c') + T(101, 118, 15, 'còn 5 ngày!') + '</g>'),
    panel(R(-5, -5, 180, 410, 0, '#5b6fb0', N) + R(175, -5, 190, 410, 0, '#ffcf8f', N) + P('M175 -5 L175 405', 'none', 'stroke-width="6"') + me(88, 206, 1.25, { extra: R(30, 4, 14, 36, 4, '#20242e') }) +
      `<g transform="translate(268 206) scale(1.25)">` + P('M-46 92 Q-44 48 0 46 Q44 48 46 92 Z', '#c0563f') + C(0, 4, 40, '#6a5a58') + C(0, -34, 15, '#6a5a58') + face(0, 14, 33, '#f0c49a') + P('M-33 6 Q0 -34 33 6 Q0 -12 -33 6 Z', '#6a5a58') + R(-46, 6, 14, 36, 4, '#20242e') + '</g>' +
      P('M196 40 L340 40 L340 98 L290 98 L276 118 L270 98 L196 98 Z', '#fff') + T(268, 64, 16, 'Có cần tiền') + T(268, 86, 16, 'không con?') + P('M14 340 L160 340 L160 384 L14 384 L14 340 M80 340 L88 322 L98 340', '#fff') + T(87, 368, 15, 'Con đủ mà mẹ!')),
    panel(R(-5, -5, 370, 410, 0, '#ff9f5a', N) + C(180, 176, 84, '#ffe08f', N) + [[0, 90, 60], [56, 60, 50], [250, 70, 56], [300, 110, 70]].map(b => R(b[0], 200 - b[1], b[2], b[1] + 30, 2, '#c9688a', N)).join('') + R(-5, 214, 370, 200, 0, '#6a7080', N) + P('M168 214 L192 214 L250 405 L110 405 Z', '#7b8294', N) + P('M180 226 L180 250 M180 272 L180 400', 'none', 'stroke="#fff" stroke-width="7" stroke-dasharray="26 22"') +
      `<g transform="translate(84 92) scale(1.6)">${inner(hero)}</g>`),
  ];

  const sign = body => svg(120, 160, R(55, 96, 10, 60, 3, '#9aa1ad') + P('M60 8 L114 102 L6 102 Z', '#ffcf33', 'stroke-width="6"') + body);
  const bird = (c, top) => svg(90, 130, P('M34 108 L30 124 L22 126 M54 108 L58 124 L66 126', 'none', 'stroke-width="5" stroke="#ff8f2e"') + P(`M36 ${top + 18} L36 84 L54 84 L54 ${top + 18} Z`, c) + P('M12 78 Q10 114 45 114 Q80 114 78 78 Q62 66 45 72 Q28 66 12 78 Z', c) + P('M20 84 Q26 102 40 98 M70 84 Q64 102 50 98 M38 76 L45 64 L52 76') + C(45, top + 14, 14, c) + P(`M57 ${top + 10} L74 ${top + 15} L57 ${top + 21} Z`, '#ff8f2e') + C(52, top + 10, 2.5, K, N));
  const Y = '#ffc21a', look = o => rider({ bike: Y, jacket: Y, helmet: Y, box: Y, plate: '29-404', ...o });
  const src = {
    heroRain: look({ jacket: '#4fb8f0', box: '#9adcff', extra: P('M35 40 Q32 6 60 6 Q88 6 85 40 Q60 52 35 40 Z', '#4fb8f0') + shine(44, 14, 14, 8, 4) }),
    heroHeat: look({ extra: P('M18 36 Q60 -18 102 36 Q60 46 18 36 Z', '#ecd08e') + P('M38 30 L56 6 M60 34 L60 5 M82 30 L64 6', 'none', 'stroke="#c9a65c" stroke-width="2"') }),
    heroCold: look({ jacket: '#c8452f', extra: R(38, 50, 44, 11, 5, '#54cf7a') + R(74, 54, 11, 26, 4, '#54cf7a') + C(60, 8, 7, '#fff') }),
    hero,

    debt: svg(110, 170, P('M46 118 L30 150 L16 146 M64 118 L78 140 L94 158', 'none', 'stroke-width="13" stroke="#3a4766"') + P('M30 78 Q55 64 80 78 L76 124 L34 124 Z', '#35b5a5') + P('M34 82 L12 62 M76 82 L98 100', 'none', 'stroke-width="10" stroke="#f2c79c"') + R(78, 92, 30, 20, 3, '#54cf7a') + T(93, 107, 13, '$') + C(55, 42, 27, '#2d2a33') + face(55, 50, 22, '#f2c79c', 'open') + P('M31 42 Q55 14 79 42 Q55 30 31 42 Z', '#2d2a33') + P('M84 30 Q92 38 86 44 Q80 38 84 30 Z', '#7cc7f0')),
    // warning signs for holes in the road, birds and the candy seller seen from behind
    signGap: sign(P('M30 62 L48 62 L52 70 M90 62 L72 62 L68 72', 'none', 'stroke-width="7"') + P('M52 78 L58 86 M66 80 L62 90', 'none', 'stroke-width="4"')),
    signFlood: sign(P('M34 64 Q42 56 50 64 Q58 72 66 64 Q74 56 84 64 M30 80 Q38 72 46 80 Q54 88 62 80 Q70 72 88 80', 'none', 'stroke-width="6" stroke="#1c78d0"')),
    pump: svg(110, 170, R(18, 150, 74, 14, 4, '#9aa1ad') + R(26, 22, 56, 130, 8, '#e8352c') + R(35, 34, 38, 28, 4, '#dff1fb') + T(54, 55, 17, 'HƯ') + R(35, 72, 38, 10, 3, '#fff') + P('M82 60 Q104 62 100 92 L100 118 Q98 130 88 124', 'none', 'stroke-width="6" stroke="#33415f"') + T(54, 116, 18, 'XĂNG', '#fff')),
    duck: bird('#ffd84a', 26), goose: bird('#fff', 4),
    candy: rider({ bike: '#e8352c', jacket: '#54cf7a', helmet: '#ff8fbf', box: '#e8352c', plate: '59-KẸO', extra: R(22, 58, 76, 50, 7, '#33415f') + C(42, 78, 13, '#9aa1ad') + C(78, 78, 13, '#9aa1ad') + C(42, 78, 5, K) + C(78, 78, 5, K) + T(60, 104, 13, 'KẸO KÉO', '#ffe08a') }),
    ninja, punk, balloon: roof, tin, car1: car('#f4f6f9', 'VỘI'), car2: car('#5ea9e8', 'MỚI LÁI'), bus, chicken, dog, stools, cart, barrier, uncle, aunties, buffalo, bot, crate, bossHR, bossRent, bossRoller,
  };
  const ring = (x, y, c) => C(x, y, 8.5, c) + C(x, y, 3.5, '#fff6e6', 'stroke-width="2"');
  const curlers = [[27, 58, '#e0b52e'], [25, 42, '#c8452f'], [31, 27, '#d63fd0'], [44, 17, '#e0b52e'], [58, 14, '#c8452f'], [71, 20, '#e0b52e'], [81, 32, '#d63fd0'], [85, 47, '#c8452f'], [83, 62, '#e0b52e']].map(c => ring(...c)).join('');
  const CUST = [
    { id: 'curl', n: 'Cô Ba Lô Cuốn', d: 'tóc cuốn lô đủ màu, ngậm tăm', o: { shirt: '#ff8fbf', long: 1, hair: '#2d2a33', mood: 'smile', extra: curlers + P('M47 64 L30 72', 'none', 'stroke="#c98a3a" stroke-width="3"') + [[36, 100], [58, 116], [72, 98], [44, 132], [70, 136]].map(p => C(p[0], p[1], 5, '#ffe45c', N)).join('') } },
    { id: 'mask', n: 'Chị Bảy Dưa Leo', d: 'đắp mặt nạ dưa leo, quấn khăn', o: { shirt: '#fff', long: 1, hair: '#7cc7f0', extra: C(55, 52, 21, '#dff3d6') + C(47, 49, 7, '#7bd34f') + C(63, 49, 7, '#7bd34f') + C(47, 49, 3, '#d8f5bd', N) + C(63, 49, 3, '#d8f5bd', N) + P('M48 63 L62 63') + P('M30 42 Q34 6 58 8 Q84 12 80 42 Q55 26 30 42 Z', '#7cc7f0') + P('M56 10 Q66 24 60 34') } },
    { id: 'tank', n: 'Chú Tám Quần Hoa', d: 'áo ba lỗ, quần đùi hoa, hói', o: { shirt: '#fff', hair: '#f2c79c', pants: '#f2c79c', nohair: 1, extra: P('M28 124 L82 124 L84 150 L58 150 L55 138 L52 150 L26 150 Z', '#ff7a3c') + [[36, 134], [48, 142], [66, 132], [76, 142]].map(p => C(p[0], p[1], 3.5, '#ffe45c', N)).join('') + P('M44 60 Q55 52 66 60', 'none', 'stroke-width="6"') + C(48, 38, 5, '#fff', `${N} opacity=".6"`) } },
    { id: 'gamer', n: 'Bé Bi Game Thủ', d: 'tai nghe xanh, mắt thâm quầng', o: { shirt: '#7a3ff2', hair: '#2d2a33', extra: P('M29 50 Q29 14 55 14 Q81 14 81 50', 'none', 'stroke-width="7" stroke="#35d0c0"') + R(22, 44, 13, 22, 6, '#35d0c0') + R(75, 44, 13, 22, 6, '#35d0c0') + P('M43 58 Q48 62 52 58 M59 58 Q64 62 68 58', 'none', 'stroke="#8d6aa8"') + T(55, 114, 20, 'GG', '#fff') } },
    { id: 'gym', n: 'Anh Gym Bắp Chuối', d: 'cơ bắp cuồn cuộn, băng đô đỏ', o: { shirt: '#2f3648', hair: '#2d2a33', extra: C(20, 96, 13, '#f2c79c') + C(90, 80, 13, '#f2c79c') + R(32, 32, 46, 9, 3, '#e8352c') + T(55, 114, 17, 'GYM', '#ffd84a') } },
    { id: 'non', n: 'Bà Năm Nón Lá', d: 'đội nón lá, áo bà ba tím', o: { shirt: '#a86be0', hat: 'non', hair: '#dfe3ea' } },
  ];
  CUST.forEach(c => { src['c_' + c.id] = customer(c.o); });
  const door = (x, y, f) => R(x, y, 130, 236, 4, f) + R(x + 16, y + 18, 98, 84, 4, 'none') + R(x + 16, y + 122, 98, 94, 4, 'none');
  const boxy = (x, y, w, h) => R(x, y, w, h, 4, '#d9a566') + P(`M${x} ${y + h * .3} L${x + w} ${y + h * .3} M${x + w / 2} ${y} L${x + w / 2} ${y + h * .3}`);
  const late = [ // rent is due and there is not enough money
    panel(R(-5, -5, 370, 410, 0, '#f2b066', N) + R(-5, 330, 370, 80, 0, '#8d5a2c') + door(24, 94, '#5b8f86') + C(140, 220, 7, '#ffd84a') + [[176, 120, 'RẦM!', 30], [196, 72, 'RẦM!', 40]].map(t => `<text x="${t[0] + 60}" y="${t[1]}" font-family="'Baloo 2',Arial,sans-serif" font-weight="800" font-size="${t[3]}" text-anchor="middle" fill="#e8352c" stroke="#fff" stroke-width="7" paint-order="stroke" transform="rotate(-8 ${t[0]} ${t[1]})">${t[2]}</text>`).join('') +
      P('M160 170 L182 160 M164 196 L188 196 M160 220 L182 232', 'none', 'stroke-width="5"') + `<g transform="translate(150 150) scale(.88)">${inner(bossRent)}</g>`),
    panel(R(-5, -5, 370, 410, 0, '#161c3a', N) + R(214, 34, 108, 108, 6, '#0d1228') + C(288, 74, 17, '#ffeeb0', N) + R(-5, 330, 370, 80, 0, '#2c2748') + P('M34 344 Q30 190 150 184 Q270 190 268 344 Z', '#55649c') + P('M70 336 Q76 260 100 226 M210 336 Q216 270 196 230', 'none', 'opacity=".5"') +
      P('M96 262 Q150 226 204 262 Q204 304 150 306 Q96 304 96 262 Z', '#0d1228') + L(128, 268, 13, 15, '#fff') + L(172, 268, 13, 15, '#fff') + C(131, 271, 5, K, N) + C(175, 271, 5, K, N) + C(286, 336, 60, '#ffe08f', `${N} opacity=".28"`) + `<g transform="rotate(12 286 330)">` + R(266, 296, 40, 70, 7, '#20242e') + R(271, 303, 30, 52, 3, '#ffe08f') + T(286, 326, 13, 'BÀ') + T(286, 342, 13, 'SÁU') + '</g>' + P('M250 300 L238 288 M322 300 L334 288 M286 284 L286 266', 'none', 'stroke="#ffe08f" stroke-width="5"')),
    panel(R(-5, -5, 370, 410, 0, '#a8d5ec', N) + R(-5, 40, 230, 300, 0, '#f3d9a4') + R(-5, 330, 370, 80, 0, '#9aa1ad') + door(40, 94, '#5b8f86') + P('M20 206 Q105 236 190 206', 'none', 'stroke-width="9" stroke="#6b7280"') + P('M84 214 L84 196 Q105 168 126 196 L126 214', 'none', 'stroke-width="9" stroke="#8a93a3"') + R(74, 212, 62, 50, 8, '#ffc21a') + C(105, 232, 7, K) + P('M105 234 L105 248', 'none', 'stroke-width="6"') +
      boxy(196, 300, 76, 56) + boxy(206, 256, 56, 44) + R(20, 330, 60, 42, 8, '#c0563f') + P('M38 330 L38 318 L62 318 L62 330') + me(302, 262, 1.02, { mood: 'angry', shirt: '#7a86b8' })),
    panel(R(-5, -5, 370, 410, 0, '#ffd166', N) + R(-5, 330, 370, 80, 0, '#9aa1ad') + `<g transform="translate(142 104) scale(.95)">${inner(bossRent)}</g>` + `<g transform="rotate(-6 214 262)">` + R(158, 222, 112, 74, 7, '#4a5163') + R(167, 231, 94, 56, 3, '#8fd3ff') + T(214, 266, 22, '&lt;/&gt;') + R(146, 296, 136, 12, 5, '#cfd5de') + '</g>' +
      me(74, 236, 1.02, { mood: 'open', shirt: '#7a86b8' }) + P('M112 262 L142 250', 'none', 'stroke-width="12" stroke="#f5cfa6"') + P('M24 40 L186 40 L186 98 L112 98 L92 122 L92 98 L24 98 Z', '#fff') + T(105, 64, 16, 'Trả con cái máy') + T(105, 86, 16, 'gửi CV cô ơi!')),
  ];
  const url = s => s.startsWith('<svg') ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) : s;
  const img = {};
  for (const k in src) { const i = new Image(); i.src = url(src[k]); img[k] = i; }
  window.ART = { src, img, url, CUST, story, late };
}
