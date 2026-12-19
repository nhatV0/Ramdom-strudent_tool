/* Sáu chủ đề màn chơi, chuyển động bằng GSAP (nhúng sẵn trong src/vendor).
 * Mỗi chủ đề có: name, icon, lead (câu dẫn ở màn công bố), cap (số em tối đa hiện cùng lúc),
 * và run(ctx) trả về Promise khi màn chơi xong.
 * ctx = { stage, pool: [{id,name}], winner: {id,name}, duration (ms), sfx, preview }
 * Mỗi màn có độ dài "tự nhiên" (NAT, ms); mọi thời lượng được co giãn theo ctx.duration.
 *
 * Quy ước: thẻ bọc (.item, .actor) chỉ đổi left/top; GSAP biến đổi phần bên trong (.spr, .bob...).
 */
(function () {
  const { sprite, assetUrl, hasAsset, COLORS } = window.Sprites;
  const gsap = window.gsap;

  const wait = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let runToken = 0;

  /** Dọn sân, dừng mọi chuyển động cũ, gắn lớp chủ đề, vẽ nền. */
  function setup(ctx, key, NAT) {
    const { stage } = ctx;
    const token = ++runToken;
    stage.querySelectorAll('.bg, .field, .flash').forEach((n) => {
      gsap.killTweensOf(n.querySelectorAll('*'));
      n.remove();
    });
    stage.className = 'stage t-' + key;
    const bg = document.createElement('div');
    bg.className = 'bg';
    const bgUrl = assetUrl('bg_' + key);
    if (bgUrl) bg.innerHTML = `<img src="${bgUrl}" alt="">`;
    const field = document.createElement('div');
    field.className = 'field';
    stage.append(bg, field);
    const k = (ctx.duration || NAT) / NAT;
    return {
      field, W: stage.clientWidth, H: stage.clientHeight,
      T: (s) => Math.max(0.001, s * k),          // giây đã co giãn (cho GSAP)
      ms: (s) => Math.max(0, s * k * 1000),      // mili giây đã co giãn
      alive: () => token === runToken,
    };
  }

  /** Chia lưới cho n ô vừa khung w x h. ratio = rộng/cao của mỗi ô. */
  function grid(n, x0, y0, w, h, ratio) {
    let best = null;
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols);
      const cw = Math.min(w / cols, (h / rows) * ratio);
      if (!best || cw > best.cw) best = { cols, rows, cw };
    }
    const { cols, rows } = best;
    const cellW = w / cols, cellH = h / rows;
    const cells = [];
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols);
      const inRow = r === rows - 1 ? n - r * cols : cols;
      const c = i % cols;
      const offset = (cols - inRow) * cellW / 2;
      cells.push({ x: x0 + offset + cellW * (c + 0.5), y: y0 + cellH * (r + 0.5) });
    }
    return { cells, cellW, cellH, size: Math.min(cellW, cellH * ratio) };
  }

  const labelSize = (cell) => Math.round(clamp(cell * 0.15, 14, 30));
  function labelVars(el, size, w) {
    el.style.setProperty('--label-size', labelSize(size) + 'px');
    el.style.setProperty('--label-w', w + 'px');
  }

  function addItem(field, x, y, w, h, html, name, cls) {
    const el = document.createElement('div');
    el.className = 'item ' + (cls || '');
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.innerHTML = `<span class="spr" style="width:${w}px;height:${h}px">${html}</span>` +
      (name != null ? `<span class="label">${esc(name)}</span>` : '');
    field.append(el);
    return el;
  }

  function addActor(field, key, w, h, x, y, cls) {
    const el = document.createElement('div');
    el.className = 'actor ' + (cls || '');
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.innerHTML = `<span class="bob"><span class="spr">${sprite(key)}</span></span>`;
    field.append(el);
    return el;
  }

  const pos = (el) => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) });
  const angleDeg = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;

  /** Mảnh vụn bay ra (khói, lá, mảnh bóng, bụi). */
  function burst(field, x, y, cls, count, colors, spread, up) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'puff ' + cls;
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      if (colors) p.style.background = colors[i % colors.length];
      field.append(p);
      const a = rand(0, Math.PI * 2), d = rand(spread * 0.4, spread);
      gsap.fromTo(p, { x: 0, y: 0, rotation: 0, opacity: 1, scale: rand(0.6, 1.2) }, {
        x: Math.cos(a) * d, y: Math.sin(a) * d * 0.7 + (up ? -spread * 0.6 : spread * 0.5),
        rotation: rand(-360, 360), opacity: 0, scale: up ? 2.2 : 0.6,
        duration: rand(0.5, 1), ease: 'power2.out', onComplete: () => p.remove(),
      });
    }
  }

  /** Chữ kiểu truyện tranh bật lên rồi mờ đi ("Phù!", "BÙM!", "PẰNG!"). */
  function popText(field, x, y, text, cls, dur) {
    const t = document.createElement('div');
    t.className = 'pop-text ' + (cls || '');
    t.textContent = text;
    t.style.left = x + 'px';
    t.style.top = y + 'px';
    field.append(t);
    gsap.timeline({ onComplete: () => t.remove() })
      .fromTo(t, { scale: 0.2, opacity: 0, rotation: rand(-15, 15) }, { scale: 1, opacity: 1, duration: 0.18, ease: 'back.out(3)' })
      .to(t, { y: -30, opacity: 0, duration: dur || 0.6, ease: 'power1.in' }, '+=0.25');
  }

  /** Thời gian giữa các lần loại: đều, chậm lại ở vài lần cuối cho hồi hộp. Đơn vị: phần của tổng. */
  function elimSchedule(m) {
    const w = Array.from({ length: m }, (_, i) => {
      const fromEnd = m - 1 - i;
      return [6, 4, 2.5][fromEnd] || (i < 2 ? 2 : 1);
    });
    const sum = w.reduce((a, b) => a + b, 0) || 1;
    return w.map((x) => x / sum);
  }

  /** Các bước nhảy: nhanh lúc đầu, chậm dần về cuối. Đơn vị: phần của tổng. */
  function hopSchedule(count) {
    const w = Array.from({ length: count }, (_, i) => 1 + 6 * Math.pow(i / count, 2));
    const sum = w.reduce((a, b) => a + b, 0);
    return w.map((x) => x / sum);
  }

  function hopTargets(n, count, winIdx) {
    const seq = [];
    let prev = -1;
    for (let i = 0; i < count - 1; i++) {
      let j;
      do { j = Math.floor(Math.random() * n); } while (n > 1 && (j === prev || (i === count - 2 && j === winIdx)));
      seq.push(j);
      prev = j;
    }
    seq.push(winIdx);
    return seq;
  }

  function markWinner(el, scale) {
    el.classList.add('win');
    gsap.to(el.querySelector('.spr'), { scale: scale || 1.3, duration: 0.5, ease: 'back.out(2)' });
    gsap.fromTo(el.querySelector('.label'), { scale: 0.6 }, { scale: 1.25, duration: 0.5, ease: 'back.out(3)' });
  }

  // ===================================================================
  const THEMES = {};

  // ---------- 1. Nến ma: bàn tròn, ma bay vào thổi phù phù ----------
  THEMES.candle = {
    name: 'Nến ma', icon: '🕯️', cap: 16,
    lead: 'Ngọn nến cuối cùng còn sáng là của',
    async run(ctx) {
      const { field, W, H, T, ms, alive } = setup(ctx, 'candle', 11000);
      const n = ctx.pool.length;
      const cx = W / 2, cy = H * 0.6;
      const rx = Math.min(W * 0.36, H * 0.85), ry = Math.min(H * 0.25, rx * 0.45);
      const table = document.createElement('div');
      table.className = 'table';
      Object.assign(table.style, { left: cx - rx * 1.2 + 'px', top: cy - ry * 1.35 + 'px', width: rx * 2.4 + 'px', height: ry * 2.9 + 'px' });
      field.append(table);
      const perim = Math.PI * (rx + ry);
      const cs = clamp((perim / n) * 0.95, 56, Math.min(150, H * 0.3));
      labelVars(field, cs, cs * 1.3);
      // đặt nến cách đều theo chu vi bàn (không dồn ở hai đầu)
      const samples = [], STEPS = 720;
      let acc = 0;
      for (let j = 0; j <= STEPS; j++) {
        const a = (j / STEPS) * 2 * Math.PI;
        if (j) acc += Math.hypot(rx * Math.cos(a) - rx * Math.cos(a - 2 * Math.PI / STEPS), ry * Math.sin(a) - ry * Math.sin(a - 2 * Math.PI / STEPS));
        samples.push({ a, acc });
      }
      const off = rand(0, acc);
      const angleAt = (i) => {
        const L = (off + (i * acc) / n) % acc;
        return (samples.find((q) => q.acc >= L) || samples[0]).a;
      };
      const candles = ctx.pool.map((s, i) => {
        const a = angleAt(i);
        const depth = (Math.sin(a) + 1) / 2;              // 0 = phía sau, 1 = phía trước
        const sc = 0.75 + 0.3 * depth;
        const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
        const size = cs * sc;
        const el = addItem(field, x, y - size * 0.3, size, size, sprite('candle', i), s.name, 'candle-item');
        el.style.zIndex = Math.round(y);
        const box = el.querySelector('.spr');
        box.insertAdjacentHTML('beforeend', '<span class="glow"></span><span class="cflame"><span class="flame-in"></span></span>');
        const flame = box.querySelector('.cflame'), glow = box.querySelector('.glow');
        const idle = gsap.to(flame.firstChild, { scaleY: 1.12, scaleX: 0.88, rotation: 'random(-5,5)', duration: rand(0.1, 0.16), repeat: -1, yoyo: true, repeatRefresh: true, ease: 'sine.inOut' });
        gsap.to(glow, { opacity: 0.6, duration: rand(0.15, 0.3), repeat: -1, yoyo: true, ease: 'sine.inOut' });
        return { s, el, box, flame, glow, idle, x, y: y - size * 0.75, lit: true };
      });
      const winIdx = ctx.pool.indexOf(ctx.winner);
      const gs = clamp(H * 0.3, 90, 220);
      const ghost = addActor(field, 'ghost', gs, gs, -gs, H * 0.25, 'ghost');
      ghost.style.zIndex = 2000;
      const gBob = ghost.querySelector('.bob'), gSpr = ghost.querySelector('.spr');
      gsap.to(gBob, { y: -14, duration: 1, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      if (ctx.preview) { ghost.style.left = gs * 0.6 + 'px'; return; }

      // Ma lượn vào
      gsap.to(ghost, { left: W * 0.12, top: H * 0.22, duration: T(1.4), ease: 'sine.out' });
      ctx.sfx.whoosh();
      await wait(ms(1.4));

      const victims = candles.filter((_, i) => i !== winIdx);
      const blows = victims.length >= 6 ? 3 : victims.length >= 2 ? 2 : victims.length;
      const shares = blows === 3 ? [0.5, 0.75, 1] : blows === 2 ? [0.6, 1] : [1];
      const angles = shuffle([Math.PI, 0, -Math.PI * 0.75, -Math.PI * 0.25, Math.PI * 0.85]).slice(0, blows);
      let remaining = victims.slice();
      for (let b = 0; b < blows && alive(); b++) {
        // Bay tới chỗ mới quanh bàn
        const th = angles[b];
        const gx = clamp(cx + (rx + gs * 0.5) * Math.cos(th), gs * 0.5, W - gs * 0.5);
        const gy = clamp(cy - ry * 0.6 + ry * 0.8 * Math.sin(th) - gs * 0.5, gs * 0.5, H - gs * 0.6);
        const dir = gx < cx ? 1 : -1;                    // hình ma quay mặt sang phải
        gsap.to(gSpr, { scaleX: dir, duration: T(0.2) });
        gsap.to(ghost, { left: gx, top: gy, duration: T(0.9), ease: 'power1.inOut' });
        await wait(ms(0.9));
        // Chọn các ngọn nến gần ma nhất
        const count = b === blows - 1 ? remaining.length : Math.round(victims.length * shares[b]) - (victims.length - remaining.length);
        remaining.sort((p, q) => Math.hypot(p.x - gx, p.y - gy) - Math.hypot(q.x - gx, q.y - gy));
        const hit = remaining.slice(0, Math.max(1, count));
        remaining = remaining.slice(hit.length);
        // Hít vào
        await gsap.to(gSpr, { scaleY: 1.15, scaleX: dir * 0.9, duration: T(0.45), ease: 'sine.inOut' });
        // Thổi phù phù
        const mouth = { x: gx + dir * gs * 0.35, y: gy };
        popText(field, mouth.x + dir * gs * 0.2, mouth.y - gs * 0.45, b === blows - 1 ? 'PHÙÙÙ!' : 'Phù phù!', 'puff-text');
        ctx.sfx.whoosh();
        gsap.timeline().to(gSpr, { scaleY: 0.88, scaleX: dir * 1.15, duration: T(0.15) }).to(gSpr, { scaleY: 1, scaleX: dir, duration: T(0.6), ease: 'elastic.out(1,0.4)' });
        wind(field, mouth, { x: cx, y: cy - ry * 0.5 }, T(0.8));
        // Mọi ngọn lửa ngả theo gió; ngọn bị trúng chao đảo rồi tắt
        candles.forEach((c) => {
          if (!c.lit) return;
          const lean = clamp((c.x - gx) / W * 120, -40, 40);
          if (hit.includes(c)) {
            c.idle.pause();
            gsap.timeline()
              .to(c.flame, { skewX: lean, rotation: lean * 0.6, scaleY: 0.7, duration: T(0.12), delay: T(Math.hypot(c.x - gx, c.y - gy) / W * 0.5) })
              .to(c.flame, { skewX: lean * 0.4, scaleY: 0.9, duration: T(0.08), repeat: 3, yoyo: true })
              .to(c.flame, { scale: 0, opacity: 0, duration: T(0.18) })
              .add(() => {
                c.lit = false;
                c.el.classList.add('out');
                gsap.to(c.glow, { opacity: 0, duration: 0.2 });
                burst(field, c.x, c.y, 'smoke', 4, null, 18, true);
              });
          } else {
            gsap.timeline()
              .to(c.flame, { skewX: lean * 0.5, rotation: lean * 0.3, duration: T(0.2) })
              .to(c.flame, { skewX: 0, rotation: 0, duration: T(0.8), ease: 'elastic.out(1,0.3)' });
          }
        });
        await wait(ms(1.3));
      }
      // Ngọn cuối cùng bừng sáng, ma sợ hãi bỏ chạy
      const win = candles[winIdx];
      win.idle.pause();
      gsap.to(win.flame, { scale: 1.6, skewX: 0, rotation: 0, duration: 0.5, ease: 'back.out(3)' });
      gsap.to(win.glow, { scale: 2.2, opacity: 1, duration: 0.5 });
      markWinner(win.el, 1.25);
      popText(field, pos(ghost).x, pos(ghost).y - gs * 0.5, '!!', 'puff-text');
      gsap.to(ghost, { left: W + gs, top: -gs, duration: 0.9, ease: 'power2.in', delay: 0.2 });
      await wait(1100);
    },
  };

  /** Các vệt gió bay từ miệng ma về phía bàn. */
  function wind(field, from, to, dur) {
    const ang = angleDeg(from, to);
    for (let i = 0; i < 9; i++) {
      const w = document.createElement('div');
      w.className = 'wind';
      w.style.left = from.x + 'px';
      w.style.top = from.y + rand(-25, 25) + 'px';
      field.append(w);
      const d = Math.hypot(to.x - from.x, to.y - from.y) * rand(0.7, 1.2);
      const a = ang + rand(-12, 12);
      const rad = (a * Math.PI) / 180;
      gsap.fromTo(w, { x: 0, y: 0, rotation: a, opacity: 0, scaleX: 0.3 }, {
        x: Math.cos(rad) * d, y: Math.sin(rad) * d, opacity: 0.9, scaleX: 1.4,
        duration: dur, delay: i * dur * 0.05, ease: 'power1.out',
        onComplete: () => gsap.to(w, { opacity: 0, duration: 0.15, onComplete: () => w.remove() }),
      });
    }
  }

  // ---------- 2. Vũ trụ: phi thuyền bay vòng cung, nhả khói, đáp xuống ----------
  THEMES.space = {
    name: 'Vũ trụ', icon: '🚀', cap: 20,
    lead: 'Phi thuyền đáp xuống hành tinh của',
    async run(ctx) {
      const { field, W, H, alive } = setup(ctx, 'space', 9000);
      for (let i = 0; i < 40; i++) {           // sao lấp lánh
        const s = document.createElement('div');
        s.className = 'star';
        Object.assign(s.style, { left: rand(0, W) + 'px', top: rand(0, H) + 'px' });
        field.append(s);
        gsap.to(s, { opacity: rand(0.1, 0.4), scale: 0.5, duration: rand(0.5, 1.5), repeat: -1, yoyo: true, delay: rand(0, 1) });
      }
      const g = grid(ctx.pool.length, 10, 20, W - 20, H - 30, 1.35);
      labelVars(field, g.size, g.cellW * 0.96);
      const ps = g.size * 0.5;
      const items = ctx.pool.map((s, i) => {
        const el = addItem(field, g.cells[i].x + rand(-0.12, 0.12) * g.cellW, g.cells[i].y + rand(-0.08, 0.08) * g.cellH, ps, ps, sprite('planet', i), s.name);
        gsap.to(el.querySelector('.spr'), { y: rand(-8, -4), rotation: rand(-6, 6), duration: rand(1.5, 2.5), repeat: -1, yoyo: true, ease: 'sine.inOut' });
        return el;
      });
      const winIdx = ctx.pool.indexOf(ctx.winner);
      const rs = clamp(g.size * 0.6, 64, 150);
      const rocket = addActor(field, 'rocket', rs, rs, -rs, H * 0.8, 'rocket');
      rocket.style.zIndex = 50;
      const rSpr = rocket.querySelector('.spr');
      const off = hasAsset('rocket') ? 0 : 45;     // hình tạm có mũi chỉ chéo lên phải
      gsap.to(rocket.querySelector('.bob'), { y: 3, duration: 0.08, repeat: -1, yoyo: true });   // rung động cơ
      if (ctx.preview) { rocket.style.left = rs + 'px'; return; }

      const hops = clamp(Math.round(ctx.duration / 450), 6, 18);
      const parts = hopSchedule(hops);
      const seq = hopTargets(items.length, hops, winIdx);
      let cur = pos(rocket), prev = null;
      let lastTrail = 0;
      for (let k = 0; k < seq.length && alive(); k++) {
        const it = items[seq[k]];
        const c = pos(it);
        const to = { x: c.x, y: c.y - ps * 0.7 };
        const from = { ...cur };
        const mid = { x: (from.x + to.x) / 2 + rand(-1, 1) * W * 0.12, y: Math.max(rs, Math.min(from.y, to.y) - rand(40, 120)) };
        const d = { t: 0 };
        const dur = (ctx.duration / 1000) * 0.85 * parts[k];
        if (prev) prev.classList.remove('active');
        await gsap.to(d, {
          t: 1, duration: dur, ease: k === seq.length - 1 ? 'power2.out' : 'sine.inOut',
          onUpdate() {
            const t = d.t, u = 1 - t;
            const x = u * u * from.x + 2 * u * t * mid.x + t * t * to.x;
            const y = u * u * from.y + 2 * u * t * mid.y + t * t * to.y;
            const dx = 2 * u * (mid.x - from.x) + 2 * t * (to.x - mid.x);
            const dy = 2 * u * (mid.y - from.y) + 2 * t * (to.y - mid.y);
            rocket.style.left = x + 'px';
            rocket.style.top = y + 'px';
            rSpr.style.transform = `rotate(${Math.atan2(dy, dx) * 180 / Math.PI + off}deg)`;
            const now = performance.now();
            if (now - lastTrail > 30) {
              lastTrail = now;
              const back = Math.atan2(dy, dx) + Math.PI;
              burst(field, x + Math.cos(back) * rs * 0.4, y + Math.sin(back) * rs * 0.4, 'exhaust', 1, ['#ffb02e', '#ff5c7a', '#fff3b0'], 14);
            }
          },
        });
        cur = to;
        it.classList.add('active');
        prev = it;
        ctx.sfx.tick(400 + k * 20);
      }
      // Đáp xuống
      if (prev) prev.classList.remove('active');
      const win = items[winIdx];
      const wp = pos(win);
      rSpr.style.transform = `rotate(${hasAsset('rocket') ? -90 : -45}deg)`;
      await gsap.to(rocket, { top: wp.y - ps * 0.55, duration: 0.5, ease: 'bounce.out' });
      burst(field, wp.x, wp.y - ps * 0.3, 'dust', 12, ['#d8d0ff', '#ffffff', '#ffd86b'], ps * 0.6, true);
      ctx.sfx.pop();
      markWinner(win, 1.35);
      items.forEach((it, i) => { if (i !== winIdx) it.classList.add('out'); });
      await wait(900);
    },
  };

  // ---------- 3. Thợ săn: bụi cây rung, mắt ló ra, ống ngắm run tay, PẰNG ----------
  THEMES.hunter = {
    name: 'Thợ săn', icon: '🎯', cap: 20,
    lead: 'Thợ săn tìm thấy',
    async run(ctx) {
      const { field, W, H, T, ms, alive } = setup(ctx, 'hunter', 9000);
      const hs = Math.min(H * 0.45, Math.max(W * 0.16, 110));
      const hunter = addActor(field, 'hunter', hs * 0.86, hs, -hs, H - hs * 0.55, 'hunter');
      const left = hs + 10;
      const g = grid(ctx.pool.length, left, H * 0.2, W - left - 10, H * 0.78, 1.2);
      labelVars(field, g.size, g.cellW * 0.96);
      const bw = g.size * 0.95;
      const items = ctx.pool.map((s, i) => addItem(field, g.cells[i].x, g.cells[i].y, bw, bw * 0.75, sprite('bush', i), s.name, 'bush'));
      items.forEach((it) => { it.querySelector('.spr').style.transformOrigin = '50% 100%'; });
      const winIdx = ctx.pool.indexOf(ctx.winner);
      const cs = clamp(g.size * 0.5, 50, 110);
      const cross = addActor(field, 'crosshair', cs, cs, W / 2, H * 0.12, 'crosshair');
      cross.style.zIndex = 60;
      // tay run: ống ngắm lắc nhẹ liên tục
      gsap.to(cross.querySelector('.bob'), { x: 'random(-8,8)', y: 'random(-8,8)', duration: 0.25, repeat: -1, repeatRefresh: true, ease: 'sine.inOut' });
      if (ctx.preview) { hunter.style.left = hs * 0.5 + 'px'; return; }

      const rustle = (it, strong) => {
        const spr = it.querySelector('.spr');
        gsap.fromTo(spr, { rotation: 0 }, { rotation: strong ? 9 : 5, duration: 0.07, repeat: strong ? 7 : 3, yoyo: true, ease: 'sine.inOut' });
        const p = pos(it);
        burst(field, p.x, p.y - bw * 0.3, 'leaf', strong ? 8 : 3, ['#2f7d1f', '#4bb33f', '#79d36b'], bw * 0.5);
      };
      const peek = (it) => {
        const p = pos(it);
        const e = document.createElement('div');
        e.className = 'eyes';
        e.textContent = '👀';
        e.style.left = p.x + rand(-bw * 0.2, bw * 0.2) + 'px';
        e.style.top = p.y - bw * 0.35 + 'px';
        e.style.fontSize = bw * 0.3 + 'px';
        field.append(e);
        gsap.timeline({ onComplete: () => e.remove() })
          .fromTo(e, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2 })
          .to(e, { x: 6, duration: 0.15, repeat: 3, yoyo: true })
          .to(e, { y: 20, opacity: 0, duration: 0.2 });
      };
      // Thợ săn đi bộ vào
      gsap.to(hunter.querySelector('.bob'), { y: -6, rotation: 3, duration: 0.18, repeat: 7, yoyo: true });
      gsap.to(hunter, { left: hs * 0.5, duration: T(1.2), ease: 'power1.out' });
      // Bụi cây tự rung, thỉnh thoảng có mắt ló ra
      let ambient = true;
      (async () => {
        while (ambient && alive()) {
          const it = items[Math.floor(Math.random() * items.length)];
          if (Math.random() < 0.35) peek(it); else rustle(it);
          await wait(rand(150, 400));
        }
      })();
      await wait(ms(1.2));

      const hops = clamp(Math.round(ctx.duration / 400), 6, 22);
      const parts = hopSchedule(hops);
      const seq = hopTargets(items.length, hops, winIdx);
      const total = (ctx.duration / 1000) * 0.62;
      for (let k = 0; k < seq.length && alive(); k++) {
        const it = items[seq[k]];
        const c = pos(it);
        await gsap.to(cross, { left: c.x, top: c.y - bw * 0.2, duration: total * parts[k], ease: 'power2.out' });
        rustle(it);
        ctx.sfx.tick(300 + k * 10);
      }
      ambient = false;
      // Khóa mục tiêu
      const win = items[winIdx];
      const wp = pos(win);
      await gsap.fromTo(cross.querySelector('.spr'), { scale: 1.5 }, { scale: 0.8, duration: 0.35, ease: 'power2.in' });
      gsap.to(hunter.querySelector('.spr'), { x: -12, rotation: -8, duration: 0.08, yoyo: true, repeat: 1 });
      const flash = document.createElement('div');
      flash.className = 'flash';
      ctx.stage.append(flash);
      setTimeout(() => flash.remove(), 400);
      popText(field, wp.x, wp.y - bw * 0.6, 'PẰNG!', 'bang-text', 0.8);
      ctx.sfx.bang();
      rustle(win, true);
      burst(field, wp.x, wp.y - bw * 0.2, 'leaf', 20, ['#2f7d1f', '#4bb33f', '#79d36b'], g.size);
      gsap.to(cross, { opacity: 0, duration: 0.4, delay: 0.3 });
      markWinner(win, 1.3);
      items.forEach((it, i) => { if (i !== winIdx) it.classList.add('out'); });
      await wait(1000);
    },
  };

  // ---------- 4. Gắp thú: gấu bông rơi vào thùng có vật lý, móc gắp đung đưa ----------
  THEMES.claw = {
    name: 'Gắp thú', icon: '🧸', cap: 18,
    lead: 'Móc gắp đã gắp trúng',
    async run(ctx) {
      const { field, T, ms, alive } = setup(ctx, 'claw', 10000);
      const machine = document.createElement('div');
      machine.className = 'machine';
      machine.innerHTML = '<div class="rail"></div><div class="chute"></div><div class="glass"></div>';
      field.append(machine);
      const W = machine.clientWidth, H = machine.clientHeight;
      const chuteW = W * 0.2, chuteTop = H * 0.68;
      const n = ctx.pool.length;
      const area = (W - chuteW) * H * 0.42;
      const r = clamp(Math.sqrt(area / n / Math.PI) * 0.85, 26, 75);
      labelVars(machine, r * 2, r * 2.6);
      const bodies = ctx.pool.map((s, i) => {
        const el = addItem(machine, 0, 0, r * 2, r * 2, sprite('toy', i), s.name, 'toy');
        return { s, el, spr: el.querySelector('.spr'), x: rand(chuteW + r, W - r), y: -r * 2 - i * r * 0.9, vx: rand(-60, 60), vy: 0, a: 0, held: false };
      });
      const winIdx = ctx.pool.indexOf(ctx.winner);
      const world = { G: 1600, chuteW, chuteTop, W, H, r };
      const render = () => bodies.forEach((b) => {
        b.el.style.left = b.x + 'px';
        b.el.style.top = b.y + 'px';
        b.spr.style.transform = `rotate(${b.a}rad)`;
      });
      if (ctx.preview) {
        bodies.forEach((b, i) => { b.y = H * 0.3 - i * r * 0.6; });
        for (let i = 0; i < 400; i++) physics(bodies, world, 1 / 60);
        render();
        return;
      }
      // Vòng lặp vật lý
      let running = true;
      const tick = () => {
        if (!running || !alive()) { gsap.ticker.remove(tick); return; }
        const dt = Math.min(1 / 30, gsap.ticker.deltaRatio() / 60);
        for (let s = 0; s < 3; s++) physics(bodies, world, dt / 3);
        render();
      };
      gsap.ticker.add(tick);
      render();
      ctx.sfx.pop();
      // Móc gắp
      const cw = clamp(r * 2.4, 70, 150);
      const claw = document.createElement('div');
      claw.className = 'actor claw';
      Object.assign(claw.style, { width: cw + 'px', height: cw + 'px', left: W / 2 + 'px', top: '14px' });
      claw.innerHTML = `<div class="claw-rope"></div><span class="spr">${sprite('claw')}</span>`;
      machine.append(claw);
      const cSpr = claw.querySelector('.spr');
      await wait(ms(1.6));       // chờ gấu rơi xuống thùng
      const swing = (dx) => gsap.fromTo(cSpr, { rotation: clamp(-dx / 20, -14, 14) }, { rotation: 0, duration: 1.2, ease: 'elastic.out(1,0.3)' });
      // Đi qua đi lại
      const wanders = Math.max(2, Math.round(ctx.duration / 2500));
      for (let i = 0; i < wanders && alive(); i++) {
        const x = rand(chuteW + cw / 2, W - cw / 2);
        swing(x - pos(claw).x);
        await gsap.to(claw, { left: x, duration: T(3.2 / wanders), ease: 'sine.inOut' });
        ctx.sfx.tick(250);
      }
      const win = bodies[winIdx];
      swing(win.x - pos(claw).x);
      await gsap.to(claw, { left: win.x, duration: T(1), ease: 'power2.inOut' });
      await wait(ms(0.4));
      // Thả móc xuống (bám theo vị trí hiện tại của gấu)
      ctx.sfx.whoosh();
      await gsap.to(claw, { left: () => win.x, top: () => win.y - r - cw * 0.55, duration: T(1.1), ease: 'power1.in' });
      await gsap.to(cSpr, { scaleX: 0.72, duration: T(0.3) });
      win.held = true;
      // Kéo lên, gấu đi theo, các bạn khác lăn xuống lấp chỗ
      const follow = () => { win.x = pos(claw).x; win.y = pos(claw).y + cw * 0.55 + r; win.vx = 0; win.vy = 0; };
      gsap.ticker.add(follow);
      await gsap.to(claw, { top: 14, duration: T(1.1), ease: 'power1.inOut' });
      swing(chuteW / 2 - pos(claw).x);
      await gsap.to(claw, { left: chuteW / 2, duration: T(1), ease: 'power1.inOut' });
      gsap.ticker.remove(follow);
      await gsap.to(cSpr, { scaleX: 1, duration: 0.2 });
      win.held = false;           // rơi xuống cửa ra
      win.free = true;
      await wait(700);
      ctx.sfx.pop();
      running = false;
      markWinner(win.el, 1.3);
      bodies.forEach((b, i) => { if (i !== winIdx) b.el.classList.add('out'); });
      await wait(500);
    },
  };

  /** Vật lý đơn giản cho các hình tròn: trọng lực, va chạm nhau và va vào thành thùng. */
  function physics(bodies, w, dt) {
    const { G, chuteW, W, H, r } = w;
    for (const b of bodies) {
      if (b.held) continue;
      b.vy += G * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += (b.vx * dt) / r;
      if (b.y > H - r) { b.y = H - r; b.vy *= -0.3; b.vx *= 0.92; }
      // chỉ con gấu được móc thả ra mới rơi vào cửa ra; các con khác bị chặn ở vách
      const minX = b.free ? r : chuteW + r;
      if (b.x < minX) { b.x = minX; b.vx = Math.abs(b.vx) * 0.4; }
      if (b.x > W - r) { b.x = W - r; b.vx *= -0.4; }
      b.vx *= 0.995;
    }
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const p = bodies[i], q = bodies[j];
        const dx = q.x - p.x, dy = q.y - p.y;
        const d = Math.hypot(dx, dy) || 0.01, min = r * 2 * 0.92;
        if (d >= min) continue;
        const nx = dx / d, ny = dy / d, overlap = min - d;
        const pf = p.held ? 0 : q.held ? 1 : 0.5;
        p.x -= nx * overlap * pf; p.y -= ny * overlap * pf;
        q.x += nx * overlap * (1 - pf); q.y += ny * overlap * (1 - pf);
        const rv = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
        if (rv < 0) {
          const imp = -rv * 0.65;
          if (!p.held) { p.vx -= imp * nx; p.vy -= imp * ny; }
          if (!q.held) { q.vx += imp * nx; q.vy += imp * ny; }
        }
      }
    }
  }

  // ---------- 5. Bóng bay: bay lên, đung đưa, phi tiêu bắn nổ ----------
  THEMES.balloon = {
    name: 'Bóng bay', icon: '🎈', cap: 24,
    lead: 'Quả bóng cuối cùng là của',
    async run(ctx) {
      const { field, W, H, T, ms, alive } = setup(ctx, 'balloon', 9000);
      const g = grid(ctx.pool.length, 10, 10, W - 20, H - 40, 0.95);
      labelVars(field, g.size, g.cellW * 0.96);
      const bw = g.size * 0.62;
      const items = ctx.pool.map((s, i) => {
        const el = addItem(field, g.cells[i].x, g.cells[i].y, bw, bw * 1.5, sprite('balloon', i), s.name, 'balloon');
        const spr = el.querySelector('.spr');
        spr.style.transformOrigin = '50% 100%';
        gsap.to(spr, { rotation: rand(-7, 7), y: rand(-10, -4), duration: rand(1.2, 2), repeat: -1, yoyo: true, ease: 'sine.inOut', delay: rand(0, 1) });
        return el;
      });
      const winIdx = ctx.pool.indexOf(ctx.winner);
      if (ctx.preview) return;
      // Bóng bay từ dưới lên
      items.forEach((it) => gsap.from(it, { top: H + bw * 2, duration: T(1.3), delay: T(rand(0, 0.5)), ease: 'power1.out' }));
      await wait(ms(1.8));
      const ds = clamp(g.size * 0.6, 50, 110);
      const order = shuffle(items.map((_, i) => i).filter((i) => i !== winIdx));
      const parts = elimSchedule(order.length);
      const total = (ctx.duration / 1000) * 0.72;
      for (let k = 0; k < order.length && alive(); k++) {
        const it = items[order[k]];
        const c = pos(it);
        const target = { x: c.x, y: c.y - bw * 0.35 };
        const from = { x: rand(0, W), y: H + 30 };
        const dart = addActor(field, 'dart', ds, ds * 0.3, from.x, from.y, 'dart');
        dart.style.zIndex = 60;
        const dSpr = dart.querySelector('.spr');
        const step = total * parts[k];
        const travel = Math.min(step * 0.6, 0.35);
        const d = { t: 0 };
        const mid = { x: (from.x + target.x) / 2, y: Math.min(from.y, target.y) - 80 };
        await gsap.to(d, {
          t: 1, duration: travel, ease: 'none', onUpdate() {
            const t = d.t, u = 1 - t;
            const x = u * u * from.x + 2 * u * t * mid.x + t * t * target.x;
            const y = u * u * from.y + 2 * u * t * mid.y + t * t * target.y;
            const dx = 2 * u * (mid.x - from.x) + 2 * t * (target.x - mid.x);
            const dy = 2 * u * (mid.y - from.y) + 2 * t * (target.y - mid.y);
            dart.style.left = x + 'px'; dart.style.top = y + 'px';
            dSpr.style.transform = `rotate(${Math.atan2(dy, dx) * 180 / Math.PI}deg)`;
          },
        });
        dart.remove();
        // Nổ
        const spr = it.querySelector('.spr');
        gsap.killTweensOf(spr);
        gsap.to(spr, { scale: 1.35, duration: 0.06, onComplete: () => it.classList.add('popped') });
        gsap.to(it.querySelector('.label'), { y: H, rotation: rand(-40, 40), opacity: 0, duration: 1.2, ease: 'power2.in' });
        burst(field, target.x, target.y, 'shard', 10, [COLORS[order[k] % COLORS.length], '#ffffff'], g.size * 0.6);
        if (step > 0.25) popText(field, target.x, target.y - bw * 0.4, 'BÙM!', 'boom-text');
        ctx.sfx.pop();
        // Sóng xung kích đẩy các quả bên cạnh
        items.forEach((o) => {
          if (o === it || o.classList.contains('popped')) return;
          const p = pos(o), dist = Math.hypot(p.x - c.x, p.y - c.y) || 1;
          if (dist > g.size * 2.2) return;
          const f = (1 - dist / (g.size * 2.2)) * 24;
          gsap.fromTo(o.querySelector('.label'), { x: ((p.x - c.x) / dist) * f }, { x: 0, duration: 0.8, ease: 'elastic.out(1,0.4)' });
        });
        await wait((step - travel) * 1000);
      }
      const win = items[winIdx];
      gsap.to(win, { left: W / 2, top: H / 2, duration: 1, ease: 'power2.inOut' });
      markWinner(win, 1.8);
      await wait(1100);
    },
  };

  // ---------- 6. Đua vịt: nhấp nhô, cố sức bơi, lặn rồi trồi lên ----------
  THEMES.duck = {
    name: 'Đua vịt', icon: '🦆', cap: 8,
    lead: 'Về đích đầu tiên là',
    async run(ctx) {
      const { field, W, H, alive } = setup(ctx, 'duck', 8000);
      const n = ctx.pool.length;
      const laneH = H / n;
      const nameW = Math.min(W * 0.24, 280);
      const finishX = W - 50;
      const ds = clamp(laneH * 1.05, 30, 130);
      const startX = nameW + ds * 0.3;
      field.style.setProperty('--label-size', Math.round(clamp(laneH * 0.36, 14, 28)) + 'px');
      const fin = document.createElement('div');
      fin.className = 'finish';
      fin.style.left = finishX + 'px';
      field.append(fin);
      const T = ctx.duration;
      const winIdx = ctx.pool.indexOf(ctx.winner);
      const FACES = ['😤', '💦', '😵‍💫', '🔥', '😠', '💨'];
      const racers = ctx.pool.map((s, i) => {
        const lane = document.createElement('div');
        lane.className = 'lane';
        lane.style.top = i * laneH + 'px';
        lane.style.height = laneH + 'px';
        lane.innerHTML = `<span class="label" style="position:absolute;left:8px;top:50%;transform:translateY(-50%);max-width:${nameW - 16}px">${esc(s.name)}</span>`;
        field.append(lane);
        const d = document.createElement('div');
        d.className = 'duck';
        d.style.left = startX + 'px';
        d.style.top = (i + 0.5) * laneH + 'px';
        d.style.zIndex = 3 + i;
        d.innerHTML = `<span class="bob"><span class="spr" style="width:${ds}px;height:${ds}px">${sprite('duck', i)}</span></span><span class="water" style="width:${ds * 1.2}px"></span>`;
        field.append(d);
        const bob = d.querySelector('.bob');
        gsap.to(bob, { y: -ds * rand(0.06, 0.12), rotation: rand(-8, -3), duration: rand(0.22, 0.38), repeat: -1, yoyo: true, ease: 'sine.inOut' });
        return {
          el: d, bob, lane, i,
          F: i === winIdx ? T : T * rand(1.05, 1.35),
          a: rand(0.03, 0.06), k: rand(1, 2.2), ph: rand(0, Math.PI * 2),
          nextFx: rand(300, 1200), diving: false, lastX: startX,
        };
      });
      if (ctx.preview) return;
      const span = finishX - startX - ds * 0.5;
      const emote = (r, text) => {
        const e = document.createElement('div');
        e.className = 'emote';
        e.textContent = text;
        e.style.fontSize = ds * 0.5 + 'px';
        r.el.append(e);
        gsap.timeline({ onComplete: () => e.remove() })
          .fromTo(e, { scale: 0, y: 0 }, { scale: 1, y: -ds * 0.3, duration: 0.2, ease: 'back.out(3)' })
          .to(e, { opacity: 0, y: -ds * 0.6, duration: 0.4 }, '+=0.35');
      };
      const splash = (r, count) => {
        const x = parseFloat(r.el.style.left), y = parseFloat(r.el.style.top);
        burst(field, x - ds * 0.3, y + ds * 0.3, 'drop', count, ['#e8f8ff', '#9fdcff', '#ffffff'], ds * 0.5, true);
      };
      const dive = (r) => {
        r.diving = true;
        gsap.killTweensOf(r.bob);
        gsap.timeline({ onComplete: () => { r.diving = false; } })
          .to(r.bob, { y: ds * 0.55, rotation: 25, duration: 0.25, ease: 'power1.in' })
          .to(r.bob, { y: -ds * 0.3, rotation: -15, duration: 0.3, ease: 'back.out(2)', delay: 0.25 })
          .add(() => splash(r, 6))
          .to(r.bob, { y: 0, rotation: -5, duration: 0.2 })
          .add(() => gsap.to(r.bob, { y: -ds * 0.1, rotation: -8, duration: 0.3, repeat: -1, yoyo: true, ease: 'sine.inOut' }));
      };
      const t0 = performance.now();
      let lastTick = 0, coolShown = false;
      await new Promise((resolve) => {
        function frame(now) {
          if (!alive()) { resolve(); return; }
          const t = now - t0;
          let leader = null, best = -1;
          for (const r of racers) {
            const p = Math.min(1, t / r.F);
            const wob = r.a * Math.sin(2 * Math.PI * r.k * p + r.ph) * p * (1 - p) * 4;
            const x = startX + span * clamp(p + wob, 0, 1);
            r.el.style.left = x + 'px';
            if (x > best) { best = x; leader = r; }
            const speed = x - r.lastX;
            r.lastX = x;
            if (speed > 0.6 && Math.random() < 0.15) splash(r, 1);   // bọt nước phía sau
            if (t > r.nextFx && t < T * 0.88) {
              r.nextFx = t + rand(700, 1800);
              if (r.i !== winIdx && !r.diving && Math.random() < 0.3) dive(r);
              else emote(r, FACES[Math.floor(Math.random() * FACES.length)]);
            }
          }
          if (t - lastTick > 300) { ctx.sfx.tick(500 + Math.random() * 200); lastTick = t; }
          if (t > T * 0.7 && leader && !coolShown) { coolShown = true; emote(leader, '😎'); }
          if (t < T) requestAnimationFrame(frame); else resolve();
        }
        requestAnimationFrame(frame);
      });
      const win = racers[winIdx];
      win.el.classList.add('win');
      win.lane.querySelector('.label').classList.add('win-label');
      gsap.killTweensOf(win.bob);
      gsap.timeline().to(win.bob, { y: -ds * 0.7, rotation: -20, duration: 0.25, ease: 'power2.out' }).to(win.bob, { y: 0, rotation: 0, duration: 0.5, ease: 'bounce.out' });
      splash(win, 10);
      emote(win, '🏆');
      ctx.sfx.bang();
      await wait(900);
    },
  };

  window.THEMES = THEMES;
  window.ThemeUtils = { shuffle, wait, esc };
})();
