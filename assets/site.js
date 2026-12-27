/* 重新整理回到最上面；按上一頁還是回到原本的位置 */
if (performance.getEntriesByType('navigation')[0]?.type === 'reload') {
  history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  scrollTo({ top: 0, behavior: 'instant' });
  addEventListener('load', () => setTimeout(() => { history.scrollRestoration = 'auto'; }, 300));
}
const ROOT = document.currentScript.src.replace(/assets\/site\.js.*$/, '');
/* ========== 平常會改的東西都在這 ========== */
const FANS = { youtube: 20500, tiktok: 8868, instagram: 5143, twitch: 1733, x: 1644 };  // 粉絲數
const START_PAGE = 'home';  // 打開時先顯示哪一頁：home / business / soon / roulette
const BG_VIDEO = [ROOT + 'hero_d.mp4', ROOT + 'hero_m.mp4'];  // 首屏背景影片：電腦版（橫式）、手機版（直式）
const SLOTS = [  // 常開台時段：開始、結束、說明、是否只有平日
  [10.5, 12, '平日白天', true], [14, 17, '平日下午', true], [22, 23.5, '晚上', false]
];
// 卡池：影片ID、觀看數（萬）、標題。UR 30萬以上、SSR 15萬以上、SR 10萬以上，其他是 R
const POOL = [
  ['kGN6BllNnEA',52,'把幻象玩到極致，幻象飛船融入術'],['Qt0MuilX_y8',47,'給你看看第三人稱玩法的APEX'],['BpPkshUocjo',44,'躲貓貓高手都在民間…'],
  ['UcTEAVT1gfg',38,'教你如何用幻象面壁思過法上分'],['AQYr-_VGZ9g',32,'當隊友是ㄆ友'],['mcHCtouCPjM',31,'氣球上分法！'],
  ['NpIoEo2fr_o',23,'新手應該要會的三種配槍法'],['M1HS49S8Lj0',20,'瘋狂瑪吉大玉螺旋丸'],['CiXDw0hqpuM',19,'隊友在狗我們在屁話'],['qG7Ksf1Cs4w',19,'頂獵炸彈跳真的有用了'],
  ['zuFFOrf_PWo',17,'精修繪畫大師怎麼輸'],['kHwCcoVKc5g',17,'幻象戰地記者為您報導會戰現況'],['3NSUDCx_qGw',17,'暗碼士虛空空氣牆戰法'],['8kY8BL5anDo',16,'黃雀峽谷老六通道'],
  ['5hWxkblzh0Q',16,'APEX重生台隱形術示範給你看'],['Bib9IugRXLA',15,'老六點位缺德洞，有誰能比我缺德'],
  ['Je5QmcM22uQ',14,'隊友喜歡吃臭臭溝'],['9LUAdfSXmAw',14,'一失足成千古恨'],['VyleE4OxHdo',13,'會被愚人節活動笑死'],['FDCiKEGYqFk',12,'不講武德卑鄙源之柱'],
  ['hr2shR8yXSI',12,'如何用變幻Q讓生命線崩潰'],['sS6tvtzcn48',11,'歡迎光臨峽谷小市~'],['j-MvqcV-LtA',11,'一張卡價值一台車？超框包開盒!'],['qA2sWY6X_9c',11,'用Apex玩星際大戰'],
  ['kkbRXxnZqc8',10,'歡迎來到國家地理頻道'],['2OIuKFRdKcI',10,'自古CT不抬頭'],['0iFfMTDfeLE',10,'EA沒在做事讓我繼續玩地鼠'],
  ['1X2C52FpvyM',9.4,'我是買遊戲王卡還是在打大老二？'],['zbE5VKsZRPc',2.4,'第三十三式－狙高臨下之術'],['aymWkTd-STY',2.1,'工程師要加班囉!!!'],['rjgp9e5VtXk',2.1,'你們怎麼可以侮辱藝術品!'],
  ['9ajbXlfMvz8',2,'APEX變恐怖遊戲啦!!'],['L6PZQPMawlk',1.6,'左邊數來第三根!!!'],['ZsRdaHmkOx4',1,'老婆餅真好吃'],['2ZEeFP8ZoLo',.58,'這個APEX是 尛'],['wTvwlPxjebQ',.34,'寶可夢三十週年 RGB!!!']
];
/* ========================================== */

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const thumb = id => `https://i.ytimg.com/vi/${id}/oar2.jpg`, link = id => `https://www.youtube.com/shorts/${id}`;
const views = n => n >= 1 ? n + ' 萬' : Math.round(n * 10000).toLocaleString('en-US');
const rank = n => n >= 30 ? 'UR' : n >= 15 ? 'SSR' : n >= 10 ? 'SR' : 'R';

/* 數字 */
const total = Object.values(FANS).reduce((a, b) => a + b, 0);
$$('[data-total]').forEach(e => e.textContent = (Math.floor(total / 1000) * 1000).toLocaleString('en-US') + '+');
$$('[data-fans]').forEach(e => e.textContent = FANS[e.dataset.fans].toLocaleString('en-US'));
$('#year').textContent = new Date().getFullYear();

/* 縮圖服務掛掉時自動改抓原圖 */
$$('img[data-raw]').forEach(img => {
  const fallback = () => { img.src = img.dataset.raw; };
  if (img.complete && !img.naturalWidth && img.loading !== 'lazy') fallback();
  else img.addEventListener('error', fallback, { once: true });
});

/* 去背遮罩：照著立繪描的輪廓 */
const MASK = 'M6,680 0,688 0,998 86,998 89,952 95,934 94,928 94,900 98,880 102,872 104,860 108,850 108,839 114,816 114,802 108,811 105,809 106,767 105,752 104,752 103,773 102,775 99,775 95,752 68,708 63,693 61,693 61,704 59,705 52,698 42,694 42,688 47,686 46,684 24,682 8,688 7,680zM268,0 269,43 271,53 270,60 257,62 227,78 212,80 202,87 192,98 184,111 178,128 177,143 174,146 158,146 141,143 104,123 104,129 109,143 117,172 126,196 127,207 131,218 133,226 139,236 139,241 134,253 130,274 130,305 132,305 133,273 141,244 144,245 158,264 158,272 156,282 154,300 151,302 151,309 153,316 153,336 148,338 143,338 143,339 151,341 154,345 161,377 164,378 166,384 167,398 160,412 152,414 152,416 161,416 168,411 176,407 179,419 181,443 188,459 188,466 203,466 209,456 212,454 222,477 225,473 227,461 229,461 239,475 240,475 241,472 243,472 243,470 239,464 236,457 236,448 239,449 242,455 248,457 246,450 251,444 253,444 253,448 255,448 257,452 266,473 256,523 235,558 199,647 182,682 172,728 169,758 169,836 170,843 177,860 177,866 170,877 170,888 180,926 179,936 181,945 185,998 434,998 442,840 460,799 456,735 463,723 544,878 562,998 663,998 620,918 618,907 606,891 598,877 584,844 540,761 521,732 491,702 487,688 483,689 482,686 475,684 470,675 465,673 466,662 476,664 480,659 481,650 474,640 473,636 471,638 466,646 464,664 456,664 450,657 446,650 446,640 454,590 456,559 455,540 451,509 443,488 422,448 410,446 406,443 404,426 409,414 401,414 398,411 395,395 396,378 398,370 400,366 403,366 405,370 403,361 404,336 406,329 412,327 412,307 415,305 420,311 424,311 424,309 417,300 414,290 414,280 416,277 417,264 420,262 423,264 425,259 421,256 419,247 417,200 420,199 428,216 429,228 428,254 431,248 435,227 434,212 429,185 409,145 402,138 403,132 412,134 421,130 423,127 417,128 408,127 394,119 385,103 379,89 365,70 358,64 330,20 319,8 309,4 308,0zM221,87 220,93 186,142 178,145 179,131 186,111 192,102 205,89 217,85z';
document.documentElement.style.setProperty('--m', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1000 1000' preserveAspectRatio='none'><filter id='f'><feGaussianBlur stdDeviation='.7'/></filter><path filter='url(#f)' fill-rule='evenodd' d='${MASK}'/></svg>`)}")`);

/* 分頁 */
const PAGES = ['home', 'business', 'soon', 'roulette'], SOLO = document.body.dataset.page;  // SOLO：分頁版每頁一個網址
let current = SOLO || START_PAGE;
const nav = $('#nav');
const paintNav = () => nav.classList.toggle('solid', current !== 'business' || window.scrollY > 60);
function show(id) {
  if (!PAGES.includes(id)) id = 'home';
  $$('.page').forEach(p => p.classList.toggle('on', p.id === 'p-' + id));
  $$('.nav li button').forEach(b => b.dataset.go === id ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  window.scrollTo({ top: 0, behavior: 'instant' });
  current = id; paintNav();
  if (id === 'roulette' && wheel) wheel.draw();
}
window.addEventListener('scroll', paintNav, { passive: true });
if (SOLO) paintNav(); else document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]');
  if (!go) return;
  const id = go.dataset.go;
  if (id !== current && window.top === window) { try { history.pushState({ id }, '', '#' + id); } catch (_) {} }
  show(id);
});
if (!SOLO) window.addEventListener('popstate', e => show((e.state && e.state.id) || location.hash.slice(1) || START_PAGE));

/* 星星：抽到好卡時噴出來 */
function star(c, x, y, r, a, color) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const q = a + i * Math.PI / 5, k = i % 2 ? r * .46 : r; c.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); }
  c.closePath(); c.fillStyle = color; c.fill();
}
function field(cv) {
  const c = cv.getContext('2d'); let w = 0, h = 0, seen = true;
  const fit = () => { const d = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); };
  fit(); window.addEventListener('resize', fit);
  new IntersectionObserver(([x]) => seen = x.isIntersecting).observe(cv);
  return { c, fit, get w() { return w; }, get h() { return h; }, get seen() { return seen; } };
}

/* 首屏背景影片：靜音循環，捲走或切分頁就暫停 */
(() => {
  const v = $('#bgv'), btn = $('#hold'); let hold = false, seen = true;
  if (!v || calm || !BG_VIDEO[0]) return;
  const go = () => { if (hold || !seen) v.pause(); else v.play().catch(() => {}); };
  v.muted = true;
  v.addEventListener('playing', () => { v.classList.add('on'); btn.hidden = false; });
  const load = () => { if (navigator.connection?.saveData) return; v.src = BG_VIDEO[innerWidth < 760 ? 1 : 0]; new IntersectionObserver(([x]) => { seen = x.isIntersecting; go(); }).observe($('#hero')); };
  document.readyState === 'complete' ? load() : window.addEventListener('load', load);
  btn.addEventListener('click', () => { hold = !hold; btn.classList.toggle('off', hold); btn.setAttribute('aria-label', hold ? '播放背景影片' : '暫停背景影片'); go(); });
})();

/* 拆包 */
const burst = $('#burst') && (() => {
  const f = field($('#burst')); let p = [], on = false;
  const tick = () => {
    f.c.clearRect(0, 0, f.w, f.h);
    p = p.filter(o => (o.l -= .014) > 0);
    p.forEach(o => { o.x += o.dx; o.y += o.dy; o.dy += .16; o.dx *= .99; o.a += .06; f.c.globalAlpha = Math.min(1, o.l * 1.6); star(f.c, o.x, o.y, o.r, o.a, o.k); });
    if (p.length) requestAnimationFrame(tick); else { on = false; f.c.clearRect(0, 0, f.w, f.h); }
  };
  return (node, colors, n) => {
    if (calm) return;
    const a = node.getBoundingClientRect(), b = $('#burst').getBoundingClientRect(); f.fit();
    for (let i = 0; i < n; i++) { const q = Math.random() * 6.3, v = 4 + Math.random() * 9; p.push({ x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height * .38, dx: Math.cos(q) * v, dy: Math.sin(q) * v - 3, r: 4 + Math.random() * 11, a: q, l: 1, k: colors[i % colors.length] }); }
    if (!on) { on = true; tick(); }
  };
})();
const SPARK = { UR: ['#ff5f6d', '#ffc371', '#7dffb0', '#6fb7ff', '#d28bff'], SSR: ['#f7c66b', '#fff1c4'], SR: ['#8cc2ff', '#e6f2ff'] };
const count = r => POOL.filter(c => rank(c[1]) === r).length;
if ($('#odds')) [['UR', '30 萬觀看以上'], ['SSR', '15 萬以上'], ['SR', '10 萬以上'], ['R', '其他好料']].forEach(([r, t]) => { const s = el('span'); s.append(el('b', '', r), `${t}，${count(r)} 張`); $('#odds').append(s); });

function drawCards() {
  const pick = (test, not) => { const c = POOL.filter(x => test(rank(x[1])) && !not.includes(x)); return c[Math.floor(Math.random() * c.length)]; };
  const roll = () => { const n = Math.random(); return n < .1 ? 'UR' : n < .32 ? 'SSR' : n < .62 ? 'SR' : 'R'; };
  const out = [];
  for (let i = 0; i < 2; i++) { const r = roll(); out.push(pick(x => x === r, out)); }
  const n = Math.random(), top = n < .24 ? 'UR' : n < .6 ? 'SSR' : 'SR';
  out.push(pick(x => x === top, out));
  return out;
}
/* 拆包：按住包裝往旁邊撕，鋁箔跟著手捲起來；撕到底整條飛掉，卡片從袋口抽出來 */
if ($('#pack')) (() => {
  const pack = $('#pack'), box = $('#cards'), again = $('#again'), sec = $('#packs'), table = pack.parentNode, cv = $('#tear'), c = cv.getContext('2d');
  const q = s => pack.querySelector(s), top = q('.top'), topc = q('.top canvas'), lip = q('.lip'), bot = q('.bot'), pin = q('.pin');
  const S = 58, REST = .13, D = Math.min(devicePixelRatio || 1, 2), LV = 10;  // 封口高度、一開始就翹起來的一角、解析度、明暗階數
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms)), lim = (v, a, b) => Math.max(a, Math.min(b, v)), PX = v => v.toFixed(1) + 'px';
  const RED = getComputedStyle(document.documentElement).getPropertyValue('--red').trim() || '#e0262d';
  let W = 0, H = 0, ox = 0, oy = 0, cw = 0, ch = 0, jag = [], wr = [], tex = {};
  let state = 'sealed', got = null, best = 'SR';                       // sealed 沒拆 → busy 演出中 → open 拆完
  let dir = 1, p = REST, goal = REST, held = false, hover = false, moved = 0, taps = 0, grabX = 0, grabP = 0, run = null;
  let raf = 0, last = 0, seen = false, used = false, tick = 0, openAt = 0, speed = 0, free = null, bits = [];
  const pose = { x: 0, y: 0, r: -4, vx: 0, vy: 0, vr: 0 }, wob = { a: 0, va: 0 };

  /* ---------- 材質：封口那條（正面紅、背面銀），撕口每包都不一樣 ---------- */
  const sheet = () => { const k = el('canvas'); k.width = Math.ceil(W * D); k.height = (S + 8) * D; const x = k.getContext('2d'); x.scale(D, D); return [k, x]; };
  const edge = x => { const i = lim(x / 6, 0, jag.length - 1.001), k = i | 0; return jag[k] + (jag[k + 1] - jag[k]) * (i - k); };
  const alongEdge = (x, a, b) => { const st = b > a ? 6 : -6; for (let i = a; st > 0 ? i < b : i > b; i += st) x.lineTo(i, edge(i)); x.lineTo(b, edge(b)); };
  function skin(back, flap) {
    const [k, x] = sheet(); x.beginPath();
    for (let i = 0; i <= 25; i++) x.lineTo(W * i * .04, i % 2 ? 0 : H * .016);
    alongEdge(x, W, 0); x.closePath(); x.save(); x.clip();
    const g = x.createLinearGradient(0, 0, 0, S + 8); g.addColorStop(0, '#eef2f8'); g.addColorStop(.45, '#a3aebf'); g.addColorStop(.7, '#d5dce7'); g.addColorStop(1, '#8f9bae');
    x.fillStyle = back ? g : RED; x.fillRect(0, 0, W, S + 8);
    for (let i = 0; i < W; i += 5) { x.fillStyle = back ? 'rgba(30,42,64,.24)' : 'rgba(255,255,255,.28)'; x.fillRect(i, 0, 2, 34); x.fillStyle = back ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.12)'; x.fillRect(i + 2, 0, 3, 34); }
    if (!back) {
      const v = x.createLinearGradient(0, 0, W, 0); [[0, '6,9,16,.42'], [.08, '6,9,16,0'], [.15, '255,255,255,.2'], [.27, '255,255,255,0'], [.74, '255,255,255,0'], [.84, '255,255,255,.1'], [.91, '6,9,16,0'], [1, '6,9,16,.42']].forEach(([o, r]) => v.addColorStop(o, `rgba(${r})`));
      x.fillStyle = v; x.fillRect(0, 0, W, S + 8);
      x.fillStyle = '#fff'; x.font = '800 12px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('←　從這裡撕開　→', W / 2, 45);
    }
    x.restore();
    if (flap) { x.beginPath(); x.moveTo(0, edge(0)); alongEdge(x, 0, W); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 1.6; x.stroke(); }
    return k;
  }
  const shade = (back, lv) => tex[(back ? 'b' : 'f') + lv] ||= (() => {   // 同一張材質的亮暗版，用到才畫
    const [k, x] = sheet(), a = lv / LV; x.drawImage(tex[back ? 'back' : 'front'], 0, 0, W, S + 8); x.globalCompositeOperation = 'source-atop';
    x.fillStyle = a < 0 ? `rgba(8,10,18,${-a * .74})` : `rgba(255,255,255,${a * .92})`; x.fillRect(0, 0, W, S + 8); return k;
  })();
  function build() {
    W = pack.offsetWidth; H = pack.offsetHeight; tex = {};
    let n = 0; jag = Array.from({ length: Math.ceil(W / 6) + 2 }, (_, i) => (n = n * .6 + (Math.random() - .5) * 4.4, S - 4 + n + (i % 2 ? 1.3 : -1.3)));
    n = 0; wr = Array.from({ length: Math.ceil(W / 4) + 2 }, () => (n = n * .7 + (Math.random() - .5) * .5));   // 鋁箔皺褶
    tex.front = skin(false, true); tex.back = skin(true, true);
    topc.width = tex.front.width; topc.height = tex.front.height; topc.style.width = W + 'px'; topc.style.height = S + 8 + 'px'; topc.getContext('2d').drawImage(skin(false, false), 0, 0);
    lip.width = tex.front.width; lip.height = tex.front.height; lip.style.width = W + 'px'; lip.style.height = S + 8 + 'px';
    const x = lip.getContext('2d'); x.scale(D, D); x.beginPath(); x.moveTo(0, edge(0)); alongEdge(x, 0, W); x.strokeStyle = 'rgba(255,255,255,.92)'; x.lineWidth = 3.4; x.stroke();
    const pts = up => jag.map((_, i) => { const u = Math.min(i * 6, W); return `${PX(u)} ${PX(edge(u) - up(i))}`; }).join(',');
    bot.style.clipPath = `polygon(${pts(() => 1)},${W}px ${H + 2}px,0 ${H + 2}px)`;
    pin.style.clipPath = `polygon(${pts(i => 7 + (i * 7 % 5) * .8)},${W}px ${S + 60}px,0 ${S + 60}px)`;   // 後面那層鋁箔比前面高一點
  }
  function fit() {
    let e = pack, x = 0, y = 0; while (e && e !== sec) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    cw = cv.clientWidth; ch = cv.clientHeight; ox = x - cv.offsetLeft; oy = y;
    if (cv.width !== Math.round(cw * D) || cv.height !== Math.round(ch * D)) { cv.width = Math.round(cw * D); cv.height = Math.round(ch * D); }
    if (pack.offsetWidth !== W || pack.offsetHeight !== H) build();
    paint(performance.now());
  }

  /* ---------- 畫撕起來的鋁箔：一小片一小片沿著彎曲的路徑接起來 ---------- */
  const rot = (A, B, a) => { const k = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 3; i++) { const u = A[i], v = B[i]; A[i] = u * k + v * s; B[i] = v * k - u * s; } };
  function ribbon(fx, L, open, up, tw, shadow) {
    const n = Math.max(2, Math.ceil(L / 3)), ds = L / n, T = [-dir, 0, 0], U = [0, 1, 0], N = [0, 0, 1], P = [fx, S / 2, 0], out = [], a = [], b = [];
    for (let i = 0; i < n; i++) {
      const s = i * ds; rot(T, N, open * (Math.exp(-s / 42) / 30 + 1 / 125) * ds); rot(T, U, -up * ds); rot(U, N, tw * ds);
      const z = 1 + P[2] / 720, tx = dir > 0 ? L - s : W - L + s, h = -dir, X = fx + (P[0] - fx) * z, Y = S / 2 + (P[1] - S / 2) * z, f = N[2] < 0 ? -1 : 1;
      const lum = f * (N[0] * -.36 + N[1] * -.42 + N[2] * .83) / .83 - 1, hi = Math.max(0, f * (N[0] * -.62 + N[1] * -.3 + N[2] * .72)) ** 14, bent = Math.min(1, s / 24);
      const lv = lim(Math.round(LV * (lim(lum * .8, -.95, 0) + hi * .75 + (wr[(tx / 4) | 0] || 0) * bent * (f < 0 ? .9 : .55))), -LV, LV);
      out.push([P[2], dir > 0 ? tx - ds : tx, f < 0, lv, h * T[0] * z, h * T[1] * z, U[0] * z, U[1] * z, X - tx * h * T[0] * z - S / 2 * U[0] * z, Y - tx * h * T[1] * z - S / 2 * U[1] * z]);
      a.push([X - U[0] * z * 20, Y - U[1] * z * 20]); b.unshift([X + U[0] * z * 22, Y + U[1] * z * 22]);
      for (let k = 0; k < 3; k++) P[k] += T[k] * ds;
    }
    if (shadow && a.length > 2) { c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 16 * D; c.shadowOffsetY = 9 * D; c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); a.concat(b).forEach(([x, y]) => c.lineTo(x, y)); c.fill(); c.restore(); }
    out.sort((x, y) => x[0] - y[0]);
    for (const [, tx, back, lv, m0, m1, m2, m3, m4, m5] of out) {
      if (Math.abs(m0 * m3 - m1 * m2) < .004) continue;
      const sx = Math.max(0, tx - .6), sw = Math.min(W - sx, ds + 1.2);
      c.save(); c.transform(m0, m1, m2, m3, m4, m5); c.drawImage(shade(back, lv), sx * D, 0, sw * D, (S + 8) * D, sx, 0, sw, S + 8); c.restore();
    }
  }
  const tint = (u, a) => best === 'UR' ? `hsla(${u * 300},100%,70%,${a})` : best === 'SSR' ? `hsla(42,100%,70%,${a})` : `hsla(212,100%,75%,${a})`;
  function leak(x0, x1, amt, t) {   // 袋口漏光：顏色就是這包最好的那張
    if (x1 - x0 < 3 || amt <= .01) return; c.save(); c.globalCompositeOperation = 'lighter';
    for (let x = x0; x < x1; x += 4) {
      const h = (20 + 150 * amt) * (.74 + .26 * Math.sin(x * .08 + t * .004) * Math.sin(x * .027 - t * .0031)) * Math.min(1, (x - x0 + 14) / 40, (x1 - x + 14) / 40), y = edge(x) + 3, g = c.createLinearGradient(0, y, 0, y - h);
      g.addColorStop(0, tint(x / W, .7 * amt)); g.addColorStop(.35, tint(x / W, .24 * amt)); g.addColorStop(1, tint(x / W, 0)); c.fillStyle = g; c.fillRect(x, y - h, 4, h);
    }
    c.restore();
  }
  function paint(t) {
    if (!W) return; const f = dir > 0 ? p * W : W - p * W, sealed = state === 'sealed';
    pack.style.transform = `translate(${PX(pose.x)},${PX(pose.y)}) rotate(${pose.r.toFixed(2)}deg)`;
    if (sealed) {
      const pts = [], far = dir > 0 ? W : 0; for (let x = f; dir > 0 ? x < W : x > 0; x += dir * 6) pts.unshift(`${PX(x)} ${PX(edge(x))}`);
      top.style.clipPath = `polygon(${PX(f)} 0,${far}px 0,${far}px ${PX(edge(far))},${pts.join(',')})`;
    }
    lip.style.clipPath = sealed ? (dir > 0 ? `inset(0 ${PX(W - f)} 0 0)` : `inset(0 0 0 ${PX(f)})`) : 'none';
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, cw, ch);
    c.translate(ox + W / 2 + pose.x, oy + H / 2 + pose.y); c.rotate(pose.r * Math.PI / 180); c.translate(-W / 2, -H / 2);
    const a = lim((p - REST) / (1 - REST), 0, 1);
    if (sealed) {
      leak(dir > 0 ? 0 : f, dir > 0 ? f : W, a * .9, t);
      if (p > .004) ribbon(f, p * W, .95 + 2.3 * Math.exp(-p * W / 46) + wob.a * .5, .0034 + wob.a * .006, dir * .0011, true);
      if ((held || run) && a > 0) { const y = edge(f), r = 22 + 16 * Math.min(1, speed), g = c.createRadialGradient(f, y, 0, f, y, r); g.addColorStop(0, `rgba(255,255,255,${.5 + .5 * Math.min(1, speed)})`); g.addColorStop(.3, tint(f / W, .55)); g.addColorStop(1, tint(f / W, 0)); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(f - r, y - r, r * 2, r * 2); c.restore(); }
    } else leak(0, W, Math.max(0, 1 - (t - openAt) / 620) * 1.25, t);
    for (const b of bits) { c.save(); c.globalAlpha = Math.min(1, b.l * 2); c.translate(b.x, b.y); c.rotate(b.a); c.scale(1, Math.cos(b.a * 2.3)); c.fillStyle = b.k; c.fillRect(-b.s, -b.s * .6, b.s * 2, b.s * 1.2); c.restore(); }
    if (free) { c.save(); c.globalAlpha = lim(2.4 - free.t * 2.6, 0, 1); c.translate(W / 2 + free.x, S / 2 + free.y); c.rotate(free.r); c.translate(-W / 2, -S / 2); ribbon(dir > 0 ? W : 0, W, 1.05 + free.t * .3, .0034, dir * .0011 * (1 + free.t * 3), false); c.restore(); }
  }

  /* ---------- 動起來 ---------- */
  const pull = (o, k, to, st, da, dt) => { const v = 'v' + k; o[v] += ((to - o[k]) * st - o[v] * da) * dt; o[k] += o[v] * dt; };
  const chip = (x, n, v) => { if (!calm) for (let i = 0; i < n; i++) bits.push({ x, y: edge(x), vx: (Math.random() - .5) * 190 * v - dir * 40, vy: -60 - Math.random() * 210 * v, a: Math.random() * 6, va: (Math.random() - .5) * 16, s: 1.2 + Math.random() * 2.4, l: .9, k: Math.random() < .5 ? '#e6ebf3' : RED }); };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  function loop(t) {
    raf = 0; const dt = lim((t - last) / 1000, .004, .034); last = t; const was = p, sealed = state === 'sealed';
    if (run) { const k = Math.min(1, (t - run.t) / run.d); goal = Math.max(goal, run.p + (1 - run.p) * k * k * (3 - 2 * k)); }
    if (sealed && goal > p) p = Math.min(goal, p + (goal - p) * (calm ? 1 : 1 - Math.exp(-dt * 24)) + dt * .03);
    speed = speed * .7 + (p - was) / dt * .3;
    if (p > was + .001) { if ((tick += p - was) > .07) { tick = 0; chip(dir > 0 ? p * W : W - p * W, 2, .5 + Math.min(1, speed)); if (held && navigator.vibrate) navigator.vibrate(6); } wob.va += (p - was) * 9; }
    const grab = (held || run) && sealed;
    pull(wob, 'a', 0, 190, 9, dt); pull(pose, 'r', sealed ? (grab ? dir * p * 2.6 : hover ? -1.5 : -4) : 0, 190, 19, dt); pull(pose, 'x', grab ? dir * lim((goal - p) * 60 + p * 5, 0, 16) : 0, 240, 20, dt); pull(pose, 'y', 0, 150, 17, dt);
    bits = bits.filter(b => (b.l -= dt * 1.15) > 0); bits.forEach(b => { b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; });
    if (free) { free.t += dt; free.vy += 1500 * dt; free.x += free.vx * dt; free.y += free.vy * dt; free.r += free.vr * dt; if (free.t > .95) free = null; }
    paint(t);
    if (sealed && p >= .985) return void open();
    const still = Math.abs(pose.vx) + Math.abs(pose.vy) + Math.abs(pose.vr) + Math.abs(pose.x) + Math.abs(pose.y) < .2 && Math.abs(wob.a) + Math.abs(wob.va) < .006;
    if (held || run || free || bits.length || goal - p > .002 || !still || (!sealed && t - openAt < 640)) wake(); 
  }

  /* ---------- 開出來 ---------- */
  function ready() { if (got) return; got = drawCards(); best = ['UR', 'SSR', 'SR', 'R'].find(r => got.some(k => rank(k[1]) === r)); got.forEach(k => { new Image().src = thumb(k[0]); }); }
  const first = () => { if (used) return; used = true; pack.classList.add('used'); };
  function make([id, n, t]) {
    const r = rank(n), card = el('div', 'card ' + r), a = el('a', 'flip'), face = el('span', 'face'), img = el('img');
    a.href = link(id); a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', `${r}：${t}，${views(n)}次觀看，到 YouTube 看`);
    img.src = thumb(id); img.alt = ''; img.onerror = () => { img.onerror = null; img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; };
    face.append(img, el('span', 'rar', r)); a.append(face, el('span', 'back', 'DASA'));
    const s = el('p'); s.append(el('b', '', views(n)), ' 次觀看'); card.append(a, el('h3', '', t), s);
    card.addEventListener('pointermove', e => {
      if (calm || e.pointerType === 'touch') return;
      const b = a.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      card.classList.add('live');
      card.style.setProperty('--ry', (x - .5) * 26 + 'deg'); card.style.setProperty('--rx', (.5 - y) * 20 + 'deg');
      card.style.setProperty('--gx', x * 100 + '%'); card.style.setProperty('--gy', y * 100 + '%');
    });
    card.addEventListener('pointerleave', () => { card.classList.remove('live'); ['--ry', '--rx', '--gx', '--gy'].forEach(k => card.style.removeProperty(k)); });
    return card;
  }
  async function open() {
    state = 'busy'; ready(); first(); openAt = performance.now(); held = false; run = null; p = goal = 1; again.disabled = true; again.textContent = '翻牌中…';
    top.style.clipPath = 'inset(0 0 100% 0)'; pack.classList.remove('held'); pack.classList.add('open'); table.classList.add('done'); pack.style.setProperty('--gl', best === 'UR' ? '#e58bff' : best === 'SSR' ? '#ffcf6b' : '#8cc2ff');
    if (!calm) { free = { x: 0, y: 0, r: 0, vx: dir * (170 + Math.min(260, speed * 70)), vy: -430, vr: dir * 1.9, t: 0 }; for (let i = 0; i < 9; i++) chip(Math.random() * W, 2, 1.3); if (navigator.vibrate) navigator.vibrate([14, 30, 22]); }
    wake(); await wait(720);
    box.replaceChildren(...got.map(make)); box.classList.add('on'); box.scrollLeft = 0; pack.classList.add('gone');
    const mid = table.clientWidth / 2 - box.offsetLeft, slide = box.scrollWidth > box.clientWidth + 4; let follow = slide;
    if (!calm) [...box.children].forEach((k, i) => k.animate([{ transform: `translateX(${mid - k.offsetLeft - k.offsetWidth / 2}px) rotate(${[0, 1.2, -1.6][i]}deg)` }, { transform: 'none' }], { duration: 560, delay: 30 + i * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    box.addEventListener('pointerdown', () => { follow = false; }, { once: true }); await wait(420);
    for (const k of box.children) {
      if (follow && k !== box.firstChild) { box.scrollTo({ left: k.offsetLeft - (box.clientWidth - k.offsetWidth) / 2, behavior: calm ? 'instant' : 'smooth' }); await wait(430); }   // 手機一次看一張，自動跟到下一張
      k.classList.add('up'); await wait(380); const r = k.classList[1];
      if (SPARK[r]) burst(k, SPARK[r], r === 'UR' ? 70 : r === 'SSR' ? 34 : 14);
      await wait(follow ? 540 : r === 'UR' ? 420 : 160);
    }
    $('#said').textContent = '抽到 ' + got.map(k => `${rank(k[1])} ${k[2]}`).join('、');
    again.textContent = '再拆一包'; again.classList.add('r'); again.disabled = false; $('#noluck').hidden = false; state = 'open';
  }
  async function fresh() {
    state = 'busy'; again.disabled = true;
    if (!calm) { const m = box.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(34px)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' }); await wait(220); m.cancel(); }
    box.classList.remove('on'); box.replaceChildren(); got = null; free = null; bits = []; dir = 1; p = goal = REST; taps = 0; tick = 0; speed = 0; build();
    pack.classList.remove('open', 'gone'); table.classList.remove('done'); Object.assign(pose, { x: 0, y: calm ? 0 : -210, r: calm ? -4 : -15, vx: 0, vy: 0, vr: 0 }); if (!calm) pack.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 });
    state = 'sealed'; again.textContent = '懶得撕，直接拆'; again.classList.remove('r'); again.disabled = false; wake();
  }
  const auto = () => { if (state !== 'sealed' || run) return; ready(); first(); run = { t: performance.now(), p, d: calm ? 1 : 760 * (1 - p) + 80 }; wake(); };

  /* ---------- 手勢：左右都能撕，撕一半放開可以接著撕 ---------- */
  const at = e => { const r = pack.getBoundingClientRect(); return e.clientX - r.left - r.width / 2 + W / 2; };
  pack.addEventListener('pointerdown', e => {
    if (state !== 'sealed' || run || e.button) return;
    held = true; grabX = at(e); grabP = p; moved = 0; ready(); first(); pack.classList.add('held'); try { pack.setPointerCapture(e.pointerId); } catch (_) {} wob.va += 1.2; wake();
  });
  pack.addEventListener('pointermove', e => {
    if (!held) return; const x = at(e), dx = x - grabX; moved = Math.max(moved, Math.abs(dx)); if (moved < 5) return;
    if (p <= REST + .01 && dx * dir < 0) { dir = -dir; p = goal = grabP = 0; }   // 還沒撕開，往哪邊拖就從哪邊撕
    const go = dir * dx; if (go > 0) goal = Math.max(goal, lim(Math.max((dir > 0 ? x : W - x) / W, grabP + go / W * 1.2), 0, 1)); if (goal > .87) goal = 1;
    wake();
  });
  const drop = () => { if (!held) return; held = false; pack.classList.remove('held'); if (goal > .6) goal = 1; wake(); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => pack.addEventListener(n, drop));
  pack.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = true; ready(); wake(); } });
  pack.addEventListener('pointerleave', () => { hover = false; wake(); });
  pack.addEventListener('click', e => { if (state !== 'sealed' || moved > 6) return; if (!e.detail || ++taps > 2) auto(); else { wob.va += 5; pose.vr += 60; wake(); } });   // 鍵盤 Enter 直接拆；點一下只會晃，連點三下也幫忙拆
  pack.addEventListener('dragstart', e => e.preventDefault());
  again.addEventListener('click', () => { if (state === 'sealed') auto(); else if (state === 'open') fresh(); });
  new IntersectionObserver(([x]) => { seen = x.isIntersecting; }, { threshold: .4 }).observe(pack);
  if (!calm) setInterval(() => { if (seen && !used && !document.hidden) { wob.va += 2.4; wake(); } }, 3400);
  fit(); new ResizeObserver(fit).observe(sec); document.fonts && document.fonts.ready.then(fit);
})();

/* 開台時間 */
$('#bar') && (() => {
  const bar = $('#bar'), pos = h => (h - 10) / 14 * 100, hm = h => `${Math.floor(h)}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`;
  SLOTS.forEach(([a, b, t], i) => {
    const s = el('span'); s.style.left = pos(a) + '%'; s.style.width = pos(b) - pos(a) + '%';
    const x = el('bdi', '', `${hm(a)}–${hm(b)}`); if (i === SLOTS.length - 1) s.style.direction = 'rtl';
    s.append(x, el('small', '', t)); bar.append(s);
  });
  const mark = el('i'); mark.title = '現在'; bar.append(mark);
  const tick = () => {
    const d = new Date(Date.now() + (new Date().getTimezoneOffset() + 480) * 6e4), h = d.getHours() + d.getMinutes() / 60, work = d.getDay() % 6 !== 0;
    mark.hidden = h < 10; mark.style.left = pos(h) + '%';
    const hot = SLOTS.some(([a, b, , w]) => h >= a && h < b && (!w || work));
    if (hot) { const p = $('#live'); p.replaceChildren(el('b', '', '現在就是常開台的時段'), '，'); const a = el('a', '', '去頻道看看有沒有開'); a.href = 'https://www.youtube.com/@ApexDasa/live'; a.target = '_blank'; a.rel = 'noopener'; a.style.textDecoration = 'underline'; p.append(a); }
    else $('#live').textContent = '不定時出現，想即時收到通知就加入 DC';
  };
  tick(); setInterval(tick, 6e4);
})();

/* 朋朋選角面板：捲到時登場一次 */
(() => {
  const box = $('#pals'); if (!box || calm || !('IntersectionObserver' in window)) return;
  box.classList.add('wait');
  const io = new IntersectionObserver(([x]) => {
    if (!x.isIntersecting) return; io.disconnect();
    box.classList.add('go'); requestAnimationFrame(() => box.classList.remove('wait'));
    setTimeout(() => box.classList.remove('go'), 1500);
  }, { threshold: .12 });
  io.observe(box);
})();

/* 工商頁：表現最好的影片 */
if ($('#tops')) $('#tops').replaceChildren();
if ($('#tops')) POOL.slice(0, 6).forEach(([id, n, t]) => {
  const a = el('a'), i = el('img'); a.href = link(id); a.target = '_blank'; a.rel = 'noopener';
  i.src = thumb(id); i.loading = 'lazy'; i.alt = ''; a.append(i, el('span', 'num', views(n)), el('p', '', t)); $('#tops').append(a);
});

/* 複製文字 */
async function clip(text) {
  const was = document.activeElement;
  try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
  const t = el('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
  t.remove(); was && was.focus && was.focus(); return ok;
}

/* 工商頁：合作信 */
const MAIL = 'apex.dasa@gmail.com';
$$('[data-chips]').forEach(box => {
  const items = box.textContent.split(','); box.textContent = '';
  items.forEach(t => { const l = el('label'), i = el('input'); i.type = box.dataset.type; i.name = box.dataset.chips; i.value = t; l.append(i, el('span', '', t)); box.append(l); });
});
const brief = $('#brief');
if (brief) {
function writeLetter() {
  const f = new FormData(brief), who = (f.get('who') || '').trim(), what = f.get('what'), how = f.getAll('how'), date = f.get('date'), more = (f.get('more') || '').trim(), from = f.get('src');
  const ask = how.filter(h => h !== '想聽Dasa建議');
  const parts = [
    'Hi Dasa，\n\n我們是', [who || '（品牌名稱）', !who], '，想推廣', [what === '其他' ? '我們的產品' : what || '（產品類型）', !what],
    '，', ask.length ? '想跟你合作' : how.length ? '' : '想跟你合作', ask.length ? [ask.join('、'), false] : how.length ? '合作方式想聽聽你的建議' : ['（合作方式）', true],
    ask.length && how.length > ask.length ? '，也想聽聽你的建議' : '', '。\n預計上線時間：', [date || '（時間）', !date], more ? '\n\n' + more : '', from ? `\n\n從哪裡找到你：${from}` : '', '\n\n方便的話請提供報價和檔期，謝謝！'
  ];
  const subject = `合作邀約：${who || '（品牌名稱）'} × Dasa`, body = parts.map(p => Array.isArray(p) ? p[0] : p).join('');
  $('#subj').textContent = subject;
  $('#body').replaceChildren(...parts.map(p => Array.isArray(p) ? el(p[1] ? 'mark' : 'b', '', p[0]) : p));
  const s = encodeURIComponent(subject), b = encodeURIComponent(body);
  $('#mailto').href = `mailto:${MAIL}?subject=${s}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
  $('#gmail').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${MAIL}&su=${s}&body=${b}`;
  return `${subject}\n\n${body}`;
}
brief.addEventListener('input', writeLetter); brief.addEventListener('submit', e => e.preventDefault()); writeLetter();
$('#copy').addEventListener('click', async e => { const btn = e.currentTarget, ok = await clip(writeLetter()); btn.textContent = ok ? '已複製' : '請手動選取'; setTimeout(() => btn.textContent = '複製全文', 1800); });
}


/* ==================== 轉盤 ==================== */
const wheel = $('#disc') && (() => {
  // 題目：名稱、選項。想改預設內容改這裡
  const SETS = {
    dare: ['挑戰', '跳碎片,只拿小幫手,禁止開大絕,白給一場,抽一個觀眾打,只能用霰彈槍,只拿手雷,雙狙到底'],
    land: ['跳哪裡', '跟最多人跳,航線第一個點,航線最後一個點,地圖正中間,沒人要去的角落,跟隔壁隊一起跳,離隊友最遠的房子,隊友說了算'],
    hero: ['抽角色', '邦加羅爾,轟哥,艾許,瘋狂瑪吉,彈道,腐蝕,華森,蕾帕特,摧化姬,尋血犬,暗碼士,瓦爾基里,席爾,萬塔捷,雀影,辛烷,探路者,惡靈,亡靈,天際線,變幻,艾瑟兒,直布羅陀,生命線,幻象,羅芭,紐卡索,導管'],
    guns: ['抽武器', 'R-301,平行步槍,哈博克,汗洛,死敵,專注,L-STAR,噴火槍,狂暴,30-30,博切克弓,G7 斥候,三重擊,P2020,RE-45,小幫手,轉換者,CAR,獵獸,R-99,電能衝鋒槍,EVA-8,獒犬,莫三比克,和平使者,電能步槍,克萊博,長弓,哨兵'],
    pack: ['拆哪包', '寶可夢卡,遊戲王卡,航海王卡,先忍住,再加一包,叫觀眾選,借隊友的陽壽拆,拆最貴那包'],
    crew: ['抽觀眾', '']
  };
  const FULL = 80, INKS = ['#e0262d', '#131b2b', '#9d141b', '#24324e'], TAU = Math.PI * 2, MAX = 300;
  const disc = $('#disc'), rim = $('#rim'), c = disc.getContext('2d'), q = rim.getContext('2d'), ptr = $('#ptr'), list = $('#optList'), win = $('#win');
  const fresh = k => SETS[k][1].split(',').filter(Boolean).map(t => ({ t, w: 1 }));
  const S = { set: 'dare', lists: {}, drop: false, snd: true, pace: '5200', life: FULL, log: [] };
  try {
    const old = JSON.parse(localStorage.getItem('dasa-wheel') || 'null'), now = JSON.parse(localStorage.getItem('dasa-wheel2') || 'null');
    if (now && SETS[now.set]) Object.assign(S, now);
    else if (Array.isArray(old) && old.length) S.lists.dare = old.map(t => ({ t: String(t), w: 1 }));
  } catch (_) {}
  // 別人分享的轉盤：網址後面帶 #w=
  try {
    const m = location.hash.match(/^#w=([\w-]+)$/);
    if (m) {
      const got = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0))));
      if (Array.isArray(got)) { S.set = 'crew'; S.lists.crew = got.slice(0, MAX).map(([t, w]) => ({ t: String(t).slice(0, 24), w: Math.min(5, Math.max(1, w | 0)) })); }
    }
  } catch (_) {}
  let rot = 0, busy = false, hot = -1, audio, run = 0;
  const opts = () => S.lists[S.set] || (S.lists[S.set] = fresh(S.set));
  const alive = () => opts().filter(o => !o.gone);
  const save = () => { try { localStorage.setItem('dasa-wheel2', JSON.stringify(S)); } catch (_) {} };
  const TIP = '點 ×1 可以加倍機率，名單一次貼一整串也行';
  const say = t => { const m = $('#msg'); m.textContent = t; m.className = 'on'; clearTimeout(say.t); say.t = setTimeout(() => { m.textContent = TIP; m.className = ''; }, 3200); };
  const ink = (i, n) => INKS[i === n - 1 && n % 4 === 1 && n > 1 ? 1 : i % 4];
  const arcs = () => { const a = alive(), sum = a.reduce((s, o) => s + o.w, 0); let at = 0; return a.map((o, i) => { const s = at; at += o.w / sum * TAU; return { o, i, s, e: at, p: o.w / sum }; }); };
  const under = A => { const p = ((-rot % TAU) + TAU) % TAU; return A.find(x => p >= x.s && p < x.e) || A[0]; };

  function draw() {
    const R = disc.width / 2, A = arcs(), n = A.length;
    c.clearRect(0, 0, R * 2, R * 2); c.save(); c.translate(R, R); c.rotate(-Math.PI / 2);
    if (!n) { c.fillStyle = '#131b2b'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); }
    A.forEach(({ o, i, s, e }) => {
      const on = hot === i;
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, s, e); c.closePath();
      c.fillStyle = on ? '#f7c66b' : ink(i, n); c.fill();
      if (hot >= 0 && !on) { c.fillStyle = 'rgba(11,15,23,.66)'; c.fill(); }
      if (n > 1) { c.lineWidth = n > 60 ? 1 : 4; c.strokeStyle = '#0b0f17'; c.stroke(); }
      const room = R * .575, deep = (e - s) * R * .74; let px = Math.min(56, deep * .82);
      if (px < 9) return;
      c.save(); c.rotate((s + e) / 2); c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillStyle = on ? '#0b0f17' : hot >= 0 ? '#8b95a7' : '#fff';
      do { c.font = `900 ${px}px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif`; px -= 1.5; } while (c.measureText(o.t).width > room && px > 9);
      c.fillText(o.t, c.measureText(o.t).width < R * .26 ? R * .8 : R - 34, 0); c.restore();
    });
    // 中間壓暗一點，字和按鈕比較跳
    const g = c.createRadialGradient(0, 0, R * .3, 0, 0, R * .46); g.addColorStop(0, 'rgba(11,15,23,.55)'); g.addColorStop(1, 'rgba(11,15,23,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * .46, 0, TAU); c.fill(); c.restore();
    disc.style.transform = `rotate(${rot}rad)`; lamps(0); read();
  }
  const LAMP = 28;
  function lamps(step, mode) {
    const R = rim.width / 2; q.clearRect(0, 0, R * 2, R * 2);
    q.beginPath(); q.arc(R, R, R - 2, 0, TAU); q.arc(R, R, R * .868, 0, TAU, true); q.fillStyle = '#0b0f17'; q.fill();
    q.lineWidth = 5; q.strokeStyle = '#fff'; q.beginPath(); q.arc(R, R, R - 5, 0, TAU); q.stroke();
    for (let i = 0; i < LAMP; i++) {
      const a = i / LAMP * TAU - Math.PI / 2, lit = mode === 'win' ? step % 2 === 0 : mode === 'run' ? (i - step % LAMP + LAMP * 2) % 7 < 3 : i % 2 === 0;
      star(q, R + Math.cos(a) * R * .931, R + Math.sin(a) * R * .931, lit ? 24 : 15, a, lit ? '#f7c66b' : '#3a465e');
    }
  }
  function read() {
    const A = arcs(); $('#readTxt').textContent = A.length ? under(A).o.t : opts().length ? '抽完了，按「還原這組」' : '還沒有選項';
    const off = busy || !A.length; $('#spin').disabled = $('#hub').disabled = off;
  }
  function paintLife() {
    $('#lifeN').textContent = S.life;
    const k = S.life > 48 ? '#f7c66b' : S.life > 24 ? '#8cc2ff' : '#ff5a61';
    $$('#cells i').forEach((x, i) => { x.style.setProperty('--v', Math.min(1, Math.max(0, S.life / (FULL / 5) - i))); x.style.setProperty('--k', k); });
    $('#refill').hidden = S.life > 0;
  }
  function render() {
    hot = -1; win.classList.remove('on'); $('#readTag').textContent = '指針現在指著';
    rows(); $('#log').hidden = !S.log.length; $('#logList').replaceChildren(...S.log.slice(0, 30).map(t => el('li', '', t)));
    paintLife(); save(); draw();
  }
  function rows() {
    const all = opts(), A = arcs(), n = A.length;
    list.replaceChildren(...all.map((o, i) => {
      const li = el('li'), bar = el('i'), name = el('span', '', o.t), x = el('button', 'x' + (o.w > 1 ? ' up' : ''), '×' + o.w), del = el('button', 'del'), me = A.find(y => y.o === o);
      if (o.gone) li.className = 'gone';
      bar.style.background = me ? ink(me.i, n) : '#33405a'; if (me && ink(me.i, n) === '#131b2b') bar.style.boxShadow = '0 0 0 1px #56637a';
      const pct = me ? me.p * 100 : 0; x.type = del.type = 'button';
      x.title = '點一下加倍機率'; x.setAttribute('aria-label', `${o.t} 的機率倍數，現在 ${o.w} 倍`);
      x.onclick = () => { if (busy) return; o.w = o.w >= 5 ? 1 : o.w + 1; render(); list.children[i].querySelector('.x').focus(); };
      del.setAttribute('aria-label', '刪除 ' + o.t); del.innerHTML = '<svg class="i"><use href="#trash"/></svg>';
      del.onclick = () => { if (!busy) { all.splice(i, 1); render(); } };
      li.append(bar, name, el('small', '', o.gone ? '抽過了' : +pct.toFixed(1) + '%'), x, del); return li;
    }));
    if (!all.length) list.append(el('li', 'none', S.set === 'crew' ? '把聊天室或留言的名單整串貼到上面，一行一個或用逗號隔開都行，最多 300 個。' : '空的，自己加，或按「還原這組」。'));
    $$('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === S.set));
  }
  function add(text) {
    const got = text.split(/[\n\r,，、;；\t]+/).map(t => t.trim().slice(0, 24)).filter(Boolean), all = opts(), room = MAX - all.length;
    if (!got.length || busy) return;
    all.push(...got.slice(0, room).map(t => ({ t, w: 1 }))); render(); list.scrollTop = list.scrollHeight;
    if (got.length > room) say(`最多 ${MAX} 個，後面的沒加進去`); else if (got.length > 1) say(`加了 ${got.length} 個`);
  }

  /* 聲音 */
  function beep(type, notes, vol, end) {
    if (!audio || !S.snd) return;
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.connect(g); g.connect(audio.destination); o.type = type;
    notes.forEach(([f, at]) => o.frequency.setValueAtTime(f, t + at));
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + end);
    o.start(); o.stop(t + end);
  }
  /* 噴星星 */
  const pop = field($('#pop')); let bits = [], popping = false;
  function boom() {
    if (calm) return; pop.fit();
    const b = disc.getBoundingClientRect(), a = $('#pop').getBoundingClientRect(), x = b.left - a.left + b.width / 2, y = b.top - a.top + b.height / 2, K = ['#f7c66b', '#fff', '#ff5a61', '#8cc2ff'];
    for (let i = 0; i < 90; i++) { const r = Math.random() * TAU, v = 5 + Math.random() * 13; bits.push({ x, y, dx: Math.cos(r) * v, dy: Math.sin(r) * v - 4, r: 4 + Math.random() * 13, a: r, l: 1, k: K[i % 4] }); }
    if (popping) return; popping = true;
    (function tick() {
      pop.c.clearRect(0, 0, pop.w, pop.h); bits = bits.filter(o => (o.l -= .013) > 0);
      bits.forEach(o => { o.x += o.dx; o.y += o.dy; o.dy += .24; o.dx *= .985; o.a += .07; pop.c.globalAlpha = Math.min(1, o.l * 2); star(pop.c, o.x, o.y, o.r, o.a, o.k); });
      if (bits.length) requestAnimationFrame(tick); else { popping = false; pop.c.clearRect(0, 0, pop.w, pop.h); }
    })();
  }
  const dice = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;

  function spin() {
    if (busy) return;
    if (hot >= 0) render();
    const A = arcs(); if (!A.length) { say('抽完了，按「還原這組」再來一輪'); return; }
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (_) {}
    busy = true; read(); $('#result').textContent = ''; $('#readTag').textContent = '命運轉動中';
    // 先公平抽出結果，再算要停在哪
    let pick = dice(), got = A[A.length - 1]; for (const x of A) { if ((pick -= x.p) < 0) { got = x; break; } }
    const tease = S.pace === '9500', f = tease && A.length > 1 ? (dice() < .5 ? .03 + dice() * .06 : .91 + dice() * .06) : .14 + dice() * .72;
    const ms = calm ? 1 : +S.pace, from = ((rot % TAU) + TAU) % TAU, goal = TAU - (got.s + (got.e - got.s) * f);
    const turn = (goal - from + TAU) % TAU + TAU * (ms < 3000 ? 5 : ms < 6000 ? 7 : 10), pow = tease ? 5 : 4, t0 = performance.now(), id = ++run;
    let last = under(A), kick = 0, tock = 0, lamp = -1;
    (function frame(now) {
      if (id !== run) return;
      const k = Math.min(1, Math.max(0, (now - t0) / ms)); rot = from + turn * (1 - Math.pow(1 - k, pow));
      disc.style.transform = `rotate(${rot}rad)`;
      const at = under(A);
      if (at !== last) { last = at; $('#readTxt').textContent = at.o.t; kick = 1; if (now - tock > 34) { tock = now; beep('triangle', [[620 + 260 * k, 0], [300, .04]], .13, .06); } }
      ptr.style.transform = `rotate(${-26 * kick}deg)`; kick *= .8;
      const step = Math.floor(turn * (1 - Math.pow(1 - k, pow)) * 3); if (step !== lamp) lamps(lamp = step, 'run');
      if (k < 1) return requestAnimationFrame(frame);
      ptr.style.transform = ''; rot %= TAU; busy = false; land(got);
    })(t0);
  }
  function land({ o, i }) {
    hot = i; draw(); if (S.drop) { o.gone = true; rows(); }
    S.log.unshift(o.t); S.log.length = Math.min(S.log.length, 100);
    const burn = 1 + Math.floor(dice() * 9), was = S.life; S.life = Math.max(0, S.life - burn);
    $('#readTag').textContent = was ? `燒掉 Dasa ${was - S.life} 年陽壽` : '陽壽已經見底'; $('#readTxt').textContent = o.t;
    $('#winTxt').textContent = o.t; win.style.setProperty('--f', Math.max(24, Math.min(58, (Math.min(innerWidth, $('.wheel').offsetWidth * 1.24) - 96) / Math.max(4, [...o.t].length))) + 'px');
    win.classList.add('on'); $('#result').textContent = '抽中：' + o.t;
    $('#log').hidden = false; $('#logList').prepend(el('li', '', o.t)); paintLife(); save(); boom();
    beep('square', [[523, 0], [659, .09], [784, .18], [1047, .27]], .09, .9); beep('sine', [[262, 0], [523, .27]], .2, 1.1);
    try { navigator.vibrate && navigator.vibrate([40, 40, 90]); } catch (_) {}
    let s = 0; const id = run, blink = setInterval(() => { if (id !== run || hot < 0 || ++s > 9) { clearInterval(blink); if (hot >= 0) lamps(0); return; } lamps(s, 'win'); }, 160);
  }

  /* 按鈕 */
  Object.entries(SETS).forEach(([k, [name]]) => { const b = el('button', '', name); b.type = 'button'; b.dataset.k = k; b.onclick = () => { if (!busy) { S.set = k; rot = 0; render(); } }; $('#tabs').append(b); });
  $('#spin').onclick = $('#hub').onclick = spin;
  $('#optForm').addEventListener('submit', e => { e.preventDefault(); add($('#optInput').value); $('#optInput').value = ''; });
  $('#optInput').addEventListener('paste', e => { const t = (e.clipboardData || window.clipboardData).getData('text'); if (/[\n\r\t,，、;；]/.test(t.trim())) { e.preventDefault(); add(t); } });
  $('#mix').onclick = () => { if (busy) return; const a = opts(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(dice() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } render(); };
  $('#reset').onclick = () => { if (busy) return; const a = opts(); if (S.set === 'crew' || a.some(o => o.gone)) a.forEach(o => delete o.gone); else S.lists[S.set] = fresh(S.set); render(); };
  $('#wipe').onclick = () => { if (!busy) { S.lists[S.set] = []; render(); $('#optInput').focus(); } };
  $('#drop').checked = S.drop; $('#drop').onchange = e => { S.drop = e.target.checked; save(); };
  $('#snd').checked = S.snd; $('#snd').onchange = e => { S.snd = e.target.checked; save(); };
  $('#pace').value = S.pace; $('#pace').onchange = e => { S.pace = e.target.value; save(); };
  $('#logWipe').onclick = () => { S.log = []; $('#log').hidden = true; $('#logList').replaceChildren(); save(); };
  $('#logCopy').onclick = async () => say(await clip(S.log.slice().reverse().map((t, i) => `${i + 1}. ${t}`).join('\n')) ? '結果複製好了' : '瀏覽器不給複製，請手動選取');
  $('#refill').addEventListener('click', () => { S.life = FULL; setTimeout(() => { paintLife(); save(); }, 400); });
  if (window.top === window) {
    $('#share').hidden = false;
    $('#share').onclick = async () => {
      const raw = String.fromCharCode(...new TextEncoder().encode(JSON.stringify(opts().map(o => [o.t, o.w]))));
      say(await clip(location.href.split('#')[0] + '#w=' + btoa(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')) ? '連結複製好了，貼給朋友就能玩同一個轉盤' : '瀏覽器不給複製');
    };
  }
  const live = on => {
    document.body.classList.toggle('live', on);
    if (on) { $('#spin').focus(); try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); } catch (_) {} }
    else { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); $('#liveOn').focus(); }
    pop.fit();
  };
  $('#liveOn').onclick = () => live(true); $('#liveOff').onclick = () => live(false);
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('live')) live(false); });
  document.addEventListener('keydown', e => {
    if (!disc.getClientRects().length) return;
    if (e.key === 'Escape' && document.body.classList.contains('live')) live(false);
    else if (e.code === 'Space' && document.activeElement === document.body) { e.preventDefault(); spin(); }
  });
  render();
  return { draw, spin };
})();
if (!SOLO) show(location.hash.slice(1) || START_PAGE);

/* APEX 教學：搜尋、展開、直接播放 */
if ($('#find')) {
  const sers = $$('.ser'), norm = t => t.toLowerCase().replace(/\s+/g, '');
  $('#find').addEventListener('input', e => {
    const q = norm(e.target.value); let n = 0; document.body.classList.toggle('finding', !!q);
    sers.forEach(s => { let k = 0; s.querySelectorAll('.vids a').forEach(a => { a.hidden = q && !norm(a.title).includes(q); if (!a.hidden) k++; }); s.hidden = !k; n += k; });
    $('#cnt').textContent = q ? (n ? `找到 ${n} 支` : '沒找到，換個字試試') : '';
  });
  $$('.hot button').forEach(b => b.onclick = () => { $('#find').value = b.textContent; $('#find').dispatchEvent(new Event('input')); $('#cnt').scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  const bar = $('.jump .wrap'), tabs = $$('.jump a');
  const spy = () => { let k = -1; sers.forEach((s, i) => { if (!s.hidden && s.getBoundingClientRect().top < 200) k = i; }); tabs.forEach((t, i) => { const on = i === k; if (on && !t.classList.contains('on')) bar.scrollTo({ left: t.offsetLeft - 60, behavior: 'smooth' }); t.classList.toggle('on', on); }); };
  addEventListener('scroll', spy, { passive: true }); spy();
  $$('.more').forEach(b => b.onclick = () => { b.previousElementSibling.classList.add('all'); b.remove(); });
  /* 播放：上一支／下一支、看過的打勾、下次接著看 */
  const box = $('#play'), tube = $('#tube'), all = $$('.vids a'), SEEN = 'dasa-seen';
  let seen = []; try { seen = JSON.parse(localStorage.getItem(SEEN)) || []; } catch (_) {} if (!Array.isArray(seen)) seen = [];
  const mark = a => { if (a.classList.contains('wat')) return; a.classList.add('wat'); a.querySelector('.th').append(el('em', 'wtag', '看過')); };
  all.forEach(a => seen.includes(a.dataset.v) && mark(a));
  const list = a => [...a.closest('.ser').querySelectorAll('.vids a')].filter(x => !x.hidden);
  let now;
  const near = d => { const l = list(now); return l[l.indexOf(now) + d]; };
  const play = a => {
    now = a; const f = el('iframe'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = a.title;
    f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.v}?autoplay=1&playsinline=1&rel=0`; tube.className = a.closest('.w') ? '' : 'v'; tube.replaceChildren(f); $('#orig').href = a.href; $('#ptit').textContent = a.title;
    $('#pprev').disabled = !near(-1); $('#pnext').disabled = !near(1);
    mark(a); seen = seen.filter(v => v !== a.dataset.v).concat(a.dataset.v).slice(-400); try { localStorage.setItem(SEEN, JSON.stringify(seen)); } catch (_) {}
    if (!box.open) box.showModal();
  };
  all.forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || !box.showModal) return; e.preventDefault(); play(a); }));
  $('#pprev').onclick = () => near(-1) && play(near(-1)); $('#pnext').onclick = () => near(1) && play(near(1));
  box.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && near(d)) play(near(d)); });
  $('#shut').onclick = () => box.close(); box.addEventListener('click', e => { if (e.target === box) box.close(); }); box.addEventListener('close', () => tube.replaceChildren());
  const last = all.find(a => a.dataset.v === seen[seen.length - 1]);
  if (last && box.showModal) { const l = list(last), nx = l.slice(l.indexOf(last) + 1).find(a => !a.classList.contains('wat')); if (nx) { const r = $('#reup'); r.append(el('b', '', '接著看'), el('span', '', nx.title)); r.hidden = false; r.onclick = () => play(nx); } }
}

/* 常見問題：左選右看，手機收合 */
document.querySelectorAll('dl.faq').forEach((dl, n) => {
  const rows = [...dl.children], wide = matchMedia('(min-width:761px)');
  const show = r => rows.forEach(x => { x.classList.toggle('on', x === r); x.querySelector('button').setAttribute('aria-expanded', x === r); });
  rows.forEach((r, i) => {
    const dt = r.querySelector('dt'), dd = r.querySelector('dd'), b = document.createElement('button'), k = document.createElement('strong'), p = document.createElement('div');
    b.type = 'button'; b.textContent = dt.textContent; dd.id = 'faq' + n + '-' + i; b.setAttribute('aria-controls', dd.id);
    k.className = 'k'; k.textContent = r.dataset.k || dt.textContent;
    p.append(...dd.childNodes); dd.append(k, p); dt.replaceChildren(b);
    b.onclick = () => show(!wide.matches && r.classList.contains('on') ? null : r);
  });
  dl.classList.add('md'); show(rows[0]);
  wide.addEventListener('change', () => { if (wide.matches && !dl.querySelector('.on')) show(rows[0]); });
});

/* 老六點那格：狙擊鏡跟著滑鼠，沒滑鼠就自己慢慢掃 */
{
  const c = document.querySelector('.p-rat a');
  if (c) {
    const at = (x, y) => { c.style.setProperty('--sx', x + '%'); c.style.setProperty('--sy', y + '%'); };
    let own = true, seen = false;
    c.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; own = false; const r = c.getBoundingClientRect(); at((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); });
    c.addEventListener('pointerleave', () => { own = true; });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(c);
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) (function f(t) { if (own && seen) at(66 + 13 * Math.sin(t / 1700), 27 + 5 * Math.sin(t / 1100)); requestAnimationFrame(f); })(0);
  }
}

/* Dasa是誰：滑到哪個遊戲就展開哪個 */
document.querySelectorAll('.games li').forEach((li, i, all) => ['pointerenter', 'focusin'].forEach(ev => li.addEventListener(ev, () => all.forEach(x => x.classList.toggle('on', x === li)))));

/* 案例卡：觸控裝置沒有滑鼠，捲到就滑出來 */
if (matchMedia('(hover:none)').matches) {
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('in', e.isIntersecting)), { rootMargin: '-22% 0px -22% 0px', threshold: .6 });
  document.querySelectorAll('.cases a').forEach(a => io.observe(a));
}

/* 排行榜：滑到哪一名，左邊大畫面就切過去；數字跑上去 */
{
  const box = document.querySelector('.rank');
  if (box) {
    const st = box.querySelector('.rkst'), pics = [...st.querySelectorAll('img')], rows = [...box.querySelectorAll('li')], em = st.querySelector('em'), calm2 = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let cur = 0, raf;
    const run = to => { cancelAnimationFrame(raf); if (calm2) { em.textContent = to; return; } const t0 = performance.now(), from = Math.round(to * .55); (function f(t) { const p = Math.min(1, Math.max(0, (t - t0) / 600)); em.textContent = Math.round(from + (to - from) * (1 - (1 - p) ** 3)); if (p < 1) raf = requestAnimationFrame(f); })(t0); };
    const show = k => {
      if (k === cur) return;
      pics.forEach((p, i) => { p.classList.toggle('was', i === cur); p.classList.toggle('on', i === k); }); rows.forEach((r, i) => r.classList.toggle('on', i === k)); cur = k;
      const a = rows[k].querySelector('a'); st.href = a.href; st.querySelector('.no').textContent = k + 1; st.querySelector('strong').textContent = a.querySelector('.tt').textContent; run(parseFloat(a.querySelector('.vw').textContent));
      st.classList.remove('go'); void st.offsetWidth; st.classList.add('go');
    };
    rows.forEach((r, k) => ['pointerenter', 'focusin'].forEach(ev => r.addEventListener(ev, e => { if (e.pointerType !== 'touch') show(k); })));
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); run(parseFloat(rows[cur].querySelector('.vw').textContent)); } }, { threshold: .4 }); io.observe(st);
  }
}

/* 金老六獎：開獎 */
document.querySelectorAll('.nom').forEach(n => {
  const w = n.querySelector('.gwin'), r = n.querySelector('.rev'); let t;
  r.addEventListener('click', () => {
    const i = document.createElement('i'), b = document.createElement('b'), s = document.createElement('span'), x = document.createElement('button');
    i.textContent = '得獎的是'; b.textContent = w.dataset.w; w.dataset.s.split('|').forEach((x, k) => { if (k) s.append(document.createElement('wbr')); s.append(x); }); x.textContent = '回到入圍作品'; x.type = 'button';
    x.onclick = () => { clearTimeout(t); n.classList.remove('dark'); w.classList.remove('on'); r.focus({ preventScroll: true }); setTimeout(() => w.replaceChildren(), 800); };
    w.replaceChildren(i, b, s, x); n.classList.add('dark'); t = setTimeout(() => w.classList.add('on'), 1900);
  });
});
/* 金老六獎：金粉 */
{
  const c = document.querySelector('#dust');
  if (c && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const x = c.getContext('2d'); let W, H, on = true, last = 0; const d = Math.min(2, devicePixelRatio || 1);
    const size = () => { W = c.width = c.clientWidth * d; H = c.height = c.clientHeight * d; }; size(); addEventListener('resize', size);
    const P = Array.from({ length: innerWidth < 760 ? 60 : 130 }, () => ({ x: Math.random(), y: Math.random(), z: .25 + Math.random() ** 2 * 1.9, s: Math.random() * 6.3, v: .3 + Math.random() }));
    new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(c);
    (function f(t) {
      requestAnimationFrame(f); if (!on || t - last < 30) return; last = t; x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
      for (const p of P) { p.y -= .00042 * p.v * p.z; p.x += Math.sin(t / 2600 + p.s) * .00022; if (p.y < -.03) { p.y = 1.03; p.x = Math.random(); }
        const a = (.25 + .75 * Math.max(0, Math.sin(t / 900 * p.v + p.s))) * (p.z > 1.4 ? .16 : .75), r = p.z * (p.z > 1.4 ? 3.4 : 1) * d; const g = x.createRadialGradient(p.x * W, p.y * H, 0, p.x * W, p.y * H, r * 2); g.addColorStop(0, `rgba(255,222,150,${a})`); g.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = g; x.fillRect(p.x * W - r * 2, p.y * H - r * 2, r * 4, r * 4); }
    })(0);
  }
}

/* 觀看數：首屏數字跑動；官網人次同一次瀏覽只算一次；舊計數器 2026/8 停用、數字讀不回，8000 是本人給的約略起點 */
{
  const VISITS_BASE = 8000, API = 'https://abacus.jasoncameron.dev', KEY = 'apexdasa.com/visits';
  const up = (e, to) => {
    const f = n => n.toLocaleString('en-US');
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { e.textContent = f(to); return; }
    const from = Math.round(to * .7); let t0;
    requestAnimationFrame(function s(t) { t0 ??= t; const p = Math.min(1, (t - t0) / 1600); e.textContent = f(Math.round(from + (to - from) * (1 - (1 - p) ** 4))); if (p < 1) requestAnimationFrame(s); });
  };
  const box = document.querySelector('#visits');
  document.querySelectorAll('[data-up]').forEach(e => up(e, +e.dataset.up));
  if (location.hostname.endsWith('apexdasa.com') && !navigator.webdriver) {
    let seen = false; try { seen = !!sessionStorage.getItem('dasa-visit'); } catch (_) {}
    if (!seen || box) fetch(`${API}/${seen ? 'get' : 'hit'}/${KEY}`).then(r => r.ok ? r.json() : null).then(d => {
      if (!d) return; try { sessionStorage.setItem('dasa-visit', '1'); } catch (_) {}
      if (box) { box.hidden = false; up(box.querySelector('em'), VISITS_BASE + d.value); }
    }).catch(() => {});
  }
}

/* 手機往下滑收起選單、往上滑叫回來；滑遠了給一顆回頂端 */
{
  const root = document.documentElement, up = el('button', 'upbtn'); let y = scrollY;
  up.type = 'button'; up.setAttribute('aria-label', '回到最上面'); up.hidden = true; up.onclick = () => { scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' }); };
  document.body.append(up);
  addEventListener('scroll', () => {
    const n = Math.max(0, scrollY), d = n - y; if (Math.abs(d) < 8) return; y = n;
    root.classList.toggle('navup', d > 0 && n > 160); up.hidden = n < innerHeight * 1.6;
  }, { passive: true });
  nav.addEventListener('focusin', () => root.classList.remove('navup'));
}

/* 工商頁：段落快捷列 */
if ($('.jump.bj')) {
  const bar = $('.jump.bj .wrap'), tabs = $$('.jump.bj a'), secs = tabs.map(t => $(t.getAttribute('href')));
  const spy = () => { let k = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < 200) k = i; }); tabs.forEach((t, i) => { const on = i === k; if (on && !t.classList.contains('on')) bar.scrollTo({ left: t.offsetLeft - 60, behavior: 'smooth' }); t.classList.toggle('on', on); }); };
  addEventListener('scroll', spy, { passive: true }); spy();
}

/* 合作信：填到一半重新整理或切頁，回來還在（只存在這個分頁，關掉就沒了） */
if (brief) {
  const K = 'dasa-brief'; let old; try { old = JSON.parse(sessionStorage.getItem(K)); } catch (_) {}
  if (Array.isArray(old)) { [...brief.elements].forEach(i => { if (!i.name) return; const v = old.filter(p => p[0] === i.name).map(p => p[1]); if (i.type === 'radio' || i.type === 'checkbox') i.checked = v.includes(i.value); else i.value = v[0] || ''; }); writeLetter(); }
  brief.addEventListener('input', () => { try { sessionStorage.setItem(K, JSON.stringify([...new FormData(brief)])); } catch (_) {} });
}

/* 頁尾信箱：一鍵複製，沒裝信箱程式也能用 */
$$('footer a[href^="mailto:"]').forEach(a => {
  const en = document.documentElement.lang === 'en', t = en ? 'Copy' : '複製', b = el('button', 'mcopy', t); b.type = 'button'; b.setAttribute('aria-label', en ? 'Copy email address' : '複製信箱');
  b.onclick = async () => { b.textContent = await clip(MAIL) ? (en ? 'Copied' : '已複製') : MAIL; setTimeout(() => b.textContent = t, 1800); }; a.after(b);
});

/* 手機首頁：遊戲和訂閱四格改左右滑，下面的小格子顯示滑到第幾張 */
$$('.games, .perks').forEach(list => {
  const items = [...list.children], bar = el('div', 'swdots'); bar.setAttribute('aria-hidden', 'true');
  bar.append(...items.map(() => el('i'))); list.after(bar);
  const paint = () => { const max = list.scrollWidth - list.clientWidth, k = max > 4 ? Math.round(list.scrollLeft / max * (items.length - 1)) : 0; [...bar.children].forEach((d, i) => d.classList.toggle('on', i === k)); };
  list.addEventListener('scroll', paint, { passive: true }); paint();
});
