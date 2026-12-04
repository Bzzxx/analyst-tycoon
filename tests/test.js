// Smoke test for Analyst Tycoon: every ride, desktop + mobile, no JS errors.
// Run from the repo root: node tests/test.js  (LANGS=uk,en for both languages; server on :8765)
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://localhost:8765/';
const path = require('path');
// Extra checks: argv[3] or, by default, the full chain extra_view → extra_sess → extra_stats → extra_fu (same folder)
const EXTRA = require(process.argv[3] ? path.resolve(process.argv[3]) : path.join(__dirname, 'extra_view.js'));

async function clickUntilRight(page, scope) {
  // click options inside scope until one gets .right
  for (let k = 0; k < 6; k++) {
    const btn = page.locator(scope + ' button.opt:not([disabled])').first();
    if (!(await btn.count())) break;
    await btn.click();
    if (await page.locator(scope + ' button.opt.right').count()) return true;
  }
  return !!(await page.locator(scope + ' button.opt.right').count());
}
async function openRide(page, i) { await page.locator('#nav button').nth(i).click(); }

async function run(width, height, lang) {
  const browser = await chromium.launch({ channel: 'chrome' });
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: width < 700, hasTouch: width < 700 });
  if (lang) await ctx.addInitScript(l => { try { localStorage.setItem('at_lang', JSON.stringify(l)); } catch (e) {} }, lang);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.location().url || '')) errors.push('console: ' + m.text()); });
  await page.goto(URL);
  const log = [];
  const ok = (name, cond) => { log.push((cond ? 'OK  ' : 'FAIL') + ' ' + name); };
  const overflow = async (name) => {
    const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(name + ' no horizontal scroll (' + o + ')', o <= 1);
    if (lang === 'en') {
      const txt = await page.evaluate(() => document.querySelector('header').innerText + document.querySelector('nav').innerText + document.querySelector('section.ride.on').innerText + document.querySelector('footer').innerText);
      const m = txt.match(/.{0,40}[А-Яа-яІіЇїЄєҐґ].{0,40}/);
      ok(name + ' no Ukrainian text' + (m ? ': «' + m[0] + '»' : ''), !m);
    }
  };

  // 1 funnel: riddle
  await openRide(page, 0); await overflow('ride1');
  await page.fill('#fSpeed', '5').catch(() => {});
  await page.click('#fMystery');
  await page.waitForFunction(() => +document.querySelectorAll('#fSvg text')[1].textContent >= 200, null, { timeout: 90000 });
  ok('ride1 riddle answered', await clickUntilRight(page, '#fOpts') || await page.locator('#fFb.show').count());
  if (EXTRA && EXTRA.ride1) await EXTRA.ride1(page, ok);
  await overflow('ride1 after play');

  // 2 retention
  await openRide(page, 1); await overflow('ride2');
  await page.click('#rMystery'); await page.click('#rPlay');
  for (let i = 0; i < 12; i++) await page.click('#rStep');
  ok('ride2 riddle answered', (await clickUntilRight(page, '#rOpts')) || await page.locator('#rFb.show').count());
  if (EXTRA && EXTRA.ride2) await EXTRA.ride2(page, ok);
  await overflow('ride2 after play');

  // 3 ggr
  await openRide(page, 2); await overflow('ride3');
  await page.click('#gMystery'); await page.click('#gPlay');
  for (let i = 0; i < 7; i++) await page.click('#gStep');
  ok('ride3 riddle answered', (await clickUntilRight(page, '#gOpts')) || await page.locator('#gFb.show').count());
  if (EXTRA && EXTRA.ride3) await EXTRA.ride3(page, ok);
  await overflow('ride3 after play');

  // 4 ab
  await openRide(page, 3); await overflow('ride4');
  await page.click('#aMystery');
  for (let i = 0; i < 30; i++) await page.click('#aStep');
  await page.locator('[data-dec]').first().click();
  ok('ride4 decision feedback', await page.locator('#aFb.show').count() > 0);
  if (EXTRA && EXTRA.ride4) await EXTRA.ride4(page, ok);
  await overflow('ride4 after play');

  // 5 sample
  await openRide(page, 4); await overflow('ride5');
  await page.fill('#sP', '10'); await page.fill('#sD', '1');
  const lehr = await page.locator('#sOut .stat b').first().textContent();
  ok('ride5 Lehr 10%->11% = 14 400 (' + lehr + ')', lehr.replace(/\D/g, '') === '14400');
  ok('ride5 quiz', await clickUntilRight(page, '#sQuiz'));
  await overflow('ride5 end');

  // 6 cases: all cases, quick mode, plus one interview-mode step
  await openRide(page, 5); await overflow('ride6');
  const nCases = await page.locator('#cSel option').count();
  for (let c = 0; c < nCases; c++) {
    await page.selectOption('#cSel', String(c));
    if (c === 0) {
      ok('ride6 interview timer shown', await page.locator('#cDone').count() > 0);
      await page.click('#cDone'); await page.click('#cShow');
    }
    if (await page.locator('#cMode').isChecked()) await page.uncheck('#cMode');
    let steps = 0;
    for (let s = 0; s < 15; s++) {
      if (!(await page.locator('#cOpts button.opt').count())) break;
      await clickUntilRight(page, '#cOpts'); await page.click('#cNext'); steps++;
    }
    ok('ride6 case ' + (c + 1) + ' completed (' + steps + ' steps)', steps >= 5);
    await overflow('ride6 case ' + (c + 1) + ' end');
    await page.check('#cMode');
  }

  // 7, 8 mcq: answer every question
  for (const [ri, sel, n] of [[6, '#qForm', 12], [7, '#qSql', 6]]) {
    await openRide(page, ri); await overflow('ride' + (ri + 1));
    let done = 0;
    for (let q = 0; q < n; q++) { if (await clickUntilRight(page, sel)) { done++; await page.click(sel + ' .nx'); } }
    ok('ride' + (ri + 1) + ' answered ' + done + '/' + n, done === n);
    await overflow('ride' + (ri + 1) + ' end');
  }
  if (EXTRA && EXTRA.end) await EXTRA.end(page, ok);
  const score = await page.textContent('#scorebar');
  ok('score grew (' + score.trim() + ')', /\d+/.test(score) && +score.replace(/\D/g, '') > 0);
  ok('no JS errors' + (errors.length ? ': ' + errors.join(' | ') : ''), errors.length === 0);
  await browser.close();
  return log;
}

(async () => {
  const langs = (process.env.LANGS || '').split(',').filter(Boolean);
  const runs = [[1280, 900], [390, 844]];
  let fails = 0;
  for (const lang of langs.length ? langs : [null]) for (const [w, h] of runs) {
    const log = await run(w, h, lang);
    console.log(`--- ${w}px${lang ? ' ' + lang : ''}`); log.forEach(l => { console.log(l); if (l.startsWith('FAIL')) fails++; });
  }
  console.log(fails ? `\n${fails} FAILED` : '\nALL OK');
  process.exit(fails ? 1 : 0);
})();
