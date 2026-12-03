// Quick check of ride 8 (SQL) only, both languages: SQL comments in English, no Cyrillic in any SQL code.
// Run from the repo root (server on :8765): node tests/sql_only.js [url]
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://localhost:8765/';
const CYR = /[А-Яа-яІіЇїЄєҐґ]/;
(async () => {
  let fails = 0;
  const browser = await chromium.launch({ channel: 'chrome' });
  for (const lang of ['uk', 'en']) {
    const ctx = await browser.newContext();
    await ctx.addInitScript(l => localStorage.setItem('at_lang', JSON.stringify(l)), lang);
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(URL);
    await page.locator('#nav button').nth(7).click();
    const codes = [];
    for (let q = 0; q < 6; q++) {
      codes.push(await page.locator('#qSql pre').innerText().catch(() => ''));
      for (let k = 0; k < 6 && !(await page.locator('#qSql button.opt.right').count()); k++)
        await page.locator('#qSql button.opt:not([disabled])').first().click();
      await page.click('#qSql .nx');
    }
    const all = codes.join('\n');
    const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + lang + ' ' + name); if (!cond) fails++; };
    check('comment "(C has no sessions)"', all.includes('(C has no sessions)'));
    check('comment "all reg_date"', all.includes('— all reg_date = 2026-03-01'));
    const m = all.match(new RegExp('.{0,30}' + CYR.source + '.{0,30}'));
    check('no Cyrillic in SQL code' + (m ? ': «' + m[0] + '»' : ''), !m);
    check('6 questions seen', codes.filter(Boolean).length === 6);
    check('no JS errors' + (errors.length ? ': ' + errors.join(' | ') : ''), !errors.length);
    await ctx.close();
  }
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'ALL OK');
  process.exit(fails ? 1 : 0);
})();
