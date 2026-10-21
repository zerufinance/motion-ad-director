// Generate images in the dedicated ChatGPT Brave window (CDP on 127.0.0.1:9333).
// Usage: node chatgpt-image.cjs --check                 -> prints login state
//        node chatgpt-image.cjs "<prompt>" out.png       -> one image
//        node chatgpt-image.cjs --batch jobs.json        -> [{"prompt","out"}], at most 3 tabs at once
const {chromium} = require('playwright-core');
const fs = require('fs');
const MAX_TABS = 3; // the user's limit: never more than 3 ChatGPT tabs

async function openChat(ctx) {
  const page = await ctx.newPage();
  // not ?temporary-chat=true: it refuses image generation
  await page.goto('https://chatgpt.com/', {waitUntil: 'domcontentloaded'});
  const box = page.locator('#prompt-textarea, .ProseMirror[contenteditable="true"]').first();
  await box.waitFor({timeout: 30000});
  const loggedOut = await page.locator('[data-testid="login-button"]').count();
  return {page, box, loggedOut};
}

async function generate(ctx, prompt, out) {
  const {page, box, loggedOut} = await openChat(ctx);
  try {
    if (loggedOut) throw new Error('ChatGPT window is logged out');
    await box.click();
    await page.keyboard.insertText(prompt);
    await page.waitForTimeout(500);
    const send = page.locator('[data-testid="send-button"]');
    if (await send.count()) await send.click(); else await page.keyboard.press('Enter');
    await page.waitForTimeout(2500);
    // the send can be swallowed while the page settles: if the prompt is still in the box, send again
    if ((await box.innerText().catch(() => '')).trim().length > 20) await page.keyboard.press('Enter');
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
    if (!src) { await page.screenshot({path: out + '.fail.png'}); throw new Error('no image after 6 min; screenshot at ' + out + '.fail.png'); }
    await page.waitForTimeout(3000);
    const b64 = await page.evaluate(async (u) => {
      const r = await fetch(u, {credentials: 'include'}); const b = await r.blob();
      return await new Promise((res) => { const f = new FileReader(); f.onload = () => res(f.result.split(',')[1]); f.readAsDataURL(b); });
    }, src);
    fs.writeFileSync(out, Buffer.from(b64, 'base64'));
    console.log('saved', out, fs.statSync(out).size, 'bytes', page.url());
  } finally {
    await page.close().catch(() => {});
  }
}

(async () => {
  const [a1, a2] = process.argv.slice(2);
  const browser = await chromium.connectOverCDP('http://127.0.0.1:9333');
  const ctx = browser.contexts()[0];
  if (a1 === '--check') {
    const {page, loggedOut} = await openChat(ctx);
    console.log(loggedOut ? 'LOGGED OUT' : 'LOGGED IN');
    await page.close();
  } else if (a1 === '--batch') {
    const jobs = JSON.parse(fs.readFileSync(a2, 'utf8'));
    let next = 0, failed = 0;
    const worker = async () => {
      while (next < jobs.length) {
        const j = jobs[next++];
        try { await generate(ctx, j.prompt, j.out); } catch (e) { failed++; console.error('ERR', j.out, e.message); }
      }
    };
    await Promise.all(Array.from({length: Math.min(MAX_TABS, jobs.length)}, worker));
    console.log(`done: ${jobs.length - failed} saved, ${failed} failed`);
    if (failed) process.exitCode = 1;
  } else {
    await generate(ctx, a1, a2);
  }
  await browser.close(); // disconnects only; the window stays open
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });
