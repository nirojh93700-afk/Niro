const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 582, height: 816 }, deviceScaleFactor: 2 });
  await p.goto('file://' + __dirname + '/flyer-a5.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(800);
  await p.pdf({ path: __dirname + '/niv-creation-flyer-A5.pdf', width: '154mm', height: '216mm', printBackground: true, preferCSSPageSize: true });
  const pages = await p.$$('.page');
  for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: __dirname + '/flyer-' + (i ? 'verso' : 'recto') + '.png' });
  await b.close();
})();
