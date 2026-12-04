// Quick check of ride 6 (cases) only, both languages: walks the selected cases to the end
// and checks that the edited facts are shown and the old ones are gone.
// Run from the repo root (server on :8765): node tests/cases_only.js [url]
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://localhost:8765/';
const CYR = /[А-Яа-яІіЇїЄєҐґ]/;

// case index → { uk|en: { has: [...], not: [...] } }
const CASES = {
  0: { // reg → FTD conversion dropped (Android release)
    uk: { has: ['Android 3.14', 'зламав форму оплати на Android', 'частка відправлених форм', '−43%', 'feature flag'], not: ['5.2', 'SDK', 'платіжний крок на', '−45%', 'відкат сьогодні'] },
    en: { has: ['Android 3.14', 'broke the payment form on Android', 'share of submitted forms', '−43%', 'feature flag'], not: ['5.2', 'SDK', 'payment step on', '−45%', 'roll back today'] } },
  2: { // D7 retention dropped (welcome bonus)
    uk: { has: ['зі 100% до 50%', 'D7 з 30% до 18%', 'коротші перші сесії'], not: ['спін', 'з 12% до 6%', '24 год'] },
    en: { has: ['from 100% to 50%', 'D7 from 30% to 18%', 'shorter first sessions'], not: ['spins', 'from 12% to 6%', '24 hours'] } },
  3: { // social casino soft launch
    uk: { has: ['52%', 'рівні 7', '~20%', '3.2%', '4.0%', '$0.38', '$0.45', 'на рівні медіани 32%', 'останні 7 днів'], not: ['58%', 'рівень 5', 'рівні 5', 'рівня 5', '~25%', '2.1%', '$0.11', 'вищий за бенчмарк', 'вище медіани', 'останні 6 днів'] },
    en: { has: ['52%', 'level 7', '~20%', '3.2%', '4.0%', '$0.38', '$0.45', 'on par with the 32% median', 'last 7 days'], not: ['58%', 'level 5', '~25%', '2.1%', '$0.11', 'above the benchmark', 'above the 32% median', 'last 6 days'] } },
  4: { // casino GGR dropped (jackpot)
    uk: { has: ['$250k', 'must-drop', '3.1%', '~$240k', '24%', 'по факту виплат'], not: ['$310k', 'прогресивний', '2.8%', '~$300k', '30%'] },
    en: { has: ['$250k', 'must-drop', '3.1%', '~$240k', '24%', 'based on actual payouts'], not: ['$310k', 'progressive', '2.8%', '~$300k', '30%'] } },
};
const ONLY = process.env.CASES ? process.env.CASES.split(',').map(Number) : Object.keys(CASES).map(Number);

(async () => {
  let fails = 0;
  const check = (name, cond) => { console.log((cond ? 'OK  ' : 'FAIL') + ' ' + name); if (!cond) fails++; };
  const browser = await chromium.launch({ channel: 'chrome' });
  for (const lang of ['uk', 'en']) {
    const ctx = await browser.newContext();
    await ctx.addInitScript(l => localStorage.setItem('at_lang', JSON.stringify(l)), lang);
    const page = await ctx.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(URL);
    await page.locator('#nav button').nth(5).click();
    for (const ci of ONLY) {
      await page.selectOption('#cSel', String(ci));
      if (await page.locator('#cMode').isChecked()) await page.uncheck('#cMode');
      const seen = [await page.locator('#cases, section.ride.on').first().innerText()];
      let steps = 0;
      for (let s = 0; s < 15 && await page.locator('#cOpts button.opt').count(); s++) {
        seen.push(await page.locator('#cTitle').innerText(), await page.locator('#cQ').innerText(), await page.locator('#cOpts').innerText());
        for (let k = 0; k < 6 && !(await page.locator('#cOpts button.opt.right').count()); k++) {
          await page.locator('#cOpts button.opt:not([disabled])').first().click();
          seen.push(await page.locator('#cFb').innerText());
        }
        await page.click('#cNext'); steps++;
      }
      seen.push(await page.locator('section.ride.on').innerText());
      const all = seen.join('\n'), exp = CASES[ci][lang], tag = lang + ' case ' + (ci + 1);
      check(tag + ' completed (' + steps + ' steps)', steps >= 5);
      for (const h of exp.has) check(tag + ' has «' + h + '»', all.includes(h));
      for (const n of exp.not) check(tag + ' no «' + n + '»', !all.includes(n));
      if (lang === 'en') { const m = all.match(new RegExp('.{0,30}' + CYR.source + '.{0,30}')); check(tag + ' no Ukrainian text' + (m ? ': «' + m[0] + '»' : ''), !m); }
    }
    check(lang + ' no JS errors' + (errors.length ? ': ' + errors.join(' | ') : ''), !errors.length);
    await ctx.close();
  }
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'ALL OK');
  process.exit(fails ? 1 : 0);
})();
