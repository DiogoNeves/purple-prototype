import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'vite';
import { chromium, devices } from 'playwright';

const output = process.env.CAPTURE_DIR ?? 'captures';
const baseURL = process.env.PREVIEW_URL ?? 'http://localhost:4173/';
await mkdir(output, { recursive: true });
const server = process.env.PREVIEW_URL ? null : await createServer({
  server: { host: '127.0.0.1', port: 4173, strictPort: true },
});
try {
  await server?.listen();
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const desktop = { width: 1672, height: 941 };
    const context = await browser.newContext({
      viewport: desktop, recordVideo: { dir: output, size: { width: 1280, height: 720 } },
    });
    const page = await context.newPage();
    const video = page.video();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(baseURL);
    await page.getByRole('heading', { name: 'Little Worlds' }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    const canvas = page.locator('canvas');
    await canvas.waitFor({ state: 'visible' });
    const tools = page.getByRole('group', { name: 'Core mechanic tools' });
    const tradeOffs = tools.getByRole('button', { name: 'Trade-offs', exact: true });
    assert.equal(await page.locator('.decision-card').count(), 0);
    await page.screenshot({ path: `${output}/decisions.png` });
    await page.waitForTimeout(850);

    const focused = locator => locator.evaluate(element => element === document.activeElement);
    const mechanic = page.getByRole('button', { name: 'Core mechanic', exact: true });
    const level = page.getByRole('button', { name: 'Level design', exact: true });
    const progression = page.getByRole('button', { name: 'Progression', exact: true });
    await mechanic.press('ArrowDown');
    assert.equal(await focused(level), true);
    await page.keyboard.press('End');
    assert.equal(await focused(progression), true);
    await page.keyboard.press('Home');
    assert.equal(await focused(mechanic), true);
    await page.keyboard.press('Control+Space');
    assert.equal(await mechanic.getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    const inlineDash = page.getByRole('group', { name: 'Decision options' }).getByRole('button', { name: 'Run, jump and dash' });
    assert.equal(await focused(inlineDash), true);
    await page.keyboard.press('Enter');
    assert.equal(await inlineDash.getAttribute('aria-pressed'), 'true');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await focused(mechanic), true);
    await page.keyboard.press('Control+ArrowUp');
    assert.equal(await mechanic.getAttribute('aria-expanded'), 'false');
    await page.keyboard.press('Tab');
    assert.equal(await focused(tradeOffs), true);

    const compare = page.getByRole('group', { name: 'Compare options' });
    await page.keyboard.press('Enter');
    const tradeCard = page.getByRole('region', { name: 'Trade-offs' });
    assert.equal(await focused(tradeCard), true);
    assert.equal(await compare.getByRole('button', { name: /Run, jump and dash/ }).getAttribute('aria-pressed'), 'true');
    await page.keyboard.press('Tab');
    assert.equal(await focused(page.getByRole('button', { name: 'Close details' })), true);
    await page.keyboard.press('Escape');
    await compare.waitFor({ state: 'detached' });
    assert.equal(await focused(tradeOffs), true);
    await page.keyboard.press('Enter');
    assert.equal(await compare.getByRole('button', { name: /Run, jump and dash/ }).getAttribute('aria-pressed'), 'true');
    assert.equal(await canvas.count(), 1);
    await page.screenshot({ path: `${output}/trade-offs.png`, fullPage: true });
    await page.waitForTimeout(850);
    await page.getByRole('button', { name: 'Run experiment' }).click();
    await canvas.waitFor({ state: 'visible' });
    await page.getByRole('button', { name: 'Dash', exact: true }).waitFor();
    assert.equal(await page.getByRole('button', { name: 'Compile · 2' }).count(), 1);
    const game = page.getByLabel(/Game preview. Focus/);
    await game.focus();
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(270);
    await page.keyboard.press('Space');
    await page.waitForTimeout(490);
    await page.keyboard.up('ArrowRight');
    await page.screenshot({ path: `${output}/experiment.png` });
    await page.waitForTimeout(650);

    await page.getByRole('button', { name: 'Choose option' }).click();
    await page.getByRole('button', { name: 'Notebook', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByText(/Chosen option: Run, jump and dash/).waitFor();
    const downloadEvent = page.waitForEvent('download');
    await dialog.getByRole('button', { name: 'Download Markdown' }).click();
    const download = await downloadEvent;
    assert.equal(download.suggestedFilename(), 'little-worlds.md');
    await download.saveAs(`${output}/little-worlds.md`);
    await page.waitForTimeout(850);
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Compile · 3' }).click();
    await page.getByRole('heading', { name: 'Compiled preview' }).waitFor();
    await canvas.waitFor({ state: 'visible' });
    await page.waitForTimeout(700);

    await page.waitForTimeout(450);
    await page.getByRole('button', { name: 'Add an option' }).press('Enter');
    const typingRow = compare.locator('.typing-option');
    await typingRow.waitFor();
    const partial = await typingRow.innerText();
    assert.ok(partial.length > 0 && partial.length < 'Double jump'.length);
    await typingRow.waitFor({ state: 'detached' });
    const doubleJump = compare.getByRole('button', { name: /Double jump/ });
    assert.equal(await focused(doubleJump), true);
    assert.equal(await doubleJump.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.getByRole('group', { name: 'Decision options' }).count(), 0);
    await page.screenshot({ path: `${output}/added-option.png`, fullPage: true });
    await page.waitForTimeout(850);
    await page.getByRole('button', { name: 'Run experiment' }).click();
    await page.getByText(/Jump again in mid-air/).waitFor();
    await canvas.waitFor({ state: 'visible' });
    await game.press('Space');
    await page.waitForTimeout(320);
    await game.press('Space');
    await page.waitForTimeout(650);
    await page.getByRole('button', { name: 'Choose option' }).click();
    await page.getByRole('button', { name: 'Notebook', exact: true }).click();
    await dialog.getByText(/Chosen option: Double jump/).waitFor();
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Compile · 3' }).click();
    await page.getByRole('heading', { name: 'Compiled preview' }).waitFor();
    await page.getByText(/Jump again in mid-air/).waitFor();
    await canvas.waitFor({ state: 'visible' });
    await page.waitForTimeout(700);
    await page.getByRole('button', { name: 'Next question' }).press('Enter');
    assert.equal(await focused(level), true);
    assert.equal(await level.getAttribute('aria-expanded'), 'true');
    assert.deepEqual(errors, []);
    await context.close();
    await video.saveAs(`${output}/decision-flow.webm`);
    await video.delete();

    const phone = await browser.newContext({ ...devices['iPhone 13'], reducedMotion: 'reduce' });
    const mobile = await phone.newPage();
    await mobile.goto(baseURL);
    await mobile.getByRole('heading', { name: 'Little Worlds' }).waitFor();
    await mobile.evaluate(() => document.fonts.ready);
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await mobile.locator('canvas').waitFor({ state: 'visible' });
    await mobile.getByRole('group', { name: 'Core mechanic tools' }).getByRole('button', { name: 'Trade-offs' }).tap();
    await mobile.screenshot({ path: `${output}/phone.png`, fullPage: true });
    await mobile.getByRole('button', { name: 'Add an option' }).tap();
    await mobile.getByRole('group', { name: 'Compare options' }).getByRole('button', { name: /Double jump/ }).waitFor();
    assert.equal(await mobile.locator('.typing-option').count(), 0);
    assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await mobile.getByRole('button', { name: 'Run experiment' }).tap();
    await mobile.locator('canvas').waitFor({ state: 'visible' });
    await mobile.getByRole('button', { name: 'Jump', exact: true }).tap();
    await mobile.getByRole('link', { name: 'Back to decisions' }).tap();
    assert.equal(new URL(mobile.url()).hash, '#mechanic-details');
    await phone.close();
  } finally {
    await browser.close();
  }
} finally {
  await server?.close();
}
