/* Sáu chủ đề màn chơi.
 * Mỗi chủ đề có: name, icon, lead (câu dẫn ở màn công bố), cap (số em tối đa hiện cùng lúc),
 * và run(ctx) trả về Promise khi màn chơi xong.
 * ctx = { stage, pool: [{id,name}], winner: {id,name}, duration (ms), sfx }
 */
(function () {
  const { sprite, assetUrl, hasAsset } = window.Sprites;

  const wait = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));
  const rand = (a, b) => a + Math.random() * (b - a);
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /** Dọn sân, gắn lớp chủ đề, vẽ nền. */
  function setup(ctx, key) {
    const { stage } = ctx;
    stage.querySelectorAll('.bg, .field, .flash').forEach((n) => n.remove());
    stage.className = 'stage t-' + key;
    const bg = document.createElement('div');
    bg.className = 'bg';
    const bgUrl = assetUrl('bg_' + key);
    if (bgUrl) bg.innerHTML = `<img src="${bgUrl}" alt="">`;
    const field = document.createElement('div');
    field.className = 'field';
    stage.append(bg, field);
    return { field, W: stage.clientWidth, H: stage.clientHeight };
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
      const inRow = r === rows - 1 ? n - r * cols : cols; // căn giữa hàng cuối
      const c = i % cols;
      const offset = (cols - inRow) * cellW / 2;
      cells.push({ x: x0 + offset + cellW * (c + 0.5), y: y0 + cellH * (r + 0.5) });
    }
    return { cells, cellW, cellH, size: Math.min(cellW, cellH * ratio) };
  }

  function labelSize(cell) { return Math.round(Math.max(14, Math.min(30, cell * 0.15))); }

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
    el.innerHTML = `<span class="spr" style="display:block;width:100%;height:100%">${sprite(key)}</span>`;
    field.append(el);
    return el;
  }

  function moveTo(el, x, y, ms, ease) {
    el.style.transition = `left ${ms}ms ${ease || 'ease-in-out'}, top ${ms}ms ${ease || 'ease-in-out'}`;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
  }

  function center(el) {
    return { x: parseFloat(el.style.left), y: parseFloat(el.style.top) };
  }

  /** Mảnh vụn bay ra (khói, lá, mảnh bóng). */
  function burst(field, x, y, cls, count, colors, spread) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'puff ' + cls;
      p.style.left = x + 'px';
      p.style.top = y + 'px';
      if (colors) p.style.background = colors[i % colors.length];
      field.append(p);
      const a = rand(0, Math.PI * 2), d = rand(spread * 0.4, spread);
      p.animate([
        { transform: 'translate(-50%,-50%) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + spread * 0.5}px)) rotate(${rand(-360, 360)}deg)`, opacity: 0 },
      ], { duration: rand(500, 900), easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
      setTimeout(() => p.remove(), 1000);
    }
  }

  /** Thời gian giữa các lần loại: đều đều, chậm lại ở vài lần cuối cho hồi hộp. */
  function elimSchedule(m, total) {
    const w = Array.from({ length: m }, (_, i) => {
      const fromEnd = m - 1 - i;
      if (fromEnd === 0) return 6;
      if (fromEnd === 1) return 4;
      if (fromEnd === 2) return 2.5;
      return i < 2 ? 2 : 1;
    });
    const sum = w.reduce((a, b) => a + b, 0) || 1;
    return w.map((x) => (x / sum) * total * 0.9);
  }

  /** Các bước nhảy: nhanh lúc đầu, chậm dần về cuối. */
  function hopSchedule(total) {
    const k = Math.max(8, Math.min(36, Math.round(total / 220)));
    const x = total / (3 * k);
    return Array.from({ length: k }, (_, i) => x + 6 * x * Math.pow(i / k, 2));
  }

  /** Chuỗi chỉ số để nhảy qua, kết thúc ở ô của em được gọi. */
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

  function angleDeg(from, to) {
    return Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI;
  }

  // ===================================================================
  const THEMES = {};

  // ---------- 1. Nến ma ----------
  THEMES.candle = {
    name: 'Nến ma', icon: '🕯️', cap: 24,
    lead: 'Ngọn nến cuối cùng còn sáng là của',
    async run(ctx) {
      const { field, W, H } = setup(ctx, 'candle');
      const g = grid(ctx.pool.length, 10, 30, W - 20, H - 40, 1.0);
      field.style.setProperty('--label-size', labelSize(g.size) + 'px');
      field.style.setProperty('--label-w', g.cellW * 0.96 + 'px');
      const sw = g.size * 0.42, sh = g.size * 0.75;
      const items = ctx.pool.map((s, i) => addItem(field, g.cells[i].x, g.cells[i].y, sw, sh, sprite('candle', i), s.name));
      const winIdx = ctx.pool.indexOf(ctx.winner);
      const gs = Math.max(70, Math.min(180, g.size * 0.8));
      const ghost = addActor(field, 'ghost', gs, gs * 1.1, g.cells[0].x, Math.max(gs * 0.6, g.cells[0].y - g.size * 0.6), 'ghost-float');
      if (ctx.preview) return;
      const order = shuffle(items.map((_, i) => i).filter((i) => i !== winIdx));
      const delays = elimSchedule(order.length, ctx.duration);
      await wait(150);
      for (let k = 0; k < order.length; k++) {
        const it = items[order[k]];
        const c = center(it);
        const travel = Math.min(delays[k] * 0.6, 450);
        moveTo(ghost, c.x + g.size * 0.25, c.y - sh * 0.45, travel);
        await wait(travel);
        it.classList.add('out');
        burst(field, c.x, c.y - sh * 0.45, 'smoke', 2, null, 20);
        ctx.sfx.whoosh();
        await wait(delays[k] - travel);
      }
      const win = items[winIdx];
      win.classList.add('win');
      win.style.transform = 'translate(-50%,-50%) scale(1.35)';
      moveTo(ghost, W + gs, -gs, 900, 'ease-in');
      await wait(900);
    },
  };

  // ---------- 2. Vũ trụ ----------
  THEMES.space = {
    name: 'Vũ trụ', icon: '🚀', cap: 20,
    lead: 'Phi thuyền đáp xuống hành tinh của',
    async run(ctx) {
      const { field, W, H } = setup(ctx, 'space');
      const g = grid(ctx.pool.length, 10, 20, W - 20, H - 30, 1.35);
      field.style.setProperty('--label-size', labelSize(g.size) + 'px');
      field.style.setProperty('--label-w', g.cellW * 0.96 + 'px');
      const ps = g.size * 0.6;
      const items = ctx.pool.map((s, i) => {
        const jx = rand(-0.12, 0.12) * g.cellW, jy = rand(-0.08, 0.08) * g.cellH;
        return addItem(field, g.cells[i].x + jx, g.cells[i].y + jy, ps * rand(0.85, 1.1), ps, sprite('planet', i), s.name);
      });
      const winIdx = ctx.pool.indexOf(ctx.winner);
      const rs = Math.max(50, Math.min(120, g.size * 0.45));
      const rocket = addActor(field, 'rocket', rs, rs, W / 2, H + rs);
      const rocketSpr = rocket.firstElementChild;
      const offset = hasAsset('rocket') ? 0 : 45; // hình tạm có mũi chỉ chéo lên phải
      if (ctx.preview) return;
      const delays = hopSchedule(ctx.duration);
      const seq = hopTargets(items.length, delays.length, winIdx);
      let prev = null, pos = { x: W / 2, y: H + rs };
      for (let k = 0; k < seq.length; k++) {
        const it = items[seq[k]];
        const c = center(it);
        const target = { x: c.x, y: c.y - ps * 0.55 };
        rocketSpr.style.transform = `rotate(${angleDeg(pos, target) + offset}deg)`;
        const travel = delays[k] * 0.8;
        moveTo(rocket, target.x, target.y, travel);
        pos = target;
        await wait(travel);
        if (prev) prev.classList.remove('active');
        it.classList.add('active');
        prev = it;
        ctx.sfx.tick(400 + k * 15);
        await wait(delays[k] - travel);
      }
      prev.classList.remove('active');
      items[winIdx].classList.add('win');
      rocketSpr.style.transition = 'transform .4s';
      rocketSpr.style.transform = `rotate(${hasAsset('rocket') ? -90 : -45}deg)`;
      items.forEach((it, i) => { if (i !== winIdx) it.classList.add('out'); });
      await wait(800);
    },
  };

  // ---------- 3. Thợ săn ----------
  THEMES.hunter = {
    name: 'Thợ săn', icon: '🎯', cap: 20,
    lead: 'Thợ săn tìm thấy',
    async run(ctx) {
      const { field, W, H } = setup(ctx, 'hunter');
      const hs = Math.min(H * 0.45, Math.max(W * 0.16, 110));
      addActor(field, 'hunter', hs * 0.86, hs, hs * 0.5, H - hs * 0.55);
      const left = hs + 10;
      const g = grid(ctx.pool.length, left, H * 0.2, W - left - 10, H * 0.78, 1.2);
      field.style.setProperty('--label-size', labelSize(g.size) + 'px');
      field.style.setProperty('--label-w', g.cellW * 0.96 + 'px');
      const bw = g.size * 0.75;
      const items = ctx.pool.map((s, i) => addItem(field, g.cells[i].x, g.cells[i].y, bw, bw * 0.75, sprite('bush', i), s.name));
      const winIdx = ctx.pool.indexOf(ctx.winner);
      const cs = Math.max(50, Math.min(110, g.size * 0.5));
      const cross = addActor(field, 'crosshair', cs, cs, W / 2, H * 0.15, 'crosshair');
      if (ctx.preview) return;
      const delays = hopSchedule(ctx.duration);
      const seq = hopTargets(items.length, delays.length, winIdx);
      for (let k = 0; k < seq.length; k++) {
        const it = items[seq[k]];
        const c = center(it);
        const travel = delays[k] * 0.7;
        moveTo(cross, c.x, c.y - bw * 0.2, travel, 'ease-out');
        await wait(travel);
        it.classList.remove('active');
        void it.offsetWidth; // chạy lại hiệu ứng rung
        it.classList.add('active');
        ctx.sfx.tick(300 + k * 10);
        await wait(delays[k] - travel);
      }
      await wait(300);
      const flash = document.createElement('div');
      flash.className = 'flash';
      ctx.stage.append(flash);
      setTimeout(() => flash.remove(), 400);
      ctx.sfx.bang();
      const win = items[winIdx];
      const c = center(win);
      burst(field, c.x, c.y - bw * 0.2, 'leaf', 16, ['#2f7d1f', '#4bb33f', '#79d36b'], g.size * 0.9);
      win.classList.add('win');
      win.style.transform = 'translate(-50%,-50%) scale(1.3)';
      items.forEach((it, i) => { if (i !== winIdx) it.classList.add('out'); });
      await wait(900);
    },
  };

  // ---------- 4. Gắp thú ----------
  THEMES.claw = {
    name: 'Gắp thú', icon: '🧸', cap: 18,
    lead: 'Móc gắp đã gắp trúng',
    async run(ctx) {
      const { field } = setup(ctx, 'claw');
      const machine = document.createElement('div');
      machine.className = 'machine';
      machine.style.overflow = 'hidden';
      machine.innerHTML = '<div class="rail"></div><div class="chute"></div>';
      field.append(machine);
      const W = machine.clientWidth, H = machine.clientHeight;
      const chuteW = W * 0.18;
      const g = grid(ctx.pool.length, chuteW + 10, H * 0.42, W - chuteW - 20, H * 0.56, 1.05);
      machine.style.setProperty('--label-size', labelSize(g.size) + 'px');
      machine.style.setProperty('--label-w', g.cellW * 0.96 + 'px');
      const ts = g.size * 0.62;
      const items = ctx.pool.map((s, i) => addItem(machine, g.cells[i].x, g.cells[i].y, ts, ts, sprite('toy', i), s.name));
      const winIdx = ctx.pool.indexOf(ctx.winner);
      const cw = Math.max(60, Math.min(130, ts * 1.1));
      const claw = addActor(machine, 'claw', cw, cw, W / 2, 12, 'claw');
      claw.insertAdjacentHTML('afterbegin', '<div class="claw-rope"></div>');
      const spr = claw.querySelector('.spr');
      spr.style.transition = 'transform .25s';
      if (ctx.preview) return;
      const T = ctx.duration;
      // Đi qua đi lại
      const wanders = Math.max(2, Math.round(T / 1400));
      for (let i = 0; i < wanders; i++) {
        const ms = (T * 0.45) / wanders;
        moveTo(claw, rand(chuteW + cw / 2, W - cw / 2), 12, ms);
        ctx.sfx.tick(250);
        await wait(ms);
      }
      const win = items[winIdx];
      const wc = center(win);
      let ms = T * 0.15;
      moveTo(claw, wc.x, 12, ms);
      await wait(ms + 150);
      // Thả xuống
      ms = T * 0.12;
      const downY = wc.y - ts * 0.5 - cw * 0.55;
      moveTo(claw, wc.x, downY, ms, 'ease-in');
      ctx.sfx.whoosh();
      await wait(ms);
      spr.style.transform = 'scaleX(.7)';
      await wait(300);
      // Kéo lên cùng thú bông
      win.classList.add('win');
      ms = T * 0.1;
      const lift = (x, y, d) => {
        moveTo(claw, x, y, d);
        moveTo(win, x, y + cw * 0.55 + ts * 0.5, d);
      };
      lift(wc.x, 12, ms);
      await wait(ms);
      ms = T * 0.1;
      lift(chuteW / 2 + 6, 12, ms);
      await wait(ms);
      spr.style.transform = 'scaleX(1)';
      moveTo(win, chuteW / 2 + 6, H - ts * 1.1, 450, 'ease-in');
      await wait(450);
      ctx.sfx.pop();
      win.style.transform = 'translate(-50%,-50%) scale(1.25)';
      items.forEach((it, i) => { if (i !== winIdx) it.classList.add('out'); });
      await wait(500);
    },
  };

  // ---------- 5. Bóng bay ----------
  THEMES.balloon = {
    name: 'Bóng bay', icon: '🎈', cap: 24,
    lead: 'Quả bóng cuối cùng là của',
    async run(ctx) {
      const { field, W, H } = setup(ctx, 'balloon');
      const g = grid(ctx.pool.length, 10, 10, W - 20, H - 40, 0.95);
      field.style.setProperty('--label-size', labelSize(g.size) + 'px');
      field.style.setProperty('--label-w', g.cellW * 0.96 + 'px');
      const bw = g.size * 0.48;
      const items = ctx.pool.map((s, i) => addItem(field, g.cells[i].x, g.cells[i].y, bw, bw * 1.6, sprite('balloon', i), s.name));
      const winIdx = ctx.pool.indexOf(ctx.winner);
      const ds = Math.max(50, Math.min(110, g.size * 0.6));
      const dart = addActor(field, 'dart', ds, ds * 0.3, W / 2, H + 40);
      const dspr = dart.firstElementChild;
      if (ctx.preview) return;
      const order = shuffle(items.map((_, i) => i).filter((i) => i !== winIdx));
      const delays = elimSchedule(order.length, ctx.duration);
      await wait(150);
      for (let k = 0; k < order.length; k++) {
        const it = items[order[k]];
        const c = center(it);
        const target = { x: c.x, y: c.y - bw * 0.3 };
        const from = { x: rand(0, W), y: H + 30 };
        dart.style.transition = 'none';
        dart.style.left = from.x + 'px';
        dart.style.top = from.y + 'px';
        dspr.style.transform = `rotate(${angleDeg(from, target)}deg)`;
        void dart.offsetWidth;
        const travel = Math.min(delays[k] * 0.5, 280);
        moveTo(dart, target.x, target.y, travel, 'linear');
        await wait(travel);
        it.classList.add('popped');
        burst(field, target.x, target.y, 'shard', 8, [window.Sprites.COLORS[order[k] % 10]], g.size * 0.5);
        ctx.sfx.pop();
        await wait(delays[k] - travel);
      }
      dart.style.display = 'none';
      const win = items[winIdx];
      win.classList.add('win');
      win.style.left = W / 2 + 'px';
      win.style.top = H / 2 + 'px';
      await wait(1100);
    },
  };

  // ---------- 6. Đua vịt ----------
  THEMES.duck = {
    name: 'Đua vịt', icon: '🦆', cap: 10,
    lead: 'Về đích đầu tiên là',
    async run(ctx) {
      const { field, W, H } = setup(ctx, 'duck');
      const n = ctx.pool.length;
      const laneH = H / n;
      const nameW = Math.min(W * 0.24, 280);
      const finishX = W - 50;
      const ds = Math.max(28, Math.min(90, laneH * 0.8));
      const startX = nameW + ds + 10;
      field.style.setProperty('--label-size', Math.round(Math.max(14, Math.min(28, laneH * 0.38))) + 'px');
      const fin = document.createElement('div');
      fin.className = 'finish';
      fin.style.left = finishX + 'px';
      field.append(fin);
      const T = ctx.duration;
      const winIdx = ctx.pool.indexOf(ctx.winner);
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
        d.innerHTML = `<span class="spr" style="width:${ds * 1.3}px;height:${ds}px">${sprite('duck', i)}</span>`;
        field.append(d);
        return {
          el: d, lane,
          F: i === winIdx ? T : T * rand(1.05, 1.35),
          a: rand(0.03, 0.06), k: rand(1, 2.2), ph: rand(0, Math.PI * 2),
        };
      });
      if (ctx.preview) return;
      const span = finishX - startX + ds * 1.3;
      const t0 = performance.now();
      let lastTick = 0;
      await new Promise((resolve) => {
        function frame(now) {
          const t = now - t0;
          for (const r of racers) {
            const p = Math.min(1, t / r.F);
            const wob = r.a * Math.sin(2 * Math.PI * r.k * p + r.ph) * p * (1 - p) * 4;
            r.el.style.left = startX + span * Math.min(1, Math.max(0, p + wob)) + 'px';
          }
          if (t - lastTick > 300) { ctx.sfx.tick(500 + Math.random() * 200); lastTick = t; }
          if (t < T) requestAnimationFrame(frame); else resolve();
        }
        requestAnimationFrame(frame);
      });
      racers[winIdx].el.classList.add('win');
      racers[winIdx].lane.querySelector('.label').style.cssText += ';background:var(--accent);color:var(--accent-ink);text-shadow:none';
      ctx.sfx.bang();
      await wait(800);
    },
  };

  window.THEMES = THEMES;
  window.ThemeUtils = { shuffle, wait, esc };
})();
