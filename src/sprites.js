/* Hình nhân vật.
 * Mỗi hình có một "khóa" (ghost, candle, ...). Nếu có ảnh thật cho khóa đó
 * (tải lên trong Cài đặt, hoặc đặt trong src/assets/ rồi build), trang dùng ảnh thật.
 * Nếu không, trang vẽ hình tạm bằng SVG bên dưới.
 */
(function () {
  const ASSET_INFO = {
    ghost:      { label: 'Bóng ma',        theme: 'Nến ma' },
    candle:     { label: 'Cây nến',        theme: 'Nến ma' },
    bg_candle:  { label: 'Nền nến ma',     theme: 'Nến ma', bg: true },
    rocket:     { label: 'Phi thuyền',     theme: 'Vũ trụ' },
    planet:     { label: 'Hành tinh',      theme: 'Vũ trụ', tint: true },
    bg_space:   { label: 'Nền vũ trụ',     theme: 'Vũ trụ', bg: true },
    hunter:     { label: 'Thợ săn',        theme: 'Thợ săn' },
    bush:       { label: 'Bụi cây',        theme: 'Thợ săn' },
    bg_hunter:  { label: 'Nền khu rừng',   theme: 'Thợ săn', bg: true },
    claw:       { label: 'Móc gắp',        theme: 'Gắp thú' },
    toy:        { label: 'Thú bông',       theme: 'Gắp thú', tint: true },
    bg_claw:    { label: 'Nền máy gắp',    theme: 'Gắp thú', bg: true },
    balloon:    { label: 'Quả bóng bay',   theme: 'Bóng bay', tint: true },
    dart:       { label: 'Phi tiêu',       theme: 'Bóng bay' },
    bg_balloon: { label: 'Nền bầu trời',   theme: 'Bóng bay', bg: true },
    duck:       { label: 'Con vịt',        theme: 'Đua vịt' },
    bg_duck:    { label: 'Nền mặt nước',   theme: 'Đua vịt, Câu cá', bg: true },
    dice:       { label: 'Xúc xắc trống',  theme: 'Xúc xắc' },
    bg_dice:    { label: 'Nền bàn xúc xắc', theme: 'Xúc xắc', bg: true },
    fisher:     { label: 'Người câu cá',   theme: 'Câu cá' },
    fish:       { label: 'Con cá',         theme: 'Câu cá', tint: true },
    bait:       { label: 'Lưỡi câu, mồi',  theme: 'Câu cá' },
    splash:     { label: 'Nước bắn',       theme: 'Câu cá' },
  };

  const COLORS = ['#ff5c7a', '#ffb02e', '#ffe14d', '#5ee07a', '#38c6ff', '#7a7dff', '#c86bff', '#ff7ad9', '#3fe0c5', '#ff8a4c'];

  const SVG = {
    ghost: () => `<svg viewBox="0 0 100 110"><path d="M50 5C25 5 12 25 12 50v52l12-10 13 10 13-10 13 10 13-10 12 10V50C88 25 75 5 50 5z" fill="#f4f1ff" stroke="#b9b0e8" stroke-width="3"/><ellipse cx="37" cy="45" rx="7" ry="10" fill="#2b2250"/><ellipse cx="63" cy="45" rx="7" ry="10" fill="#2b2250"/><ellipse cx="50" cy="68" rx="9" ry="7" fill="#2b2250"/></svg>`,
    candle: () => `<svg viewBox="0 0 60 120"><g class="flame"><ellipse cx="30" cy="24" rx="16" ry="20" fill="#ffb300" opacity=".35"/><path d="M30 6c8 12 12 18 12 24a12 12 0 0 1-24 0c0-6 4-12 12-24z" fill="#ffcc33"/><path d="M30 18c4 6 6 9 6 13a6 6 0 0 1-12 0c0-4 2-7 6-13z" fill="#fff6c4"/></g><rect x="28.5" y="38" width="3" height="10" fill="#333"/><rect x="14" y="46" width="32" height="66" rx="6" fill="#f6e7d0"/><path d="M14 54q8 8 16 0t16 0v-4H14z" fill="#e8d2b0"/><rect x="8" y="108" width="44" height="8" rx="4" fill="#8a6a4a"/></svg>`,
    rocket: () => `<svg viewBox="0 0 100 100"><g transform="rotate(45 50 50)"><path d="M50 4c16 14 22 34 18 60H32C28 38 34 18 50 4z" fill="#eef3ff" stroke="#9fb0d8" stroke-width="3"/><circle cx="50" cy="36" r="9" fill="#38c6ff" stroke="#2b5a8a" stroke-width="3"/><path d="M32 52 18 72l14-4zM68 52l14 20-14-4z" fill="#ff5c7a"/><path d="M40 64h20l-4 10H44z" fill="#9fb0d8"/><path d="M44 74h12l-6 20z" fill="#ffb02e"/></g></svg>`,
    planet: (c) => `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="54" rx="46" ry="12" fill="none" stroke="${c}" stroke-width="5" opacity=".55"/><circle cx="50" cy="50" r="30" fill="${c}"/><circle cx="40" cy="40" r="7" fill="#fff" opacity=".25"/><circle cx="60" cy="60" r="4" fill="#000" opacity=".15"/><path d="M4 54a46 12 0 0 0 92 0" fill="none" stroke="${c}" stroke-width="5"/></svg>`,
    hunter: () => `<svg viewBox="0 0 120 140"><circle cx="50" cy="30" r="18" fill="#f2c29b"/><path d="M28 24q22-24 44 0z" fill="#6b4a2b"/><rect x="24" y="22" width="52" height="6" rx="3" fill="#4a3220"/><rect x="32" y="48" width="36" height="50" rx="10" fill="#4f7a3a"/><rect x="34" y="98" width="12" height="36" rx="5" fill="#5a3f28"/><rect x="54" y="98" width="12" height="36" rx="5" fill="#5a3f28"/><rect x="60" y="58" width="58" height="8" rx="3" fill="#3a3a3a"/><rect x="56" y="56" width="18" height="16" rx="4" fill="#7a5230"/></svg>`,
    bush: () => `<svg viewBox="0 0 120 90"><circle cx="30" cy="55" r="26" fill="#3e9b35"/><circle cx="60" cy="40" r="32" fill="#4bb33f"/><circle cx="90" cy="55" r="26" fill="#3e9b35"/><circle cx="60" cy="62" r="26" fill="#57c24a"/><circle cx="46" cy="34" r="4" fill="#ff5c7a"/><circle cx="78" cy="50" r="4" fill="#ff5c7a"/></svg>`,
    crosshair: () => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="none" stroke="#ff2d2d" stroke-width="6"/><circle cx="50" cy="50" r="5" fill="#ff2d2d"/><path d="M50 4v24M50 72v24M4 50h24M72 50h24" stroke="#ff2d2d" stroke-width="6"/></svg>`,
    claw: () => `<svg viewBox="0 0 100 100"><rect x="38" y="0" width="24" height="22" rx="5" fill="#888"/><path d="M50 22 22 50l8 32" fill="none" stroke="#bbb" stroke-width="8" stroke-linecap="round" class="claw-l"/><path d="M50 22l28 28-8 32" fill="none" stroke="#bbb" stroke-width="8" stroke-linecap="round" class="claw-r"/><circle cx="50" cy="24" r="8" fill="#666"/></svg>`,
    toy: (c) => `<svg viewBox="0 0 100 100"><circle cx="24" cy="24" r="14" fill="${c}"/><circle cx="76" cy="24" r="14" fill="${c}"/><circle cx="50" cy="56" r="38" fill="${c}"/><circle cx="24" cy="24" r="6" fill="#fff" opacity=".5"/><circle cx="76" cy="24" r="6" fill="#fff" opacity=".5"/><ellipse cx="50" cy="68" rx="16" ry="11" fill="#fff" opacity=".6"/><circle cx="37" cy="50" r="5" fill="#222"/><circle cx="63" cy="50" r="5" fill="#222"/><circle cx="50" cy="63" r="4" fill="#222"/></svg>`,
    balloon: (c) => `<svg viewBox="0 0 80 130"><path d="M40 92q-6 14 2 24t-2 14" fill="none" stroke="#666" stroke-width="2"/><ellipse cx="40" cy="44" rx="34" ry="42" fill="${c}"/><path d="M34 86h12l-6 8z" fill="${c}"/><ellipse cx="28" cy="28" rx="7" ry="12" fill="#fff" opacity=".4"/></svg>`,
    dart: () => `<svg viewBox="0 0 100 30"><path d="M0 15l18-5v10z" fill="#999"/><rect x="18" y="12" width="50" height="6" rx="2" fill="#555"/><path d="M68 15l30-14-8 14 8 14z" fill="#ff5c7a"/></svg>`,
    duck: () => `<svg viewBox="0 0 120 90"><ellipse cx="58" cy="62" rx="44" ry="22" fill="#ffd93b"/><circle cx="86" cy="32" r="20" fill="#ffd93b"/><path d="M104 30l14 4-14 6z" fill="#ff8a1f"/><circle cx="92" cy="27" r="4" fill="#222"/><path d="M36 54q14 16 34 2" fill="none" stroke="#e6b800" stroke-width="5" stroke-linecap="round"/><path d="M0 78q15-8 30 0t30 0 30 0 30 0v12H0z" fill="#2a8fd6" opacity=".8"/></svg>`,
    dice: () => `<svg viewBox="0 0 100 100"><rect x="6" y="6" width="88" height="88" rx="20" fill="#fff" stroke="#c9c2e8" stroke-width="4"/><rect x="12" y="12" width="76" height="70" rx="16" fill="#f6f3ff"/></svg>`,
    fisher: () => `<svg viewBox="0 0 120 150"><circle cx="45" cy="28" r="16" fill="#f2c29b"/><path d="M26 24q19-22 38 0z" fill="#2f6db5"/><rect x="24" y="20" width="44" height="6" rx="3" fill="#1f4f8a"/><rect x="30" y="44" width="32" height="50" rx="10" fill="#e0573b"/><rect x="32" y="94" width="11" height="44" rx="5" fill="#3b4a6b"/><rect x="49" y="94" width="11" height="44" rx="5" fill="#3b4a6b"/><path d="M58 60 116 8" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/></svg>`,
    fish: (c) => `<svg viewBox="0 0 120 70"><path d="M8 35 28 14v42z" fill="${c}"/><ellipse cx="66" cy="35" rx="44" ry="26" fill="${c}"/><ellipse cx="72" cy="44" rx="28" ry="12" fill="#fff" opacity=".35"/><circle cx="92" cy="28" r="6" fill="#fff"/><circle cx="94" cy="28" r="3" fill="#222"/><path d="M104 40q-6 4-10 0" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M56 12q10-10 20 0" fill="${c}" stroke="#0002" stroke-width="2"/></svg>`,
    bait: () => `<svg viewBox="0 0 40 60"><path d="M20 0v34a10 10 0 1 1-10-10" fill="none" stroke="#9aa3ad" stroke-width="4" stroke-linecap="round"/><path d="M8 22q6-8 12 0t12 0" fill="none" stroke="#e77f9b" stroke-width="6" stroke-linecap="round"/></svg>`,
    splash: () => `<svg viewBox="0 0 100 60"><path d="M10 58q10-30 20-10 6-40 20-6 10-34 20 4 10-26 20 12z" fill="#bfe9ff" stroke="#fff" stroke-width="3"/></svg>`,
  };

  const STORE_KEY = 'goiten.assets.v1';
  let custom = {};
  try { custom = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (e) { custom = {}; }

  const drawn = {};                 // nền vẽ bằng SVG (data URL), dùng khi chưa có ảnh thật
  function assetUrl(key) {
    return custom[key] || (window.BUILTIN_ASSETS || {})[key] || drawn[key] || null;
  }
  /** Thêm hình cho chủ đề mới: thông tin, SVG nhân vật, SVG nền. */
  function register(info, svg, bg) {
    Object.assign(ASSET_INFO, info);
    Object.assign(SVG, svg);
    for (const k of Object.keys(bg)) drawn[k] = bg[k]();
  }

  /** Trả về HTML của một hình. index dùng để đổi màu (bóng, hành tinh, thú bông). */
  function sprite(key, index) {
    const url = assetUrl(key);
    const color = COLORS[(index || 0) % COLORS.length];
    if (url) {
      const tint = ASSET_INFO[key] && ASSET_INFO[key].tint && index != null
        ? ` style="filter:hue-rotate(${(index * 47) % 360}deg)"` : '';
      return `<img src="${url}" alt="" draggable="false"${tint}>`;
    }
    const fn = SVG[key];
    return fn ? fn(color) : '';
  }

  function hasAsset(key) { return !!assetUrl(key); }

  function setCustom(key, dataUrl) {
    if (dataUrl) custom[key] = dataUrl; else delete custom[key];
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(custom));
      return true;
    } catch (e) {
      delete custom[key];
      return false;
    }
  }

  /** Thu nhỏ ảnh để vừa bộ nhớ trình duyệt. */
  function fileToDataUrl(file, maxSize) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.9));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.Sprites = { register, ASSET_INFO, COLORS, sprite, hasAsset, assetUrl, setCustom, fileToDataUrl, hasCustom: (k) => !!custom[k] };
})();
