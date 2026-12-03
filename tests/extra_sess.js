// Session / progress checks (builds on extra_stats)
const base = require('./extra_stats.js');
const cnt = (ev, n) => ev.filter(e => e.name === n).length;
base.endMore = async (page, ok, ev, txt) => {
  ok('session_start once (' + cnt(ev, 'session_start') + ')', cnt(ev, 'session_start') === 1);
  ok('first_answer once', cnt(ev, 'first_answer') === 1);
  ok('ride_started x8 (' + cnt(ev, 'ride_started') + ')', cnt(ev, 'ride_started') === 8);
  ok('session_complete once', cnt(ev, 'session_complete') === 1);
  ok('answers logged (' + cnt(ev, 'answer') + ')', cnt(ev, 'answer') >= 60);
  ok('panel shows sessions', /Сесій|Sessions/i.test(txt));
};
base.afterReload = async (page, ok, ev2) => {
  ok('reload within 30 min = same session', cnt(ev2, 'session_start') === 1);
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('at_sess')); s.last -= 31 * 60 * 1000; localStorage.setItem('at_sess', JSON.stringify(s)); });
  await page.reload();
  const ev3 = await page.evaluate(() => JSON.parse(localStorage.getItem('at_events')));
  const arch = await page.evaluate(() => JSON.parse(localStorage.getItem('at_sessions') || '[]'));
  ok('after 31 min gap: new session', cnt(ev3, 'session_start') === 2);
  ok('previous session archived as full (rides=' + (arch[0] && arch[0].rides) + ')', arch.length === 1 && arch[0].rides === 8);
  if (base.afterGap) await base.afterGap(page, ok, ev3, arch);
};
module.exports = base;
