/* Phần chạy chung: danh sách lớp, nhập Excel, không gọi lại, chỉ định bí mật, âm thanh, công bố. */
(function () {
  const $ = (id) => document.getElementById(id);
  const { shuffle, esc } = window.ThemeUtils;
  const THEMES = window.THEMES;
  const THEME_KEYS = Object.keys(THEMES);
  const THEME_HOTKEYS = '1234567890-=';
  const STORE_KEY = 'goiten.state.v1';
  const params = new URLSearchParams(location.search);
  const FAST = params.has('fast'); // dùng khi kiểm thử tự động

  // ---------------- Trạng thái ----------------
  const state = Object.assign({
    students: [],   // [{id, name}]
    nextId: 1,
    called: [],     // id theo thứ tự đã gọi
    secret: [],     // id sẽ được gọi ở các lượt tới
    theme: 'candle',
    duration: 10,
    noRepeat: true,
    mix: false,     // mỗi lượt tự đổi sang trò khác
    sound: true,
  }, load());
  if (!THEMES[state.theme]) state.theme = 'candle';
  let running = false;

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* bộ nhớ đầy */ }
  }
  const byId = (id) => state.students.find((s) => s.id === id);

  // ---------------- Âm thanh ----------------
  let actx = null;
  function tone(freq, dur, type, vol, slideTo) {
    if (!state.sound || FAST) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, actx.currentTime);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, actx.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.15, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.connect(g).connect(actx.destination);
      o.start();
      o.stop(actx.currentTime + dur);
    } catch (e) { /* trình duyệt không hỗ trợ */ }
  }
  function noise(dur, vol) {
    if (!state.sound || FAST) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const len = Math.floor(actx.sampleRate * dur);
      const buf = actx.createBuffer(1, len, actx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = actx.createBufferSource(), g = actx.createGain();
      g.gain.value = vol;
      src.buffer = buf;
      src.connect(g).connect(actx.destination);
      src.start();
    } catch (e) { /* bỏ qua */ }
  }
  const sfx = {
    tick: (f) => tone(f || 600, 0.05, 'square', 0.05),
    whoosh: () => tone(500, 0.25, 'sine', 0.08, 120),
    pop: () => noise(0.12, 0.4),
    bang: () => { noise(0.35, 0.7); tone(120, 0.3, 'sawtooth', 0.1, 40); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.15), i * 120)),
  };

  // ---------------- Danh sách lớp ----------------
  function cleanName(s) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  }

  function setStudents(names) {
    const old = new Map(state.students.map((s) => [s.name, s.id]));
    const used = new Set();
    state.students = names.map((name) => {
      let id = old.get(name);
      if (id == null || used.has(id)) id = state.nextId++;
      used.add(id);
      return { id, name };
    });
    const ids = new Set(state.students.map((s) => s.id));
    state.called = state.called.filter((id) => ids.has(id));
    state.secret = state.secret.filter((id) => ids.has(id));
    save();
    render();
  }

  function parseText(text) {
    return text.split(/\r?\n/).map((l) => cleanName(l.replace(/^\s*\d+[.)\-\s]+/, ''))).filter(Boolean);
  }

  /** Lấy tên học sinh từ bảng (mảng các hàng). */
  function namesFromRows(rows) {
    rows = rows.map((r) => (r || []).map((c) => cleanName(c)));
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    // 1. Tìm hàng tiêu đề trong 15 hàng đầu
    for (let r = 0; r < Math.min(rows.length, 15); r++) {
      const h = rows[r].map(norm);
      let full = h.findIndex((c) => /^(ho (va )?ten|ho ten hoc sinh|ten hoc sinh|hoc sinh|full ?name|name|student)/.test(c));
      if (full < 0) full = h.findIndex((c) => /ho.*ten/.test(c));
      const ho = h.findIndex((c) => /^ho( va ten dem| dem| va dem)?$/.test(c) || c === 'ho va ten dem');
      const ten = h.findIndex((c, i) => i !== ho && /^ten$/.test(c));
      if (ho >= 0 && ten >= 0) {
        return rows.slice(r + 1).map((row) => cleanName((row[ho] || '') + ' ' + (row[ten] || ''))).filter(isName);
      }
      if (full >= 0) {
        const out = rows.slice(r + 1).map((row) => row[full]);
        // "Họ và tên" gộp ô, phần tên nằm ở cột kế bên
        const next = rows.slice(r + 1).map((row) => row[full + 1] || '');
        const splitCols = out.filter(Boolean).length && out.every((v, i) => !v || (next[i] && /^\S+$/.test(next[i]) && h[full + 1] === ''));
        return (splitCols ? out.map((v, i) => cleanName(v + ' ' + next[i])) : out).filter(isName);
      }
    }
    // 2. Không có tiêu đề: chọn cột có nhiều chữ nhất
    const cols = Math.max(0, ...rows.map((r) => r.length));
    let bestCol = 0, bestScore = -1;
    for (let c = 0; c < cols; c++) {
      const score = rows.filter((r) => isName(r[c])).length;
      if (score > bestScore) { bestScore = score; bestCol = c; }
    }
    return rows.map((r) => r[bestCol]).filter(isName);
  }

  function isName(v) {
    return !!v && /\p{L}/u.test(v) && !/^\d/.test(v) && v.length <= 60;
  }

  async function importFile(file) {
    const msg = $('importMsg');
    try {
      let names;
      if (/\.(txt)$/i.test(file.name)) {
        names = parseText(await file.text());
      } else {
        if (!window.XLSX) throw new Error('Thiếu thư viện đọc Excel');
        const wb = window.XLSX.read(await file.arrayBuffer(), { type: 'array' });
        names = [];
        for (const sn of wb.SheetNames) {
          const rows = window.XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '', raw: false });
          names = namesFromRows(rows);
          if (names.length) break;
        }
      }
      if (!names.length) {
        msg.textContent = 'Không tìm thấy tên nào trong file. Anh/chị kiểm tra lại cột "Họ và tên".';
        return;
      }
      $('namesInput').value = names.join('\n');
      setStudents(names);
      msg.textContent = `Đã nhập ${names.length} học sinh từ "${file.name}".`;
      toast(`Đã nhập ${names.length} học sinh`);
    } catch (e) {
      msg.textContent = 'Không đọc được file: ' + e.message;
    }
  }

  // ---------------- File mẫu ----------------
  const SAMPLE_ROWS = [
    ['STT', 'Họ và tên', 'Ghi chú'],
    ...['Nguyễn Văn An', 'Trần Thị Bình', 'Lê Hoàng Cường', 'Phạm Minh Dũng', 'Võ Thị Hà',
      'Đặng Quốc Huy', 'Bùi Thu Lan', 'Hồ Gia Bảo', 'Ngô Mai Anh', 'Dương Khánh Linh'].map((n, i) => [i + 1, n, '']),
  ];
  function downloadBlob(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function downloadSample(type) {
    if (type === 'csv') {
      const csv = SAMPLE_ROWS.map((r) => r.map((c) => /[",\n]/.test(String(c)) ? '"' + String(c).replace(/"/g, '""') + '"' : c).join(',')).join('\r\n');
      downloadBlob(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), 'danh-sach-lop-mau.csv');
    } else {
      const ws = window.XLSX.utils.aoa_to_sheet(SAMPLE_ROWS);
      ws['!cols'] = [{ wch: 6 }, { wch: 28 }, { wch: 20 }];
      const wb = window.XLSX.utils.book_new();
      window.XLSX.utils.book_append_sheet(wb, ws, 'Danh sach');
      const data = window.XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      downloadBlob(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'danh-sach-lop-mau.xlsx');
    }
    toast('Đã tải file mẫu. Điền tên vào cột "Họ và tên" rồi bấm Nhập file Excel.');
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sample]');
    if (b) downloadSample(b.dataset.sample);
  });

  // ---------------- Gọi tên ----------------
  function available() {
    const called = new Set(state.called);
    return state.noRepeat ? state.students.filter((s) => !called.has(s.id)) : state.students.slice();
  }

  function chooseWinner() {
    while (state.secret.length) {
      const s = byId(state.secret.shift());
      if (s) return s;
    }
    const pool = available();
    return pool[Math.floor(Math.random() * pool.length)];
  }

  let firstMix = true;   // lượt đầu chơi đúng trò đang hiện trên sân
  async function go() {
    if (running || !state.students.length) return;
    hideReveal();
    if (state.noRepeat && !available().length && !state.secret.length) {
      state.called = [];
      toast('Đã gọi hết lớp. Bắt đầu vòng mới!');
    }
    if (state.mix && !firstMix) {
      const others = THEME_KEYS.filter((k) => k !== state.theme);
      state.theme = others[Math.floor(Math.random() * others.length)];
      render();
    }
    firstMix = false;
    running = true;
    $('goBtn').disabled = true;
    const winner = chooseWinner();
    const theme = THEMES[state.theme];
    // Nhóm hiện trên sân: em được gọi + các em còn lại (ngẫu nhiên, tối đa theo chủ đề)
    let others = available().filter((s) => s.id !== winner.id);
    if (others.length < 1) others = state.students.filter((s) => s.id !== winner.id);
    const pool = shuffle([winner, ...shuffle(others).slice(0, theme.cap - 1)]);
    const duration = FAST ? 300 : state.duration * 1000;
    try {
      await theme.run({ stage: $('stage'), pool, winner, duration, sfx, students: state.students.slice(), called: new Set(state.noRepeat ? state.called : []) });
    } catch (e) {
      console.error(e);
    }
    if (!state.called.includes(winner.id) || !state.noRepeat) state.called.push(winner.id);
    save();
    render();
    running = false;
    $('goBtn').disabled = false;
    showReveal(theme.lead, winner.name, theme.icon);
  }

  // ---------------- Màn công bố ----------------
  function showReveal(lead, name, icon) {
    $('revealIcon').textContent = icon || '🎉';
    $('revealLead').textContent = lead;
    $('revealName').textContent = name;
    $('reveal').hidden = false;
    // thu nhỏ chữ cho vừa màn hình khi tên dài
    const nameEl = $('revealName');
    nameEl.style.fontSize = '';
    let size = parseFloat(getComputedStyle(nameEl).fontSize);
    const maxW = window.innerWidth * 0.92;
    while (nameEl.scrollWidth > maxW && size > 30) { size *= 0.92; nameEl.style.fontSize = size + 'px'; }
    $('revealName').style.animation = 'none';
    $('revealIcon').style.animation = 'none';
    void $('revealIcon').offsetWidth;
    $('revealIcon').style.animation = '';
    void $('revealName').offsetWidth;
    $('revealName').style.animation = '';
    sfx.win();
    confetti();
    setTimeout(() => $('againBtn').focus(), 50);
  }
  function hideReveal() { $('reveal').hidden = true; }

  function confetti() {
    if (FAST) return;
    const c = $('confetti'), g = c.getContext('2d');
    c.width = innerWidth; c.height = innerHeight;
    const colors = window.Sprites.COLORS;
    const parts = Array.from({ length: 180 }, () => ({
      x: c.width / 2, y: c.height * 0.45,
      vx: (Math.random() - 0.5) * 22, vy: -Math.random() * 20 - 4,
      r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4,
      col: colors[Math.floor(Math.random() * colors.length)],
    }));
    const t0 = performance.now();
    (function frame(now) {
      g.clearRect(0, 0, c.width, c.height);
      for (const p of parts) {
        p.vy += 0.45; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
        g.save(); g.translate(p.x, p.y); g.rotate(p.a);
        g.fillStyle = p.col; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        g.restore();
      }
      if (now - t0 < 3500 && !$('reveal').hidden) requestAnimationFrame(frame);
      else g.clearRect(0, 0, c.width, c.height);
    })(t0);
  }

  // ---------------- Hiển thị ----------------
  function render() {
    document.body.dataset.theme = state.theme;
    $('themeTabs').querySelectorAll('.theme-tab').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === state.theme)));
    const total = state.students.length;
    const left = state.noRepeat ? available().length : total;
    $('counter').textContent = total ? `Còn ${left}/${total}` : '';
    $('calledCount').textContent = state.called.length;
    $('history').innerHTML = state.called.slice().reverse().map((id) => `<li>${esc((byId(id) || {}).name || '')}</li>`).join('');
    $('history').start = state.called.length;
    $('history').reversed = true;
    $('goBtn').disabled = running || !total;
    $('stageEmpty').hidden = total > 0;
    $('soundBtn').textContent = state.sound ? '🔊' : '🔇';
    $('mixBtn').setAttribute('aria-pressed', String(state.mix));
    $('noRepeat').checked = state.noRepeat;
    $('duration').value = state.duration;
    $('durationVal').textContent = state.duration;
    renderSecret();
  }

  const ICON_SPRITE = { candle: 'ghost', space: 'rocket', hunter: 'hunter', claw: 'toy', balloon: 'balloon', duck: 'duck', dice: 'dice', fish: 'fish', wheel: 'wheel', gold: 'nugget', race: 'marble', xmas: 'gift' };
  function themeIcon(k) {
    const key = ICON_SPRITE[k];
    return window.Sprites.sprite(key) || THEMES[k].icon;
  }
  function renderThemeTabs() {
    $('themeTabs').innerHTML = THEME_KEYS.map((k, i) =>
      `<button class="theme-tab" data-key="${k}" title="Phím ${THEME_HOTKEYS[i]}"><span class="ico">${themeIcon(k)}</span>${THEMES[k].name}</button>`).join('');
  }

  /** Dựng sân chờ (chưa bấm gọi) để giáo viên thấy chủ đề. */
  const SAMPLE = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Huy', 'Lan', 'Minh'].map((name, i) => ({ id: -1 - i, name }));
  function preview() {
    if (running) return;
    const theme = THEMES[state.theme];
    // Chưa có danh sách: vẽ sân với tên mẫu để thấy nhân vật
    const src = state.students.length ? (available().length ? available() : state.students) : SAMPLE;
    const pool = shuffle(src).slice(0, theme.cap);
    const noop = () => {};
    theme.run({ stage: $('stage'), pool, winner: pool[0], duration: 0, preview: true, students: state.students.length ? state.students : SAMPLE, called: new Set(state.called), sfx: { tick: noop, whoosh: noop, pop: noop, bang: noop, win: noop } })
      .catch((e) => console.error(e));
  }

  // ---------------- Bảng bí mật ----------------
  function toggleSecret(force) {
    const el = $('secret');
    el.hidden = force != null ? !force : !el.hidden;
    if (el.hidden && el.contains(document.activeElement)) document.activeElement.blur();
    if (!el.hidden) { $('secretSearch').value = ''; renderSecret(); $('secretSearch').focus(); }
  }
  function renderSecret() {
    if ($('secret').hidden) return;
    $('secretQueue').innerHTML = state.secret.map((id) => `<li data-id="${id}" title="Bấm để bỏ">${esc((byId(id) || {}).name || '')}</li>`).join('');
    const q = $('secretSearch').value.trim().toLowerCase();
    const called = new Set(state.called);
    $('secretList').innerHTML = state.students
      .filter((s) => !state.secret.includes(s.id) && (!q || s.name.toLowerCase().includes(q)))
      .map((s) => `<li data-id="${s.id}" class="${called.has(s.id) ? 'called' : ''}">${esc(s.name)}</li>`).join('');
  }

  // ---------------- Hình nhân vật ----------------
  function renderAssets() {
    const S = window.Sprites;
    $('assetList').innerHTML = Object.entries(S.ASSET_INFO).map(([k, info]) => `
      <div class="asset-item">
        <span class="asset-thumb">${info.bg ? (S.assetUrl(k) ? `<img src="${S.assetUrl(k)}" alt="">` : '🖼️') : S.sprite(k, 0)}</span>
        <span class="asset-name">${info.label}<small>${info.theme} · ${k}</small></span>
        <label class="btn small" for="asset-${k}">Tải</label>
        <input type="file" id="asset-${k}" data-key="${k}" accept="image/*" hidden>
        ${S.hasCustom(k) ? `<button class="btn small" data-reset="${k}" title="Dùng lại hình tạm">↺</button>` : ''}
      </div>`).join('');
  }

  // ---------------- Tiện ích ----------------
  let toastTimer;
  function toast(text) {
    const t = $('toast');
    t.textContent = text;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2200);
  }

  function setTheme(k) {
    if (running || !THEMES[k]) return;
    state.theme = k;
    save();
    render();
    preview();
  }

  function openSettings() {
    $('namesInput').value = state.students.map((s) => s.name).join('\n');
    renderAssets();
    $('settings').hidden = false;
  }

  // ---------------- Sự kiện ----------------
  renderThemeTabs();
  $('themeTabs').addEventListener('click', (e) => {
    const b = e.target.closest('.theme-tab');
    if (b) setTheme(b.dataset.key);
  });
  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  }
  $('fullscreenBtn').addEventListener('click', toggleFullscreen);
  $('goBtn').addEventListener('click', go);
  $('againBtn').addEventListener('click', go);
  $('closeRevealBtn').addEventListener('click', hideReveal);
  $('reveal').addEventListener('click', (e) => { if (e.target === $('reveal') || e.target === $('confetti')) hideReveal(); });
  $('mixBtn').addEventListener('click', () => {
    state.mix = !state.mix;
    save(); render();
    toast(state.mix ? 'Mỗi lượt sẽ tự đổi sang một trò khác' : 'Giữ nguyên trò đang chọn');
  });
  $('soundBtn').addEventListener('click', () => { state.sound = !state.sound; save(); render(); });
  $('settingsBtn').addEventListener('click', openSettings);
  $('openSettingsEmpty').addEventListener('click', openSettings);
  $('closeSettings').addEventListener('click', () => { $('settings').hidden = true; });
  $('settings').addEventListener('click', (e) => { if (e.target === $('settings')) $('settings').hidden = true; });
  $('saveNames').addEventListener('click', () => {
    const names = parseText($('namesInput').value);
    setStudents(names);
    $('importMsg').textContent = `Đã lưu ${names.length} học sinh.`;
    preview();
  });
  $('fileInput').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (f) { await importFile(f); preview(); }
    e.target.value = '';
  });
  $('noRepeat').addEventListener('change', (e) => { state.noRepeat = e.target.checked; save(); render(); });
  $('duration').addEventListener('input', (e) => { state.duration = +e.target.value; save(); $('durationVal').textContent = state.duration; });
  $('newRoundBtn').addEventListener('click', () => {
    if (running) return;
    state.called = [];
    save(); render(); preview();
    toast('Đã bắt đầu vòng mới');
  });
  $('assetList').addEventListener('change', async (e) => {
    const key = e.target.dataset.key;
    const f = e.target.files && e.target.files[0];
    if (!key || !f) return;
    const info = window.Sprites.ASSET_INFO[key];
    const url = await window.Sprites.fileToDataUrl(f, info.bg ? 1600 : 512);
    if (!window.Sprites.setCustom(key, url)) toast('Bộ nhớ trình duyệt đầy, hãy dùng ảnh nhỏ hơn');
    renderAssets(); renderThemeTabs(); render(); preview();
  });
  $('assetList').addEventListener('click', (e) => {
    const key = e.target.dataset && e.target.dataset.reset;
    if (key) { window.Sprites.setCustom(key, null); renderAssets(); renderThemeTabs(); render(); preview(); }
  });

  // Bí mật
  let titleClicks = 0, titleTimer;
  $('title').addEventListener('click', () => {
    titleClicks++;
    clearTimeout(titleTimer);
    titleTimer = setTimeout(() => { titleClicks = 0; }, 600);
    if (titleClicks >= 3) { titleClicks = 0; toggleSecret(); }
  });
  $('closeSecret').addEventListener('click', () => toggleSecret(false));
  $('secretSearch').addEventListener('input', renderSecret);
  $('secretSearch').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const first = $('secretList').querySelector('li');
      if (first) first.click();
    }
  });
  $('secretList').addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    state.secret.push(+li.dataset.id);
    $('secretSearch').value = '';
    save(); renderSecret(); $('secretSearch').focus();
  });
  $('secretQueue').addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    state.secret = state.secret.filter((id) => id !== +li.dataset.id);
    save(); renderSecret();
  });
  $('secretClear').addEventListener('click', () => { state.secret = []; save(); renderSecret(); });

  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox' && e.target.type !== 'range';
    if (e.key === 'Escape') {
      if (!$('secret').hidden) toggleSecret(false);
      else if (!$('settings').hidden) $('settings').hidden = true;
      else hideReveal();
      return;
    }
    if (e.shiftKey && (e.key === 'B' || e.key === 'b') && !(typing && e.target.id !== 'secretSearch')) {
      e.preventDefault();
      toggleSecret();
      return;
    }
    if (typing || !$('settings').hidden) return;
    if (e.code === 'Space' || e.key === 'Enter') {
      if (e.target.tagName === 'BUTTON' && e.key === 'Enter') return;
      e.preventDefault();
      go();
    } else if (THEME_HOTKEYS.includes(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      setTheme(THEME_KEYS[THEME_HOTKEYS.indexOf(e.key)]);
    } else if (e.key === 'f' || e.key === 'F') {
      toggleFullscreen();
    }
  });

  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(preview, 200); });

  render();
  preview();

  // Dùng cho kiểm thử tự động
  window.__goiten = { state, go, namesFromRows, isRunning: () => running };
})();
