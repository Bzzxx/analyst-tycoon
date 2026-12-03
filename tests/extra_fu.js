// Extra checks for «Що далі?» follow-up quizzes
async function answerAll(page, sel) {
  let n = 0;
  for (let k = 0; k < 4; k++) {
    if (!(await page.locator(sel + ' button.opt').count())) break;
    for (let t = 0; t < 5 && !(await page.locator(sel + ' button.opt.right').count()); t++)
      await page.locator(sel + ' button.opt:not([disabled])').first().click();
    await page.click(sel + ' .nx'); n++;
  }
  return n;
}
const vis = (page, s) => page.locator(s).isVisible();
module.exports = {
  async ride1(page, ok) {
    ok('ride1 next-card visible after riddle', await vis(page, '#fNext') && await page.locator('#fNextQ button.opt').count() > 0);
    await page.selectOption('#fScen', 'psp');
    ok('ride1 next-card waits for data', await vis(page, '#fNextHint') && !(await page.locator('#fNextQ button.opt').count()));
    if (!(await page.locator('#fPlay').textContent()).includes('⏸')) await page.click('#fPlay');
    await page.waitForSelector('#fNextQ button.opt', { timeout: 60000 });
    ok('ride1 psp follow-up answered', (await answerAll(page, '#fNextQ')) === 2);
  },
  async ride2(page, ok) {
    ok('ride2 next-card after riddle', await page.locator('#rNextQ button.opt').count() > 0);
    await page.selectOption('#rScen', 'event');
    for (let i = 0; i < 12; i++) await page.click('#rStep');
    ok('ride2 event follow-up answered', (await answerAll(page, '#rNextQ')) === 2);
  },
  async ride3(page, ok) {
    ok('ride3 next-card after riddle', await page.locator('#gNextQ button.opt').count() > 0);
    await page.selectOption('#gScen', 'bets');
    for (let i = 0; i < 7; i++) await page.click('#gStep');
    ok('ride3 bets follow-up answered', (await answerAll(page, '#gNextQ')) === 2);
  },
  async ride4(page, ok) {
    await page.selectOption('#aEff', '0.02');
    for (let i = 0; i < 30; i++) await page.click('#aStep');
    await page.click('[data-dec="ship"]');
    ok('ride4 follow-up answered', (await answerAll(page, '#aNextQ')) === 1);
  }
};
