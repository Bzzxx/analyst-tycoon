// Viewer (visited but did not play) checks
const base = require('./extra_sess.js');
const cnt = (ev, n) => ev.filter(e => e.name === n).length;
base.afterGap = async (page, ok, ev3, arch) => {
  ok('first_answer_ever once', cnt(ev3, 'first_answer_ever') === 1);
  // new session: only look at two rides, no answers
  await page.locator('#nav button').nth(2).click();
  await page.locator('#nav button').nth(4).click();
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('at_sess')); s.last -= 31 * 60 * 1000; localStorage.setItem('at_sess', JSON.stringify(s)); });
  await page.reload();
  const ev4 = await page.evaluate(() => JSON.parse(localStorage.getItem('at_events')));
  const vs = ev4.filter(e => e.name === 'viewer_session');
  ok('viewer_session logged with views>=2 (' + (vs[0] && vs[0].views) + ')', vs.length === 1 && vs[0].views >= 2);
  await page.evaluate(()=>{ location.hash='#stats'; }); await page.waitForSelector('#statsBtn',{state:'visible'});
  await page.click('#statsBtn');
  const txt = await page.locator('#statsCard').innerText();
  const m = txt.match(/(?:Лише перегляд|View only)\s+(\d+)/i); // i: labels are text-transform:uppercase
  ok('panel: view-only sessions = 2 (' + (m && m[1]) + ')', m && m[1] === '2');
  ok('panel: user status = playing', /грає|playing/.test(txt));
};
module.exports = base;
