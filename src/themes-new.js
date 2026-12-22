/* Bốn chủ đề: Vòng quay, Đào vàng, Đua bi, Quà Noel.
 * Cùng quy ước với themes.js: run(ctx) trả về Promise khi màn chơi xong.
 */
(function () {
  const { sprite, COLORS } = window.Sprites;
  const { setup, grid, labelVars, addItem, addActor, pos, burst, popText, emote, pick, markWinner, wait, rand, clamp, shuffle, esc } = window.ThemeKit;
  const gsap = window.gsap;
  const THEMES = window.THEMES;
  const mod = (a, n) => ((a % n) + n) % n;
  const div = (parent, cls, html) => {
    const d = document.createElement('div');
    d.className = cls;
    if (html != null) d.innerHTML = html;
    parent.append(d);
    return d;
  };
  /** Tên ngắn cho chỗ chật: hai chữ cuối. */
  /** Màn hình hẹp (điện thoại): bớt số em trên sân và dùng tên ngắn cho dễ đọc. Luôn giữ em được gọi. */
  function fitPool(ctx, max) {
    if (ctx.stage.clientWidth >= 600) return ctx;
    const others = ctx.pool.filter((s) => s !== ctx.winner).slice(0, max - 1);
    return { ...ctx, pool: shuffle([ctx.winner, ...others]), small: true };
  }
  const shortName = (name) => name.split(' ').slice(-2).join(' ');

  // ---------- 9. Vòng quay may mắn: chậm dần, suýt trúng rồi mới dừng ----------
  THEMES.wheel = {
    name: 'Vòng quay', icon: '🎡', cap: 24,
    lead: 'Vòng quay dừng ở',
    async run(ctx) {
      const { field, W, H, T, ms, alive } = setup(ctx, 'wheel', 10000);
      const n = ctx.pool.length, winIdx = ctx.pool.indexOf(ctx.winner);
      const wide = W > H * 1.3;
      const D = wide ? Math.min(H * 0.92, W * 0.6) : Math.min(W * 0.84, H * 0.72);
      const cx = wide ? W * 0.03 + D / 2 : W * 0.47, cy = wide ? H / 2 : D / 2 + H * 0.03;
      const seg = 360 / n, R = 100;
      const pt = (deg, r) => `${(r * Math.cos(deg * Math.PI / 180)).toFixed(2)},${(r * Math.sin(deg * Math.PI / 180)).toFixed(2)}`;
      const color = (i) => COLORS[i === n - 1 && n % 10 === 1 && n > 1 ? 5 : i % 10];
      const slices = ctx.pool.map((s, i) => {
        const a = i * seg;
        const shape = n === 1 ? `<circle r="${R}" fill="${color(0)}"/>`
          : `<path d="M0,0 L${pt(a - seg / 2, R)} A${R},${R} 0 ${seg > 180 ? 1 : 0} 1 ${pt(a + seg / 2, R)} Z" fill="${color(i)}"/>`;
        let text = s.name;
        const room = 68, maxByArc = Math.min(13, 2 * 66 * Math.sin(Math.min(seg, 90) * Math.PI / 360) * 0.72);
        if (room / (text.length * 0.56) < 5 && text.split(' ').length > 2) text = shortName(text);
        const fs = Math.min(maxByArc, room / (text.length * 0.56));
        return `<g class="slice">${shape}<text transform="rotate(${a})" x="94" text-anchor="end" dominant-baseline="central" font-size="${fs.toFixed(2)}">${esc(text)}</text></g>`;
      }).join('');
      const bulbs = Array.from({ length: 24 }, (_, i) => { const [x, y] = pt(i * 15, 106).split(','); return `<circle class="bulb b${i % 2}" cx="${x}" cy="${y}" r="2.6"/>`; }).join('');
      const wheel = div(field, 'wheel', `<svg viewBox="-112 -112 224 224"><circle r="111" fill="#3a2418"/><circle r="109.5" fill="#d9342f"/>${bulbs}<g class="disc">${slices}</g><circle r="15" fill="#3a2418"/><circle r="13" fill="#ffd23f"/><path d="M0-8l2.4 5 5.4.6-4 3.8 1 5.4L0 4.2l-4.8 2.6 1-5.4-4-3.8 5.4-.6z" fill="#fff"/></svg>`);
      Object.assign(wheel.style, { width: D + 'px', height: D + 'px', left: cx + 'px', top: cy + 'px' });
      const disc = wheel.querySelector('.disc');
      const ptr = div(field, 'wheel-ptr', '<svg viewBox="0 0 60 40"><path d="M3 20 44 3q13 3 13 17T44 37z" fill="#ffd23f" stroke="#3a2418" stroke-width="4" stroke-linejoin="round"/><circle cx="43" cy="20" r="6" fill="#e0453a" stroke="#3a2418" stroke-width="3"/></svg>');
      const pw = D * 0.13;
      Object.assign(ptr.style, { width: pw + 'px', height: pw * 0.67 + 'px', left: cx + D * 0.43 + 'px', top: cy - pw * 0.33 + 'px' });
      const board = div(field, wide ? 'wheel-board' : 'wheel-board low', '<small>Kim đang chỉ</small><b></b>');
      const bx = cx + D / 2 + pw * 0.75;
      Object.assign(board.style, wide ? { left: bx + 'px', width: W - bx - 14 + 'px', top: cy + 'px' } : { left: '4%', width: '92%', top: (cy + D / 2 + H) / 2 + 'px' });
      const nameEl = board.querySelector('b');
      nameEl.style.fontSize = clamp((wide ? W - bx : W * 0.55) * 0.15, 20, 54) + 'px';

      const st = { a: rand(0, 360) };
      let last = -1;
      const idx = () => mod(Math.round(-st.a / seg), n);
      const draw = () => {
        disc.setAttribute('transform', `rotate(${st.a})`);
        const i = idx();
        if (i === last) return;
        nameEl.textContent = ctx.pool[i].name;
        board.style.setProperty('--c', color(i));
        if (last >= 0) {
          ctx.sfx.tick(900);
          gsap.fromTo(ptr, { rotation: -16 }, { rotation: 0, duration: 0.18, ease: 'power2.out', overwrite: true });
        }
        last = i;
      };
      draw();
      let on = 0;
      const blink = () => { wheel.dataset.on = on ^= 1; };
      blink();
      if (ctx.preview) return;
      const timer = setInterval(() => (alive() ? blink() : clearInterval(timer)), 220);
      try {
        // Lấy đà rồi quay. Kết ngẫu nhiên: dừng hẳn / suýt dừng ở ô trước / lố rồi trôi ngược lại
        await gsap.to(st, { a: '-=35', duration: T(0.6), ease: 'power2.inOut', onUpdate: draw });
        ctx.sfx.whoosh();
        const end = n > 1 ? Math.floor(Math.random() * 3) : 0;
        const off = end === 0 ? rand(-0.32, 0.32) : end === 1 ? -0.6 : 0.6;
        const turns = clamp(Math.round(ctx.duration / 1400), 4, 11);
        const goal = st.a + turns * 360 + mod(-winIdx * seg - (st.a + turns * 360), 360) + off * seg;
        await gsap.to(st, { a: goal, duration: T(end ? 6.8 : 8.2), ease: 'power3.out', onUpdate: draw });
        if (!alive()) return;
        if (end) {
          emote(field, cx + D * 0.5, cy - pw * 0.4, '😬', D * 0.1);
          popText(field, cx, cy - D * 0.2, end === 1 ? 'Dừng chưa?' : 'Ơ ơ ơ…', 'puff-text', 0.7);
          await wait(ms(0.7));
          await gsap.to(st, { a: goal + (end === 1 ? 0.35 : -0.35) * seg, duration: T(0.9), ease: 'power1.inOut', onUpdate: draw });
        }
        if (!alive()) return;
        ctx.sfx.bang();
        wheel.classList.add('done');
        wheel.querySelectorAll('.slice')[winIdx].classList.add('hit');
        board.classList.add('good');
        gsap.fromTo(board, { scale: 0.8 }, { scale: 1, duration: 0.6, ease: 'back.out(4)' });
        burst(field, cx + D * 0.45, cy, 'shard', 26, COLORS, D * 0.35, true);
        emote(field, cx, cy - D * 0.1, '🥳', D * 0.14);
        await wait(1100);
      } finally { clearInterval(timer); }
    },
  };

  // ---------- 10. Đào vàng: móc lắc, bắn trúng đá / thuốc nổ / tuột, rồi kéo được vàng ----------
  THEMES.gold = {
    name: 'Đào vàng', icon: '⛏️', cap: 12,
    lead: 'Thợ mỏ đào trúng cục vàng của',
    async run(ctx) {
      ctx = fitPool(ctx, 7);
      const n = ctx.pool.length;
      const fails = shuffle(n > 1 ? ['rock', 'tnt', 'slip'] : ['rock', 'tnt']).slice(0, Math.random() < 0.35 ? 1 : 2);
      const { field, W, H, T, ms, alive } = setup(ctx, 'gold', 5200 + fails.length * 2900);
      const surf = H * 0.215;                                   // mặt đất trong hình nền
      const P = { x: W / 2, y: surf + 2 };
      // Miếng đất phủ dưới chân để khớp mặt đất dù khung hình bị cắt
      const mh = clamp(H * 0.23, 70, 190);
      const miner = addActor(field, 'miner', mh * 1.07, mh, P.x - mh * 0.36, surf - mh * 0.46, 'miner');
      const winch = div(field, 'winch');
      const ws = mh * 0.34;
      Object.assign(winch.style, { left: P.x + 'px', top: surf - ws * 0.4 + 'px', width: ws + 'px', height: ws + 'px' });

      const extras = ['rock', 'tnt', 'rock', 'tnt', 'rock'].slice(0, n > 7 ? 4 : 5);
      const total = n + extras.length;
      const g = grid(total, W * 0.02, H * 0.33, W * 0.96, H * 0.66, 1.3);
      labelVars(field, g.size, g.cellW * 0.98);
      const r = Math.min(g.size * 0.27, H * 0.09);
      field.style.setProperty('--label-size', clamp(g.size * 0.115, 13, 24) + 'px');
      const slots = g.cells.map((c) => ({ x: c.x + rand(-0.1, 0.1) * g.cellW, y: c.y + rand(-0.2, -0.12) * g.cellH }));
      // Ô "thông": đường móc bay tới không vướng ô khác
      const clear = (s) => slots.every((o) => {
        if (o === s) return true;
        const L = Math.hypot(s.x - P.x, s.y - P.y), ux = (s.x - P.x) / L, uy = (s.y - P.y) / L;
        const t = (o.x - P.x) * ux + (o.y - P.y) * uy;
        return t < 0 || t > L || Math.abs((o.x - P.x) * uy - (o.y - P.y) * ux) > r * 1.15;
      });
      const open = shuffle(slots.filter(clear));
      const take = () => {
        const s = open.length ? open.pop() : slots[slots.length - 1];
        slots.splice(slots.indexOf(s), 1);
        return s;
      };
      const make = (kind, s, i) => {
        const at = take2[i];
        const k = kind === 'nugget' ? 1 : kind === 'tnt' ? 0.8 : 0.95;
        const el = addItem(field, at.x, at.y, r * 2.3 * k, r * 1.9 * k, sprite(kind), s ? (ctx.small ? shortName(s.name) : s.name) : null, 'ore ' + kind);
        return { el, kind, s, x: at.x, y: at.y, spr: el.querySelector('.spr') };
      };
      // Thứ tự nhận chỗ: em được gọi, đá, thuốc nổ, mồi nhử, rồi phần còn lại
      const others = shuffle(ctx.pool.filter((s) => s !== ctx.winner));
      const list = [['nugget', ctx.winner], ['rock'], ['tnt'], ...(others.length ? [['nugget', others[0]]] : []),
        ...others.slice(1).map((s) => ['nugget', s]), ...extras.slice(2).map((k) => [k])];
      const take2 = list.map(take);
      const ores = list.map(([k, s], i) => make(k, s, i));
      const win = ores[0], rock = ores[1], tnt = ores[2], decoy = ores[3];
      ores.forEach((o) => { if (o.kind === 'nugget') gsap.fromTo(o.spr, { filter: 'brightness(0.95)' }, { filter: 'brightness(1.15)', duration: rand(0.6, 1.4), repeat: -1, yoyo: true, delay: rand(0, 1) }); });

      // Dây và móc
      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('class', 'rope');
      svg.setAttribute('width', W); svg.setAttribute('height', H);
      const rope = document.createElementNS(svgNS, 'line');
      svg.append(rope);
      field.append(svg);
      const hs = clamp(r * 1.15, 34, 80);
      const hook = addActor(field, 'hook', hs, hs, P.x, P.y, 'hook');
      const hSpr = hook.querySelector('.spr');
      const rest = hs * 0.35;
      const K = { a: -0.9, len: rest, load: null };
      const draw = () => {
        const sx = Math.sin(K.a), cy = Math.cos(K.a);
        const x = P.x + sx * K.len, y = P.y + cy * K.len;
        rope.setAttribute('x1', P.x); rope.setAttribute('y1', P.y - 4); rope.setAttribute('x2', x); rope.setAttribute('y2', y);
        hook.style.left = x + sx * hs / 2 + 'px';
        hook.style.top = y + cy * hs / 2 + 'px';
        hSpr.style.transform = `rotate(${-K.a}rad)`;
        if (K.load) {
          const d = hs * 0.75 + r * 0.5;
          K.load.el.style.left = x + sx * d + 'px';
          K.load.el.style.top = y + cy * d + 'px';
        }
      };
      draw();
      if (ctx.preview) return;

      const mBob = miner.querySelector('.bob');
      const face = (e) => emote(field, pos(miner).x - mh * 0.62, pos(miner).y + mh * 0.1, e, mh * 0.42);
      const swing = async (o, sec) => {
        const goal = Math.atan2(o.x - P.x, o.y - P.y), side = K.a > 0 ? -1 : 1;
        await gsap.to(K, { a: side * 1.15, duration: T(sec * 0.4), ease: 'sine.inOut', onUpdate: draw });
        await gsap.to(K, { a: -side * 1.05, duration: T(sec * 0.38), ease: 'sine.inOut', onUpdate: draw });
        await gsap.to(K, { a: goal, duration: T(sec * 0.22), ease: 'sine.out', onUpdate: draw });
      };
      const shoot = async (o) => {
        const L = Math.hypot(o.x - P.x, o.y - P.y) - hs * 0.75 - r * 0.45;
        ctx.sfx.whoosh();
        gsap.fromTo(mBob, { y: 6 }, { y: 0, duration: 0.3, ease: 'back.out(3)' });
        await gsap.to(K, { len: Math.max(rest, L), duration: T(0.55), ease: 'power1.in', onUpdate: draw });
        ctx.sfx.pop();
        burst(field, o.x, o.y, 'dirt', 8, ['#6c4028', '#a8713f', '#d6a066'], r * 1.6);
      };
      // Kéo lên; nặng thì thợ mỏ gồng mình
      const reel = (sec, toLen, heavy) => {
        winch.classList.add('on');
        const shake = heavy && gsap.to(mBob, { rotation: -7, x: -3, duration: 0.11, repeat: -1, yoyo: true });
        let beat = 0;
        return gsap.to(K, { len: toLen, duration: T(sec), ease: heavy ? 'sine.inOut' : 'power1.in', onUpdate() {
          draw();
          if (performance.now() - beat > 130) { beat = performance.now(); ctx.sfx.tick(heavy ? 180 : 420); }
        } }).then(() => { winch.classList.remove('on'); if (shake) { shake.kill(); gsap.to(mBob, { rotation: 0, x: 0, duration: 0.2 }); } });
      };

      for (const f of fails) {
        if (!alive()) return;
        const o = f === 'rock' ? rock : f === 'tnt' ? tnt : decoy;
        await swing(o, 1.25);
        if (!alive()) return;
        await shoot(o);
        if (f === 'tnt') {
          ctx.sfx.bang();
          o.el.remove();
          popText(field, o.x, o.y, 'BÙM!', 'boom-text', 0.8);
          burst(field, o.x, o.y, 'shard', 26, ['#ff5a5a', '#ffd23f', '#ff9f1c', '#fff'], r * 4);
          burst(field, o.x, o.y, 'smoke', 8, null, r * 2, true);
          gsap.fromTo(field, { x: -14 }, { x: 0, duration: 0.6, ease: 'elastic.out(1,0.3)' });
          ores.forEach((q) => { if (q !== o && Math.hypot(q.x - o.x, q.y - o.y) < g.size * 2) emote(field, q.x, q.y - r, pick(['😱', '😵', '🤯']), r * 0.9); });
          face('🙀');
          await reel(0.8, rest, false);
        } else {
          K.load = o;
          o.el.style.zIndex = 45;
          if (f === 'rock') {
            face('😤');
            await reel(1.1, rest + r * 0.2, true);
            popText(field, P.x + W * 0.12, surf + r, 'Đá à?!', 'puff-text');
            face('😩');
            K.load = null;
            gsap.to(o.el, { left: P.x + W * 0.22 * pick([-1, 1]), top: -r * 3, rotation: 300, duration: T(0.6), ease: 'power1.in', onComplete: () => o.el.remove() });
          } else {
            face('🤩');
            emote(field, o.x, o.y - r, '😱', r);
            await reel(0.75, K.len * 0.45, true);
            K.load = null;
            popText(field, pos(o.el).x, pos(o.el).y - r, 'TUỘT!', 'boom-text');
            face('😭');
            gsap.to(o.el, { left: o.x, top: o.y, duration: T(0.5), ease: 'bounce.out' });
            emote(field, pos(o.el).x + r * 1.6, pos(o.el).y + r, '😮‍💨', r);
            await reel(0.35, rest, false);
          }
        }
      }
      if (!alive()) return;
      await swing(win, 1.6);
      if (!alive()) return;
      await shoot(win);
      K.load = win;
      win.el.style.zIndex = 3000;
      emote(field, win.x, win.y - r, '😱', r);
      face('😤');
      await reel(2, rest + r * 0.6, true);
      if (!alive()) return;
      K.load = null;
      ctx.sfx.bang();
      ores.forEach((o) => { if (o !== win) o.el.classList.add('out'); });
      face('🤑');
      gsap.killTweensOf(win.spr);
      gsap.set(win.spr, { filter: 'none' });
      burst(field, P.x, surf + r, 'shard', 24, ['#ffd23f', '#fff3b0', '#ffb02e'], W * 0.2, true);
      gsap.to(win.el, { left: W / 2, top: H * 0.55, duration: 0.6, ease: 'back.out(1.5)' });
      markWinner(win.el, 1.8);
      await wait(1200);
    },
  };

  // ---------- 11. Đua bi: bi lăn qua máng dốc bằng vật lý thật ----------
  // Chạy thử vật lý trước, xem viên nào về đích đầu tiên rồi mới gắn tên em được gọi cho viên đó.
  const FACES = ['🐯', '🐸', '🐼', '🦊', '🐵', '🐷', '🐰', '🐨', '🦁', '🐮'];

  function buildTrack(x0, x1, H, r) {
    const rows = 4, top = r * 5.4, rh = (H - top - r * 1.4) / (rows - 0.62), drop = rh * 0.36, gap = r * 3.6;
    const ramps = [], spinners = [];
    for (let j = 0; j < rows; j++) {
      const y = top + j * rh, ltr = j % 2 === 0, end = j === rows - 1;
      const a = ltr ? x0 : x1, b = ltr ? x1 - (end ? 0 : gap) : x0 + (end ? 0 : gap);
      ramps.push({ x1: a, y1: y, x2: b, y2: y + drop });
      if (j === 1 || j === 2) {
        const sx = (x0 + x1) / 2 + (j === 1 ? 0.12 : -0.12) * (x1 - x0);
        const sy = y + drop * Math.abs(sx - a) / Math.abs(b - a);
        spinners.push({ x: sx, y: sy - r * 3.1, len: r * 2, w: (ltr ? -1 : 1) * (j === 1 ? 3.2 : 4.2) });
      }
    }
    const last = ramps[rows - 1], dir = last.x2 > last.x1 ? 1 : -1;
    return { x0, x1, H, r, ramps, spinners, dir, finish: last.x2 - dir * r * 3.2, lastY: Math.min(last.y1, last.y2) - r * 3 };
  }

  function hitSegment(b, r, s, bounce) {
    const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
    const t = clamp(((b.x - s.x1) * dx + (b.y - s.y1) * dy) / (dx * dx + dy * dy), 0, 1);
    const nx = b.x - (s.x1 + dx * t), ny = b.y - (s.y1 + dy * t), d = Math.hypot(nx, ny) || 0.01;
    if (d >= r) return;
    const ux = nx / d, uy = ny / d, rx = s.vx ? s.vx * t : 0, ry = s.vy ? s.vy * t : 0;
    b.x += ux * (r - d); b.y += uy * (r - d);
    const v = (b.vx - rx) * ux + (b.vy - ry) * uy;
    if (v < 0) { b.vx -= (1 + bounce) * v * ux; b.vy -= (1 + bounce) * v * uy; }
  }

  function simulate(track, n) {
    const { r, x0, x1, ramps, spinners } = track;
    const G = (x1 - x0) * 0.95, SUB = 4, dt = 1 / 60 / SUB;
    const r0 = ramps[0], tilt = (r0.y2 - r0.y1) / (r0.x2 - r0.x1);
    const order = shuffle(Array.from({ length: n }, (_, i) => i));
    // Máng rộng ba làn: chỉ các viên cùng làn mới chạm nhau, nhờ vậy viên sau vượt được viên trước
    const balls = order.map((slot, i) => ({
      x: x0 + r * 1.3 + slot * r * 2.1, y: r0.y1 - r * 1.05 + tilt * (r * 1.3 + slot * r * 2.1), vx: rand(0, 60), vy: 0, a: 0, drag: rand(0.02, 0.4) + 0.12 * slot / n, lane: i % 3,
    }));
    const frames = [];
    for (let f = 0; f < 60 * 40; f++) {
      for (let k = 0; k < SUB; k++) {
        const time = (f + k / SUB) / 60;
        for (const b of balls) {
          b.vy += G * dt;
          b.vx *= 1 - b.drag * dt; b.vy *= 1 - b.drag * dt;
          b.x += b.vx * dt; b.y += b.vy * dt;
          b.a += (b.vx * dt) / r;
        }
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const p = balls[i], q = balls[j];
          if (p.lane !== q.lane) continue;
          const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 0.01;
          if (d >= r * 2) continue;
          const nx = dx / d, ny = dy / d, o = (r * 2 - d) / 2;
          p.x -= nx * o; p.y -= ny * o; q.x += nx * o; q.y += ny * o;
          const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
          if (v < 0) { const m = -v * 0.75; p.vx -= m * nx; p.vy -= m * ny; q.vx += m * nx; q.vy += m * ny; }
        }
        for (const b of balls) {
          for (const s of spinners) {
            const a = s.w * time;
            for (const h of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
              const ex = Math.cos(a + h) * s.len, ey = Math.sin(a + h) * s.len;
              hitSegment(b, r, { x1: s.x, y1: s.y, x2: s.x + ex, y2: s.y + ey, vx: -ey * s.w, vy: ex * s.w }, 0.2);
            }
          }
          for (const s of ramps) hitSegment(b, r, s, 0.25);
          if (b.x < x0 + r) { b.x = x0 + r; b.vx = Math.abs(b.vx) * 0.45; }
          if (b.x > x1 - r) { b.x = x1 - r; b.vx = -Math.abs(b.vx) * 0.45; }
        }
      }
      frames.push(balls.map((b) => [b.x, b.y, b.a]));
      const done = balls.findIndex((b) => b.y > track.lastY && (b.x - track.finish) * track.dir >= 0);
      if (done >= 0) return { frames, first: done, order };
    }
    return null;
  }

  /** Tiến độ: máng thứ mấy + đã đi được bao xa trên máng đó. */
  function progress(track, x, y) {
    let j = track.ramps.findIndex((s) => y < Math.max(s.y1, s.y2) + track.r * 0.4);
    if (j < 0) j = track.ramps.length - 1;
    const s = track.ramps[j];
    return j + clamp((x - s.x1) / (s.x2 - s.x1), 0, 1) * 0.999;
  }

  /** Số lần đổi ngôi đầu, tính nặng hơn khi càng gần đích. */
  function leadChanges(track, sim) {
    let prev = -1, score = 0;
    for (let f = 0; f < sim.frames.length; f += 12) {
      const p = sim.frames[f].map(([x, y]) => progress(track, x, y));
      const l = p.indexOf(Math.max(...p));
      if (prev >= 0 && l !== prev) score += 1 + 3 * f / sim.frames.length;
      prev = l;
    }
    return score;
  }

  THEMES.race = {
    name: 'Đua bi', icon: '🏁', cap: 10,
    lead: 'Viên bi về đích đầu tiên là của',
    async run(ctx) {
      const { field, W, H, ms, alive } = setup(ctx, 'race', 11000);
      const n = ctx.pool.length;
      const boardW = W > 760 ? clamp(W * 0.23, 190, 300) : 0;
      const x0 = 14, x1 = W - 14 - (boardW ? boardW + 12 : 0);
      const r = clamp(Math.min(H * 0.031, (x1 - x0) * 0.028), 9, 30);
      const track = buildTrack(x0, x1, H, r);
      // Chạy thử vài cuộc đua, chọn cuộc đổi ngôi đầu nhiều nhất cho gay cấn
      let sim = null;
      for (let i = 0; i < (ctx.preview ? 1 : 8) || (!sim && i < 12); i++) {
        const s = simulate(track, n);
        if (s) s.swaps = leadChanges(track, s);
        if (s && (!sim || s.swaps > sim.swaps)) sim = s;
      }

      // Vẽ đường đua
      const line = (s) => `x1="${s.x1}" y1="${s.y1 + r * 0.3}" x2="${s.x2}" y2="${s.y2 + r * 0.3}"`;
      const last = track.ramps[track.ramps.length - 1];
      const fx = track.finish, fy = last.y2 - (last.y2 - last.y1) * Math.abs(fx - last.x2) / Math.abs(last.x2 - last.x1);
      div(field, 'track', `<svg width="${W}" height="${H}"><rect x="${x0 - 8}" y="-20" width="${x1 - x0 + 16}" height="${H + 40}" fill="rgba(8,18,50,.45)" stroke="#ffd23f" stroke-width="8"/>
        ${track.ramps.map((s) => `<line ${line(s)} stroke="#3a2418" stroke-width="${r * 0.6 + 6}" stroke-linecap="round"/><line ${line(s)} stroke="#ff9f45" stroke-width="${r * 0.6}" stroke-linecap="round"/><line ${line(s)} stroke="#ffd08a" stroke-width="${r * 0.18}" stroke-linecap="round" transform="translate(0 ${-r * 0.14})"/>`).join('')}
        ${track.spinners.map((s) => `<g transform="translate(${s.x} ${s.y})"><g class="spin"><path d="M${-s.len} 0H${s.len}M0 ${-s.len}V${s.len}" stroke="#3a2418" stroke-width="${r * 0.45 + 5}" stroke-linecap="round"/><path d="M${-s.len} 0H${s.len}M0 ${-s.len}V${s.len}" stroke="#5ee0ff" stroke-width="${r * 0.45}" stroke-linecap="round"/></g><circle r="${r * 0.45}" fill="#fff" stroke="#3a2418" stroke-width="4"/></g>`).join('')}</svg>`);
      const flag = div(field, 'race-finish', '<span>ĐÍCH</span>');
      Object.assign(flag.style, { left: fx + 'px', top: fy - r * 4.2 + 'px', height: r * 4.2 + 'px', width: r * 0.7 + 'px' });
      const spins = [...field.querySelectorAll('.spin')];

      // Gắn tên: em được gọi vào viên về nhất
      const rest = shuffle(ctx.pool.filter((s) => s !== ctx.winner));
      const first = sim ? sim.first : 0;
      const names = Array.from({ length: n }, (_, i) => (i === first ? ctx.winner : rest.pop()));
      const faces = shuffle(FACES);
      const balls = names.map((s, i) => {
        const el = div(field, 'marble', `<span class="ball">${sprite('marble', i)}<i>${faces[i % faces.length]}</i></span><span class="label">${esc(shortName(s.name))}</span>`);
        el.style.setProperty('--r', r + 'px');
        if (sim && sim.order[i] % 2) el.classList.add('high');      // nhãn so le hai tầng cho đỡ chồng nhau
        return { el, s, i, face: faces[i % faces.length], ball: el.querySelector('.ball') };
      });
      field.style.setProperty('--label-size', clamp(r * 0.85, 13, 22) + 'px');
      const board = boardW ? div(field, 'race-board', '<h3>🏁 Dẫn đầu</h3><ol></ol>') : null;
      if (board) board.style.width = boardW + 'px';
      let lead = -1, lastBoard = 0;
      const show = (t) => {
        const N = sim.frames.length - 1, p = clamp(t, 0, 1) * N, f = Math.min(N - 1, Math.floor(p)), u = p - f;
        const A = sim.frames[f], B = sim.frames[f + 1];
        const ranks = balls.map((b, i) => {
          const x = A[i][0] + (B[i][0] - A[i][0]) * u, y = A[i][1] + (B[i][1] - A[i][1]) * u;
          b.x = x; b.y = y;
          b.el.style.transform = `translate(${x}px,${y}px)`;
          b.ball.style.transform = `rotate(${A[i][2] + (B[i][2] - A[i][2]) * u}rad)`;
          return { i, p: progress(track, x, y) };
        }).sort((a, b) => b.p - a.p);
        spins.forEach((g, k) => g.setAttribute('transform', `rotate(${track.spinners[k].w * p / 60 * 180 / Math.PI})`));
        const now = performance.now();
        if (board && (now - lastBoard > 250 || t >= 1)) {
          lastBoard = now;
          const top = t >= 1 ? [{ i: first }, ...ranks.filter((q) => q.i !== first)] : ranks;
          board.querySelector('ol').innerHTML = top.slice(0, 5).map((q) => `<li>${balls[q.i].face} ${esc(balls[q.i].s.name)}</li>`).join('');
        }
        return ranks[0].i;
      };
      if (!sim) { console.error('Đua bi: không mô phỏng được đường đua'); await wait(ms(1)); return; }
      show(0);
      if (ctx.preview) return;

      // Đếm ngược
      for (const w of ['3', '2', '1', 'CHẠY!']) {
        if (!alive()) return;
        popText(field, (x0 + x1) / 2, H * 0.45, w, 'count-text', 0.15);
        ctx.sfx.tick(w.length > 1 ? 1000 : 500);
        await wait(ms(w.length > 1 ? 0.3 : 0.5));
      }
      const d = { t: 0 };
      let emoteAt = 0;
      const play = (to, sec, ease) => gsap.to(d, { t: to, duration: ms(sec) / 1000, ease, onUpdate() {
        if (!alive()) { this.kill(); return; }
        const l = show(d.t), now = performance.now();
        if (l !== lead && lead >= 0) ctx.sfx.tick(800);
        lead = l;
        if (now - emoteAt > 700) {
          emoteAt = now;
          const b = Math.random() < 0.5 ? balls[l] : pick(balls);
          emote(field, b.x, b.y - r * 2.4, b.i === l ? pick(['😎', '🔥', '💨']) : pick(['😤', '😵‍💫', '💦', '😱']), r * 1.6);
          ctx.sfx.tick(300 + Math.random() * 200);
        }
      } });
      // Đoạn cuối quay chậm cho hồi hộp. Hết giờ thì hiện khung cuối dù trình duyệt bị nghẽn.
      await Promise.race([play(0.88, 6.6, 'none'), wait(ms(6.6) + 1500)]);
      if (!alive()) return;
      await Promise.race([play(1, 2.1, 'none'), wait(ms(2.1) + 1500)]);
      if (!alive()) return;
      gsap.killTweensOf(d);
      show(1);
      const win = balls[first];
      ctx.sfx.bang();
      burst(field, win.x, win.y, 'shard', 26, COLORS, W * 0.18, true);
      balls.forEach((b) => { if (b !== win) b.el.classList.add('out'); });
      win.el.classList.add('win');
      win.el.querySelector('.label').textContent = win.s.name;
      gsap.to(win.el, { x: (x0 + x1) / 2, y: H * 0.5, scale: 2.6, duration: 0.7, ease: 'back.out(1.4)' });
      win.ball.style.transform = 'none';
      setTimeout(() => emote(field, (x0 + x1) / 2, H * 0.5 - r * 4, '🏆', r * 2.6), 500);
      await wait(1200);
    },
  };

  // ---------- 12. Quà Noel: xe tuần lộc thả quà, các hộp lần lượt mở ra món ngớ ngẩn ----------
  const JUNK = ['🧦', '🥕', '🍌', '🧻', '🪨', '🥔', '🐟', '🧅', '🩴', '🥒', '🧽', '🦴'];
  THEMES.xmas = {
    name: 'Quà Noel', icon: '🎁', cap: 18,
    lead: 'Hộp quà đặc biệt là của',
    async run(ctx) {
      ctx = fitPool(ctx, 9);
      const { field, W, H, T, ms, alive } = setup(ctx, 'xmas', 11000);
      const n = ctx.pool.length, winIdx = ctx.pool.indexOf(ctx.winner);
      for (let i = 0; i < 45; i++) {                 // tuyết rơi
        const s = div(field, 'snow');
        const z = rand(4, 11);
        Object.assign(s.style, { left: rand(0, W) + 'px', width: z + 'px', height: z + 'px', opacity: rand(0.5, 1) });
        const dur = rand(5, 11);
        gsap.fromTo(s, { y: -20, x: 0 }, { y: H + 20, x: rand(-60, 60), duration: dur, repeat: -1, ease: 'none' }).progress(Math.random());
      }
      const g = grid(n, W * 0.03, H * 0.36, W * 0.94, H * 0.62, 1.1);
      labelVars(field, g.size, g.cellW * 0.96);
      const bs = Math.min(g.size * 0.55, H * 0.24);
      field.style.setProperty('--label-size', clamp(g.size * 0.125, 13, 28) + 'px');
      const gifts = ctx.pool.map((s, i) => {
        const c = g.cells[i], x = c.x + rand(-0.06, 0.06) * g.cellW, y = c.y;
        const el = addItem(field, x, y, bs, bs, `<span class="box">${sprite('gift', i)}</span>`, ctx.small ? shortName(s.name) : s.name, 'gift');
        el.style.zIndex = 10 + Math.round(y);
        const box = el.querySelector('.box');
        return { el, box, x, y, i, s };
      });
      const sw = clamp(W * 0.3, 180, 420), sh = sw * 0.47;
      const sleigh = addActor(field, 'sleigh', sw, sh, -sw, H * 0.17, 'sleigh');
      sleigh.style.zIndex = 2000;
      gsap.to(sleigh.querySelector('.bob'), { y: -10, rotation: -3, duration: 0.45, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      if (ctx.preview) { sleigh.style.left = W * 0.3 + 'px'; return; }

      // 1) Xe bay qua, quà rơi xuống theo xe
      gsap.set(gifts.map((q) => q.el), { opacity: 0 });
      const fly = T(2.6);
      gsap.to(sleigh, { left: W + sw, duration: fly, ease: 'none' });
      gsap.fromTo(sleigh, { top: H * 0.22 }, { top: H * 0.13, duration: fly / 2, yoyo: true, repeat: 1, ease: 'sine.inOut' });
      gifts.forEach((q) => {
        const delay = fly * (q.x - sw * 0.2 + sw) / (W + sw * 2);
        gsap.set(q.el, { opacity: 1, delay });
        gsap.fromTo(q.el, { top: H * 0.2 }, { top: q.y, duration: T(0.8), delay, ease: 'bounce.out', immediateRender: false,
          onStart: () => ctx.sfx.tick(700 + Math.random() * 500),
          onComplete: () => burst(field, q.x, q.y + bs * 0.4, 'dust', 3, ['#fff'], bs * 0.4, true) });
      });
      await wait(fly * 1000 + ms(0.5));
      if (!alive()) return;

      const shake = (q, reps, amt) => gsap.fromTo(q.box, { rotation: -amt }, { rotation: amt, duration: 0.06, repeat: reps, yoyo: true, onComplete: () => gsap.set(q.box, { rotation: 0 }) });
      const openBox = (q, item) => {
        q.box.innerHTML = sprite('gift_open', q.i);
        gsap.killTweensOf(q.box);
        gsap.fromTo(q.box, { scaleY: 0.6, scaleX: 1.2, rotation: 0 }, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1,0.4)' });
        burst(field, q.x, q.y - bs * 0.2, 'shard', 7, [COLORS[q.i % COLORS.length], '#fff6d8'], bs * 0.8, true);
        ctx.sfx.pop();
        if (item) emote(field, q.x, q.y - bs * 0.3, item, bs * 0.6);
      };
      const junkOpen = (q) => {
        openBox(q, pick(JUNK));
        setTimeout(() => q.el.classList.add('out'), 350);
      };

      // 2) Mở theo đợt cho tới khi còn 3 hộp, rồi mở từng hộp
      let left = shuffle(gifts.filter((q) => q.i !== winIdx));
      const waves = [];
      const singles = Math.min(2, left.length);
      let bulk = left.length - singles;
      for (const share of [0.5, 0.6, 1]) {
        const c = Math.min(bulk, Math.ceil(bulk * share));
        if (c > 0) waves.push(c);
        bulk -= c;
      }
      const waveSec = waves.length ? 3.6 / waves.length : 0;
      for (const c of waves) {
        const now = left.splice(0, c);
        [...now, ...left, gifts[winIdx]].forEach((q) => { if (Math.random() < 0.7) shake(q, 5, 5); });
        await wait(ms(waveSec * 0.45));
        if (!alive()) return;
        now.forEach((q, i) => setTimeout(() => { if (alive()) junkOpen(q); }, ms(waveSec * 0.35) * i / now.length));
        await wait(ms(waveSec * 0.55));
        if (!alive()) return;
      }
      while (left.length) {
        // Hồi hộp: các hộp còn lại thay phiên nhau rung
        const alive2 = shuffle([...left, gifts[winIdx]]);
        for (const q of alive2) {
          shake(q, 7, 9);
          gsap.fromTo(q.box, { y: 0 }, { y: -bs * 0.18, duration: 0.14, yoyo: true, repeat: 1 });
          emote(field, q.x, q.y - bs * 0.5, pick(['🤞', '🙏', '👀', '😬']), bs * 0.42);
          ctx.sfx.tick(350);
          await wait(ms(1.1 / alive2.length));
          if (!alive()) return;
        }
        junkOpen(left.pop());
        await wait(ms(0.55));
        if (!alive()) return;
      }

      // 3) Hộp cuối cùng: rung mạnh, bật nắp, ánh sáng vàng
      const win = gifts[winIdx];
      shake(win, 13, 12);
      await wait(ms(0.7));
      if (!alive()) return;
      win.el.style.zIndex = 3000;
      const rays = div(field, 'rays');
      Object.assign(rays.style, { left: W / 2 + 'px', top: H * 0.52 + 'px', width: H * 1.3 + 'px', height: H * 1.3 + 'px' });
      gsap.fromTo(rays, { scale: 0, rotation: 0 }, { scale: 1, rotation: 60, duration: 1.6, ease: 'power2.out' });
      gsap.to(win.el, { left: W / 2, top: H * 0.55, duration: 0.6, ease: 'back.out(1.4)' });
      win.x = W / 2; win.y = H * 0.55;
      openBox(win, null);
      ctx.sfx.bang();
      markWinner(win.el, 1.7);
      setTimeout(() => emote(field, W / 2, H * 0.55 - bs * 0.7, '🌟', bs), 300);
      await wait(1300);
    },
  };
})();
