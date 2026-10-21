// Generate one image in the dedicated ChatGPT Brave window (CDP on 127.0.0.1:9333).
// Usage: node chatgpt-image.cjs --check            -> prints login state
//        node chatgpt-image.cjs "<prompt>" out.png  -> new chat, prompt, save the image
const {chromium} = require('playwright-core');
const fs = require('fs');
(async () => {
  const [a1, out] = process.argv.slice(2);
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9333');
  const ctx = browser.contexts()[0];
  let page = ctx.pages().find((p) => p.url().includes('chatgpt.com')) || await ctx.newPage();
  await page.goto('https://chatgpt.com/', {waitUntil: 'domcontentloaded'});
  const box = page.locator('#prompt-textarea, .ProseMirror[contenteditable="true"]').first();
  await box.waitFor({timeout: 30000});
  const loggedOut = await page.locator('[data-testid="login-button"]').count();
  if (a1 === '--check') { console.log(loggedOut ? 'LOGGED OUT' : 'LOGGED IN'); await browser.close(); return; }
  if (loggedOut) throw new Error('ChatGPT window is logged out');
  await box.click();
  await page.keyboard.insertText(a1);
  await page.waitForTimeout(500);
  const send = page.locator('[data-testid="send-button"]');
  if (await send.count()) await send.click(); else await page.keyboard.press('Enter');
  const t0 = Date.now();
  let src = null;
  while (Date.now() - t0 < 6 * 60000) {
    await page.waitForTimeout(4000);
    const busy = await page.locator('[data-testid="stop-button"]').count();
    src = await page.evaluate(() => {
      const turns = document.querySelectorAll('[data-message-author-role="assistant"], article');
      const last = turns[turns.length - 1];
      const imgs = [...(last ? last.querySelectorAll('img') : []), ...document.querySelectorAll('img[alt*="enerated"]')]
        .filter((i) => i.complete && i.naturalWidth >= 1000);
      return imgs.length ? imgs[imgs.length - 1].src : null;
    });
    if (src && !busy) break;
  }
  if (!src) { await page.screenshot({path: (out || '/tmp/chatgpt') + '.fail.png'}); throw new Error('no image after 6 min; screenshot saved'); }
  await page.waitForTimeout(3000);
  const b64 = await page.evaluate(async (u) => {
    const r = await fetch(u, {credentials: 'include'}); const b = await r.blob();
    return await new Promise((res) => { const f = new FileReader(); f.onload = () => res(f.result.split(',')[1]); f.readAsDataURL(b); });
  }, src);
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
  console.log('saved', out, fs.statSync(out).size, 'bytes', page.url());
  await browser.close();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
