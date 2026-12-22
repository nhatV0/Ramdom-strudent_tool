// Kiểm thử tự động: node --test tests/   (chạy `npm run build` trước)
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { chromium } = require('playwright');
const XLSX = require('xlsx');

const PAGE = 'file://' + path.join(__dirname, '..', 'goi-ten-hoc-sinh.html') + '?fast';
let browser;

before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function openPage() {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(PAGE);
  return { page, errors };
}

async function addNames(page, names) {
  await page.click('#settingsBtn');
  await page.fill('#namesInput', names.join('\n'));
  await page.click('#saveNames');
  await page.click('#closeSettings');
}

async function callOnce(page) {
  await page.keyboard.press('Space');
  await page.waitForSelector('#reveal:not([hidden])');
  const name = await page.textContent('#revealName');
  await page.keyboard.press('Escape');
  return name;
}

function makeXlsx(rows) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'DS');
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'goiten-')), 'lop.xlsx');
  XLSX.writeFile(wb, file);
  return file;
}

test('nhập file Excel có tiêu đề "Họ và tên"', async () => {
  const file = makeXlsx([
    ['DANH SÁCH LỚP 5A'],
    [],
    ['STT', 'Họ và tên', 'Ngày sinh'],
    [1, 'Nguyễn Văn An', '01/01/2015'],
    [2, 'Trần Thị Bình', '02/02/2015'],
    [3, 'Lê Hoàng Cường', '03/03/2015'],
  ]);
  const { page, errors } = await openPage();
  await page.click('#settingsBtn');
  await page.setInputFiles('#fileInput', file);
  await page.waitForFunction(() => window.__goiten.state.students.length === 3);
  const names = await page.evaluate(() => window.__goiten.state.students.map((s) => s.name));
  assert.deepStrictEqual(names, ['Nguyễn Văn An', 'Trần Thị Bình', 'Lê Hoàng Cường']);
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('nhập file Excel tách cột "Họ" và "Tên"', async () => {
  const file = makeXlsx([
    ['STT', 'Họ và tên đệm', 'Tên'],
    [1, 'Nguyễn Văn', 'An'],
    [2, 'Trần Thị', 'Bình'],
  ]);
  const { page } = await openPage();
  await page.click('#settingsBtn');
  await page.setInputFiles('#fileInput', file);
  await page.waitForFunction(() => window.__goiten.state.students.length === 2);
  const names = await page.evaluate(() => window.__goiten.state.students.map((s) => s.name));
  assert.deepStrictEqual(names, ['Nguyễn Văn An', 'Trần Thị Bình']);
  await page.close();
});

test('không gọi lại em đã gọi, gọi hết thì sang vòng mới', async () => {
  const { page, errors } = await openPage();
  const names = Array.from({ length: 8 }, (_, i) => 'Học sinh ' + (i + 1));
  await addNames(page, names);
  const called = [];
  for (let i = 0; i < names.length; i++) called.push(await callOnce(page));
  assert.strictEqual(new Set(called).size, names.length, 'mỗi em chỉ được gọi một lần: ' + called);
  assert.strictEqual((await page.textContent('#counter')).trim(), 'Còn 0/8');
  await callOnce(page); // lượt thứ 9 tự sang vòng mới
  assert.strictEqual((await page.textContent('#counter')).trim(), 'Còn 7/8');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('chỉ định bí mật: lượt tiếp theo gọi đúng em đã chọn, theo thứ tự', async () => {
  const { page } = await openPage();
  await addNames(page, ['An', 'Bình', 'Cường', 'Dũng', 'Hà', 'Huy']);
  await page.keyboard.press('Shift+B');
  assert.ok(await page.isVisible('#secret'));
  await page.fill('#secretSearch', 'Dũng');
  await page.press('#secretSearch', 'Enter');
  await page.fill('#secretSearch', 'Hà');
  await page.press('#secretSearch', 'Enter');
  assert.deepStrictEqual(await page.$$eval('#secretQueue li', (l) => l.map((x) => x.textContent)), ['Dũng', 'Hà']);
  await page.keyboard.press('Escape');
  assert.ok(!(await page.isVisible('#secret')));
  assert.strictEqual(await callOnce(page), 'Dũng');
  assert.strictEqual(await callOnce(page), 'Hà');
  await page.close();
});

test('bấm 3 lần vào tiêu đề mở bảng bí mật', async () => {
  const { page } = await openPage();
  await page.click('#title', { clickCount: 3 });
  assert.ok(await page.isVisible('#secret'));
  await page.close();
});

test('cả 12 chủ đề chạy không lỗi, kể cả lớp đông', async () => {
  const { page, errors } = await openPage();
  await addNames(page, Array.from({ length: 45 }, (_, i) => 'Nguyễn Thị Học Sinh ' + (i + 1)));
  for (const k of '1234567890-=') {
    await page.keyboard.press(k);
    const name = await callOnce(page);
    assert.match(name, /Học Sinh \d+/);
  }
  assert.strictEqual((await page.textContent('#counter')).trim(), 'Còn 33/45');
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('đổi chủ đề bằng nút bấm (màn hình cảm ứng)', async () => {
  const { page } = await openPage();
  await addNames(page, ['An', 'Bình', 'Cường']);
  for (const key of ['space', 'hunter', 'claw', 'balloon', 'duck', 'dice', 'fish', 'wheel', 'gold', 'race', 'xmas', 'candle']) {
    await page.click(`.theme-tab[data-key="${key}"]`);
    assert.strictEqual(await page.getAttribute(`.theme-tab[data-key="${key}"]`, 'aria-pressed'), 'true');
    assert.ok(await page.$eval('#stage', (el, k) => el.classList.contains('t-' + k), key));
  }
  await page.setViewportSize({ width: 800, height: 1000 }); // máy tính bảng dựng đứng
  assert.ok(await page.isVisible('.theme-tab[data-key="fish"]'));
  await page.close();
});

test('tải file Excel và CSV mẫu, nhập lại được', async () => {
  const { page } = await openPage();
  assert.ok(await page.isVisible('#stageEmpty [data-sample="xlsx"]'), 'màn bắt đầu có nút tải mẫu');
  for (const type of ['xlsx', 'csv']) {
    const where = type === 'xlsx' ? '#stageEmpty' : '#settings';
    if (type === 'csv') await page.click('#settingsBtn');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click(`${where} [data-sample="${type}"]`)]);
    assert.strictEqual(dl.suggestedFilename(), 'danh-sach-lop-mau.' + type);
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mau-')), dl.suggestedFilename());
    await dl.saveAs(file);
    if (type === 'xlsx') await page.click('#settingsBtn');
    await page.evaluate(() => { window.__goiten.state.students.length = 0; });
    await page.setInputFiles('#fileInput', file);
    await page.waitForFunction(() => window.__goiten.state.students.length === 10);
    assert.strictEqual(await page.evaluate(() => window.__goiten.state.students[0].name), 'Nguyễn Văn An');
    await page.click('#closeSettings');
  }
  await page.close();
});

test('danh sách được lưu lại khi mở lại trang', async () => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(PAGE);
  await addNames(page, ['An', 'Bình']);
  await callOnce(page);
  await page.reload();
  assert.strictEqual((await page.textContent('#counter')).trim(), 'Còn 1/2');
  await ctx.close();
});

test('4 trò mới chạy đúng với lớp rất ít em và gọi đúng em được chỉ định', async () => {
  const { page, errors } = await openPage();
  for (const names of [['An'], ['An', 'Bình'], ['An', 'Bình', 'Cường', 'Dũng', 'Hà']]) {
    await addNames(page, names);
    for (const key of ['wheel', 'gold', 'race', 'xmas']) {
      await page.click(`.theme-tab[data-key="${key}"]`);
      const want = names[names.length - 1];
      await page.evaluate((w) => {
        const { state } = window.__goiten;
        state.called = [];
        state.secret = [state.students.find((s) => s.name === w).id];
      }, want);
      assert.strictEqual(await callOnce(page), want, `${key}, lớp ${names.length} em`);
    }
  }
  assert.deepStrictEqual(errors, []);
  await page.close();
});

test('đua bi: mô phỏng luôn có viên về đích ở nhiều cỡ màn hình', async () => {
  const { page, errors } = await openPage();
  const logs = [];
  page.on('console', (m) => { if (m.type() === 'error') logs.push(m.text()); });
  await addNames(page, Array.from({ length: 12 }, (_, i) => 'Em ' + (i + 1)));
  for (const [width, height] of [[1920, 1080], [1366, 768], [1024, 768], [800, 1000], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(300);
    for (let i = 0; i < 4; i++) {
      await page.click('.theme-tab[data-key="candle"]');
      await page.click('.theme-tab[data-key="race"]');
      assert.ok(await page.$('.race-finish'));
    }
  }
  assert.deepStrictEqual([...errors, ...logs], []);
  await page.close();
});

test('đổi trò mỗi lượt: hai lượt liền nhau không trùng trò', async () => {
  const { page } = await openPage();
  await addNames(page, Array.from({ length: 10 }, (_, i) => 'Em ' + (i + 1)));
  await page.click('#mixBtn');
  assert.strictEqual(await page.getAttribute('#mixBtn', 'aria-pressed'), 'true');
  const seen = [];
  for (let i = 0; i < 6; i++) { await callOnce(page); seen.push(await page.evaluate(() => window.__goiten.state.theme)); }
  for (let i = 1; i < seen.length; i++) assert.notStrictEqual(seen[i], seen[i - 1]);
  await page.close();
});
