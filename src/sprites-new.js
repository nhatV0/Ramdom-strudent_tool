/* Hình vẽ SVG cho 4 chủ đề: Vòng quay, Đào vàng, Đua bi, Quà Noel.
 * Cùng khóa với ảnh tải lên: có ảnh thật thì trang dùng ảnh thật, không thì dùng hình ở đây.
 */
(function () {
  const O = '#3a2418';                                     // màu viền chung
  const st = (w) => `stroke="${O}" stroke-width="${w || 4}" stroke-linejoin="round" stroke-linecap="round"`;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  // Số "ngẫu nhiên" cố định để nền luôn vẽ giống nhau
  const rnd = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const bg = (inner) => 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${inner}</svg>`);

  const SVG = {
    wheel: () => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="#ffd23f" ${st()}/>${
      ['#ff5c7a', '#38c6ff', '#5ee07a', '#c86bff', '#ff8a4c', '#fff3b0'].map((c, i) => {
        const p = (a) => `${50 + 37 * Math.cos(a)},${50 + 37 * Math.sin(a)}`;
        return `<path d="M50,50 L${p(i * Math.PI / 3)} A37,37 0 0 1 ${p((i + 1) * Math.PI / 3)} Z" fill="${c}" ${st(2)}/>`;
      }).join('')}<circle cx="50" cy="50" r="10" fill="#fff" ${st(3)}/><path d="M50 2l9 16H41z" transform="rotate(180 50 11)" fill="#e0453a" ${st(3)}/></svg>`,

    miner: () => `<svg viewBox="0 0 150 140">
      <path d="M48 134V96h40v38H72v-18h-8v18z" fill="#3d6fb5" ${st()}/>
      <path d="M44 137h24M68 137h24" ${st(8)}/>
      <path d="M42 70q26-14 52 0v32H42z" fill="#e8553f" ${st()}/>
      <path d="M54 70v32M82 70v32" stroke="#3d6fb5" stroke-width="8"/>
      <path d="M90 76q18 4 26 20" fill="none" ${st(15)}/><path d="M90 76q18 4 26 20" fill="none" stroke="#e8553f" stroke-width="8" stroke-linecap="round"/>
      <circle cx="117" cy="97" r="8" fill="#f6c9a0" ${st(3)}/>
      <circle cx="68" cy="46" r="26" fill="#f6c9a0" ${st()}/>
      <path d="M43 50q2 34 26 34t26-34q-10 10-16 5-10-6-20 0-8 4-16-5z" fill="#f4f1ea" ${st()}/>
      <path d="M61 62q8 7 16 0" fill="none" ${st(3)}/>
      <circle cx="60" cy="45" r="3.6" fill="${O}"/><circle cx="79" cy="45" r="3.6" fill="${O}"/><circle cx="70" cy="52" r="5.5" fill="#f0a27c" ${st(2.5)}/>
      <path d="M38 34q4-30 31-30t31 30z" fill="#ffc531" ${st()}/><path d="M34 34h70" ${st(8)}/><path d="M36 34h66" stroke="#ffc531" stroke-width="3"/>
      <circle cx="70" cy="19" r="9" fill="#fffbe0" ${st(3)}/>
      <path d="M48 16q4-6 10-8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></svg>`,
    hook: () => `<svg viewBox="0 0 100 100"><path d="M50 34Q14 40 14 70q0 14 12 20M50 34q36 6 36 36 0 14-12 20" fill="none" ${st(17)}/>
      <path d="M50 34Q14 40 14 70q0 14 12 20M50 34q36 6 36 36 0 14-12 20" fill="none" stroke="#c3ccd8" stroke-width="9" stroke-linecap="round"/>
      <rect x="38" y="4" width="24" height="34" rx="7" fill="#8d99a8" ${st()}/><circle cx="50" cy="38" r="11" fill="#dfe6ee" ${st()}/></svg>`,
    nugget: () => `<svg viewBox="0 0 120 100"><path d="M18 62 26 30 52 10 84 14 106 40 108 72 84 92 40 94z" fill="#ffc928" ${st(5)}/>
      <path d="M26 30 52 10 84 14 74 36 44 42z" fill="#ffe680"/><path d="M106 40 108 72 84 92 78 62z" fill="#e79a12"/>
      <path d="M44 42 74 36 78 62 50 72z" fill="#ffd84f"/><path d="M18 62 26 30 52 10 84 14 106 40 108 72 84 92 40 94z" fill="none" ${st(5)}/>
      <path d="M34 30l12-9" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M92 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff"/></svg>`,
    rock: () => `<svg viewBox="0 0 120 100"><path d="M10 74 22 38 50 16 86 20 110 52 104 86 60 94 20 90z" fill="#8f8b96" ${st(5)}/>
      <path d="M24 38 50 18 84 22 66 44 38 50z" fill="#b7b3bf"/><path d="M107 52 102 84 62 91 80 58z" fill="#6d6976"/>
      <path d="M44 64l12 8 4 12M84 40l-6 10" fill="none" ${st(3)}/></svg>`,
    tnt: () => `<svg viewBox="0 0 120 110"><path d="M60 26q4-20 24-16" fill="none" ${st(5)}/><path d="M86 0l4 7 8-1-5 7 5 7-8-1-4 7-3-7-8 1 5-7-5-7 8 1z" fill="#ffb02e" ${st(2)}/>
      <rect x="12" y="26" width="96" height="78" rx="12" fill="#e0453a" ${st(5)}/><path d="M44 28v74M76 28v74" stroke="#a82a22" stroke-width="5"/>
      <rect x="12" y="48" width="96" height="34" fill="#fff4dc" ${st(4)}/><text x="60" y="75" text-anchor="middle" font-family="Arial" font-weight="900" font-size="29" fill="${O}">TNT</text></svg>`,

    marble: (c) => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="${c}" ${st(5)}/><circle cx="50" cy="50" r="33" fill="#fff" opacity=".45"/><path d="M20 38q8-18 26-22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/></svg>`,

    gift: (c) => `<svg viewBox="0 0 110 110"><rect x="14" y="46" width="82" height="58" rx="6" fill="${c}" ${st(5)}/><path d="M80 49h13v52H80z" fill="#000" opacity=".14"/>
      <rect x="46" y="46" width="18" height="58" fill="#fff6d8" ${st(3)}/><rect x="6" y="30" width="98" height="22" rx="6" fill="${c}" ${st(5)}/><rect x="45" y="30" width="20" height="22" fill="#fff6d8" ${st(3)}/>
      <path d="M55 30Q20 34 24 14q8-14 31 16zM55 30q35 4 31-16-8-14-31 16z" fill="#fff6d8" ${st(4)}/><circle cx="55" cy="28" r="8" fill="#ffd23f" ${st(3)}/>
      <path d="M22 60v14" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/></svg>`,
    gift_open: (c) => `<svg viewBox="0 0 110 110"><g transform="rotate(-24 20 34)"><rect x="-4" y="12" width="94" height="20" rx="6" fill="${c}" ${st(5)}/><rect x="34" y="12" width="20" height="20" fill="#fff6d8" ${st(3)}/></g>
      <path d="M16 54h78l-8-10H24z" fill="${O}"/><rect x="14" y="52" width="82" height="52" rx="6" fill="${c}" ${st(5)}/><rect x="46" y="52" width="18" height="52" fill="#fff6d8" ${st(3)}/></svg>`,
    sleigh: () => `<svg viewBox="0 0 320 150">
      <path d="M150 96Q190 82 226 88" fill="none" ${st(3)}/>
      <g><path d="M232 98l-8 34M246 100l4 32M272 98l-4 34M282 94l14 30" ${st(8)}/><ellipse cx="256" cy="88" rx="34" ry="18" fill="#b0713c" ${st()}/><path d="M224 82q-10-2-10-10" ${st(6)} fill="none"/>
      <path d="M274 84l8-34 20 4-8 34z" fill="#b0713c" ${st()}/><path d="M278 32q-14-6-12-24M272 20l-12-4M294 32q10-8 6-24M299 20l12-5" fill="none" ${st(5)}/>
      <path d="M276 34q22-8 34 10 8 14-8 16-22 2-28-10z" fill="#c98a50" ${st()}/><circle cx="312" cy="50" r="7" fill="#ff3b30" ${st(3)}/><circle cx="294" cy="42" r="3.5" fill="${O}"/><path d="M276 66l22 5" stroke="#e0453a" stroke-width="7"/></g>
      <path d="M20 134h130q20 0 20-18" fill="none" ${st(8)}/><path d="M42 118v16M126 118v16" ${st(6)}/>
      <path d="M14 58q-4-14 8-18 10 0 12 20 40 14 74 0 10-12 34-6-2 60-34 64H46Q18 116 14 58z" fill="#d8342c" ${st(5)}/><path d="M36 76q44 14 92-4" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/>
      <path d="M22 60Q10 22 40 18q30 0 26 46-22 6-44-4z" fill="#8a5a34" ${st()}/><path d="M34 22q8 5 16-1" fill="none" stroke="#ffd23f" stroke-width="5"/>
      <path d="M70 66q0-24 24-24t24 22q-22 8-48 2z" fill="#e8403a" ${st()}/><path d="M112 52l22 10" ${st(13)}/><path d="M112 52l22 10" stroke="#e8403a" stroke-width="6" stroke-linecap="round"/>
      <circle cx="96" cy="32" r="15" fill="#f6c9a0" ${st()}/><path d="M82 34q0 24 16 24t14-24q-14 6-30 0z" fill="#fff" ${st(3)}/><circle cx="92" cy="29" r="2.4" fill="${O}"/><circle cx="103" cy="29" r="2.4" fill="${O}"/>
      <path d="M80 24Q84 2 100 4q12 2 12 20z" fill="#e8403a" ${st()}/><path d="M80 24h33" ${st(10)}/><path d="M80 24h33" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="78" cy="10" r="6" fill="#fff" ${st(3)}/><path d="M100 4Q86 0 80 8" fill="none" ${st(3)}/></svg>`,
  };

  const BG = {
    // Sân khấu gameshow: tia sáng tỏa ra, màn nhung hai bên
    bg_wheel: () => bg(`<rect width="1600" height="900" fill="#5b2a9d"/>${range(18, (i) => {
      const a = (i * 20) * Math.PI / 180, b = (i * 20 + 10) * Math.PI / 180;
      return `<path d="M800 470L${800 + 1300 * Math.cos(a)} ${470 + 1300 * Math.sin(a)}L${800 + 1300 * Math.cos(b)} ${470 + 1300 * Math.sin(b)}z" fill="#7a3fc4"/>`;
    })}<ellipse cx="800" cy="900" rx="1000" ry="120" fill="#3c1a70"/><ellipse cx="800" cy="905" rx="900" ry="85" fill="#8d55d8"/>
      ${range(2, (s) => `<g transform="${s ? 'translate(1600 0) scale(-1 1)' : ''}">${range(4, (i) => `<path d="M${i * 34} 0h42q${-10 - i * 4} 460 ${-14 - i * 22} 900H${i * 12 - 10}z" fill="${i % 2 ? '#c2263f' : '#e2394f'}"/>`)}</g>`)}
      ${range(12, (i) => `<path d="M${i * 134 - 4} 0h142q-6 78-71 78t-71-78z" fill="${i % 2 ? '#c2263f' : '#e2394f'}"/><circle cx="${i * 134 + 67}" cy="78" r="9" fill="#ffd23f"/>`)}`),
    // Mỏ vàng cắt ngang: bầu trời, cỏ, các lớp đất
    bg_gold: () => bg(`<rect width="1600" height="900" fill="#8fd8ff"/><circle cx="1360" cy="70" r="46" fill="#fff0a0"/>
      ${[[180, 60], [560, 40], [1080, 66]].map(([x, y]) => `<g fill="#fff"><ellipse cx="${x}" cy="${y}" rx="70" ry="22"/><circle cx="${x - 20}" cy="${y - 14}" r="26"/><circle cx="${x + 22}" cy="${y - 10}" r="20"/></g>`).join('')}
      <path d="M0 170Q220 60 420 150T840 130T1240 140T1600 110V240H0z" fill="#7cc46a"/>
      <rect y="195" width="1600" height="705" fill="#9a6238"/><path d="M0 350q200-34 400 0t400 0 400 0 400 0V900H0z" fill="#835030"/><path d="M0 540q200 36 400 0t400 0 400 0 400 0V900H0z" fill="#6c4028"/><path d="M0 730q200-34 400 0t400 0 400 0 400 0V900H0z" fill="#553120"/>
      <path d="M0 188h1600v24${range(40, (i) => `q-20 ${14 + rnd(i) * 22} -40 0`)}z" fill="#4fae3c"/><path d="M0 188h1600v8H0z" fill="#86dd62"/>
      ${range(70, (i) => `<ellipse cx="${rnd(i) * 1600}" cy="${250 + rnd(i + 90) * 640}" rx="${5 + rnd(i + 200) * 13}" ry="${4 + rnd(i + 300) * 7}" fill="${i % 3 ? '#000' : '#ffd23f'}" opacity="${i % 3 ? .16 : .45}"/>`)}
      <g fill="#e9dcc0" opacity=".5" transform="translate(140 790) rotate(-18)"><rect width="80" height="12" rx="6"/><circle cx="0" cy="0" r="10"/><circle cx="0" cy="13" r="10"/><circle cx="80" cy="0" r="10"/><circle cx="80" cy="13" r="10"/></g>`),
    // Phòng đồ chơi
    bg_race: () => bg(`<rect width="1600" height="900" fill="#24407c"/>${range(20, (i) => `<rect x="${i * 80}" width="40" height="900" fill="#2a4a8e"/>`)}
      ${range(26, (i) => `<g transform="translate(${rnd(i) * 1600} ${rnd(i + 40) * 760}) rotate(${rnd(i + 80) * 70}) scale(${.6 + rnd(i + 120) * .9})" fill="#fff" opacity=".1"><path d="M0-22l6 15 16 1-12 11 4 16-14-9-14 9 4-16-12-11 16-1z"/></g>`)}
      <rect y="820" width="1600" height="80" fill="#c98a50"/><rect y="820" width="1600" height="12" fill="#e5ac72"/>
      ${[['#ff5c7a', 60, 'A'], ['#ffd23f', 150, 'B'], ['#5ee07a', 1440, 'C']].map(([c, x, t]) => `<g><rect x="${x}" y="750" width="80" height="80" rx="10" fill="${c}"/><text x="${x + 40}" y="810" text-anchor="middle" font-family="Arial" font-weight="900" font-size="54" fill="#fff">${t}</text></g>`).join('')}`),
    // Đêm Giáng sinh: trăng, rừng thông phủ tuyết
    bg_xmas: () => {
      const tree = (x, y, s, c, snow) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-20" width="18" height="30" fill="#5a3a24"/>${[0, 1, 2].map((k) => {
        const w = 80 - k * 20, b = -16 - k * 46;
        return `<path d="M${-w} ${b}Q0 ${b + 18} ${w} ${b}L0 ${b - 84}z" fill="${c}"/><path d="M${-w * .42} ${b - 48}Q0 ${b - 30} ${w * .42} ${b - 48}L0 ${b - 84}z" fill="${snow}"/>`;
      }).join('')}</g>`;
      return bg(`<rect width="1600" height="900" fill="#16264f"/><rect y="180" width="1600" height="400" fill="#1f3a70"/><ellipse cx="800" cy="180" rx="1100" ry="60" fill="#16264f"/>
      <circle cx="1330" cy="130" r="108" fill="#fff6d0" opacity=".12"/><circle cx="1330" cy="130" r="72" fill="#fff6d0"/><circle cx="1310" cy="112" r="13" fill="#ecdfae"/><circle cx="1352" cy="150" r="18" fill="#ecdfae"/>
      ${range(70, (i) => `<circle cx="${rnd(i) * 1600}" cy="${rnd(i + 70) * 340}" r="${1 + rnd(i + 9) * 2.4}" fill="#fff" opacity=".8"/>`)}
      ${range(19, (i) => tree(i * 90 - 10, 440 + rnd(i) * 20, .8 + rnd(i + 5) * .5, '#1d4a5c', '#7fa9c4'))}
      <path d="M0 420Q400 340 800 410T1600 390V900H0z" fill="#c9ddf4"/>
      ${[[70, 520, 1.5], [200, 480, 1.1], [1530, 510, 1.5], [1400, 474, 1.05]].map(([x, y, s]) => tree(x, y, s, '#2b7a4e', '#fff')).join('')}
      <path d="M0 500Q420 430 860 490T1600 470V900H0z" fill="#e6f0fb"/><path d="M0 690Q500 620 1000 690T1600 660V900H0z" fill="#fff" opacity=".7"/>`);
    },
  };

  const INFO = {
    wheel:     { label: 'Biểu tượng vòng quay', theme: 'Vòng quay' },
    bg_wheel:  { label: 'Nền sân khấu', theme: 'Vòng quay', bg: true },
    miner:     { label: 'Thợ mỏ', theme: 'Đào vàng' },
    hook:      { label: 'Móc câu vàng', theme: 'Đào vàng' },
    nugget:    { label: 'Cục vàng', theme: 'Đào vàng' },
    rock:      { label: 'Cục đá', theme: 'Đào vàng' },
    tnt:       { label: 'Thùng thuốc nổ', theme: 'Đào vàng' },
    bg_gold:   { label: 'Nền mỏ vàng', theme: 'Đào vàng', bg: true },
    marble:    { label: 'Viên bi', theme: 'Đua bi', tint: true },
    bg_race:   { label: 'Nền phòng đồ chơi', theme: 'Đua bi', bg: true },
    gift:      { label: 'Hộp quà đóng', theme: 'Quà Noel', tint: true },
    gift_open: { label: 'Hộp quà mở', theme: 'Quà Noel', tint: true },
    sleigh:    { label: 'Xe tuần lộc', theme: 'Quà Noel' },
    bg_xmas:   { label: 'Nền đêm tuyết', theme: 'Quà Noel', bg: true },
  };

  window.Sprites.register(INFO, SVG, BG);
})();
