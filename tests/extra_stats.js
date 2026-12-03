// Checks for the anonymous analytics layer + stats panel
const fu = require('./extra_fu.js');
module.exports = Object.assign({}, fu, {
  async end(page, ok) {
    const ev = await page.evaluate(() => JSON.parse(localStorage.getItem('at_events') || '[]'));
    const uid = await page.evaluate(() => JSON.parse(localStorage.getItem('at_uid')));
    ok('analytics uid set', typeof uid === 'string' && uid.length >= 8);
    ok('visit event logged', ev.some(e => e.name === 'visit' && e.uid === uid));
    ok('stats button hidden by default', !(await page.locator('#statsBtn').isVisible()));
    await page.evaluate(()=>{ location.hash='#stats'; }); await page.waitForSelector('#statsBtn',{state:'visible'});
    await page.click('#statsBtn');
    ok('stats panel opens', await page.locator('#statsCard').isVisible());
    const txt = await page.locator('#statsCard').innerText();
    if (process.env.SHOWSTATS) console.log(txt);
    if (module.exports.endMore) await module.exports.endMore(page, ok, ev, txt);
    // reload = second visit, same uid
    await page.reload();
    const ev2 = await page.evaluate(() => JSON.parse(localStorage.getItem('at_events') || '[]'));
    const uid2 = await page.evaluate(() => JSON.parse(localStorage.getItem('at_uid')));
    ok('same uid after reload', uid2 === uid);
    ok('2 visits logged', ev2.filter(e => e.name === 'visit').length === 2);
    if (module.exports.afterReload) await module.exports.afterReload(page, ok, ev2);
  }
});
