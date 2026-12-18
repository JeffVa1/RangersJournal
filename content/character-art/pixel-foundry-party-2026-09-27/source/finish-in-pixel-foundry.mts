import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

// Artwork is generated from the campaign references, then imported, named,
// saved, reopened and exported by the real Pixel Foundry desktop application.
// Native file-dialog responses follow Pixel Foundry's own desktop smoke workflow.
const pf = process.env.PIXEL_FOUNDRY_DIR || 'C:/Users/crook/Repos/GameDevTools/PixelFoundry';
const source = path.dirname(fileURLToPath(import.meta.url));
const out = path.dirname(source);
const { _electron: electron } = await import(pathToFileURL(path.join(pf, 'node_modules/playwright/index.mjs')).href);
const { deserialize, serialize } = await import(pathToFileURL(path.join(pf, 'src/engine.ts')).href);
const names = ['Rellim', 'Ace', 'Kaelthar', 'Elyndor', 'Evander'];
await mkdir(path.join(out, 'verification'), { recursive: true });
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
const profile = path.join(pf, 'output', 'party-portraits-20260927', `profile-${Date.now()}`);
const app = await electron.launch({ args: [pf, `--user-data-dir=${profile}`], cwd: pf, env });
const receipts: any[] = [];
try {
  const page = await app.firstWindow();
  page.setDefaultTimeout(60000);
  const errors: string[] = [];
  page.on('pageerror', (e: Error) => errors.push(e.message));
  await page.locator('#art-canvas').waitFor();
  await app.evaluate(({ dialog }: any) => {
    (globalThis as any).__portraitOriginalOpen = dialog.showOpenDialog;
    (globalThis as any).__portraitOriginalSave = dialog.showSaveDialog;
  });
  const open = async (file: string) => {
    await app.evaluate(({ dialog }: any, file: string) => {
      dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [file] });
    }, file);
    await page.locator('[data-action="open"]').first().click();
  };
  const saveTarget = async (file: string) => {
    await app.evaluate(({ dialog }: any, file: string) => {
      dialog.showSaveDialog = async () => ({ canceled: false, filePath: file });
    }, file);
  };
  for (const name of names) {
    const original = path.join(source, `${name}.png`);
    const originalBytes = await readFile(original);
    const width = originalBytes.readUInt32BE(16), height = originalBytes.readUInt32BE(20);
    if (width !== 1024 || height !== 1536) throw new Error(`${name}: unexpected original dimensions`);
    await open(original);
    await page.waitForFunction((name: string) => document.querySelector('.project-tab.active .tab-name')?.textContent === name, name);
    await page.waitForFunction(() => document.querySelector('#canvas-size-label')?.textContent === '1024 × 1536');
    await page.locator('.layer.active .layer-name').dblclick();
    await page.locator('#name-value').fill(`${name} illustration`);
    await page.locator('[data-choice="confirm"]').click();
    await page.locator('#modal').waitFor({ state: 'hidden' });
    await page.locator('[data-action="fit"]').first().click();
    const projectFile = path.join(out, `${name}.pxf`);
    await saveTarget(projectFile);
    await page.locator('[data-action="save"]').first().click();
    await page.waitForFunction(() => document.querySelector('#save-status')?.textContent === 'Project saved');
    const saved = deserialize(await readFile(projectFile, 'utf8'));
    if (saved.width !== width || saved.height !== height || saved.layers.length !== 1 || saved.frames.length !== 1) throw new Error(`${name}: native shape mismatch`);
    const layerHash = createHash('sha256').update(Buffer.from(saved.frames[0].cels[0].buffer)).digest('hex');
    const roundtrip = deserialize(serialize(saved));
    if (createHash('sha256').update(Buffer.from(roundtrip.frames[0].cels[0].buffer)).digest('hex') !== layerHash) throw new Error(`${name}: native roundtrip changed pixels`);
    // Close the imported document and reopen the saved native PXF before exporting.
    await page.locator('.project-tab.active [data-close-tab]').click();
    await open(projectFile);
    await page.waitForFunction((name: string) => document.querySelector('.project-tab.active .tab-name')?.textContent === name, name);
    await page.waitForFunction(() => document.querySelector('#save-status')?.textContent === 'Project saved');
    await page.locator('[data-action="fit"]').first().click();
    const exports: any[] = [];
    for (const scale of [2, 4]) {
      const destination = path.join(out, `${name}-${width * scale}x${height * scale}.png`);
      await saveTarget(destination);
      await page.locator('[data-action="export"]').first().click();
      await page.locator('#export-scale').selectOption(String(scale));
      await page.locator('[data-action="confirm-export"]').click();
      await page.locator('#modal').waitFor({ state: 'hidden' });
      const exported = await readFile(destination);
      if (exported.readUInt32BE(16) !== width * scale || exported.readUInt32BE(20) !== height * scale) throw new Error(`${name}: export dimensions mismatch`);
      // Exhaustively compare every exported pixel against the original using
      // Electron's decoder on both sides, and verify true nearest-neighbor blocks.
      const pixelCheck = await app.evaluate(async ({ nativeImage }: any, input: any) => {
        const a = nativeImage.createFromDataURL(input.original);
        const b = nativeImage.createFromDataURL(input.destination);
        const rawA = a.toBitmap(), rawB = b.toBitmap();
        const wa = a.getSize().width, wb = b.getSize().width, hb = b.getSize().height;
        let maxChannelDelta = 0, changedPixels = 0;
        for (let y = 0; y < hb; y++) {
          const sy = Math.floor(y / input.scale) * wa;
          for (let x = 0; x < wb; x++) {
            const i = (sy + Math.floor(x / input.scale)) * 4, j = (y * wb + x) * 4;
            let changed = false;
            for (let c = 0; c < 4; c++) {
              const delta = Math.abs(rawA[i + c] - rawB[j + c]);
              if (delta) changed = true;
              if (delta > maxChannelDelta) maxChannelDelta = delta;
            }
            if (changed) changedPixels++;
          }
        }
        return { maxChannelDelta, changedPixels, checkedPixels: wb * hb, scale: input.scale };
      }, { original: 'data:image/png;base64,' + originalBytes.toString('base64'), destination: 'data:image/png;base64,' + exported.toString('base64'), scale });
      if (pixelCheck.maxChannelDelta !== 0) throw new Error(`${name}: exported pixels changed: ${JSON.stringify(pixelCheck)}`);
      exports.push({ file: path.basename(destination), width: width * scale, height: height * scale, bytes: exported.length, sha256: createHash('sha256').update(exported).digest('hex'), pixelCheck });
      console.log(`EXPORTED ${name} ${width * scale} x ${height * scale}; exact pixel match`);
    }
    await page.screenshot({ path: path.join(out, 'verification', `${name}-PixelFoundry.png`) });
    receipts.push({ name, project: path.basename(projectFile), width, height, layers: saved.layers.map((l: any) => l.name), nativeBytes: (await stat(projectFile)).size, layerHash, savedAndReopenedInPixelFoundry: true, sourceSha256: createHash('sha256').update(originalBytes).digest('hex'), nativeRoundtrip: true, exports });
    await writeFile(path.join(out, 'verification.json'), JSON.stringify({ createdAt: new Date().toISOString(), application: 'Pixel Foundry', artworkGeneration: 'Built-in image generation using the current campaign portraits as visual references', rendererErrors: errors, characters: receipts }, null, 2) + '\n');
  }
  // A labeled contact sheet for reviewing the five separate artworks together.
  const items = await Promise.all(names.map(async name => ({ name, data: 'data:image/png;base64,' + (await readFile(path.join(source, `${name}.png`))).toString('base64') })));
  const preview = await page.evaluate(async (items: any[]) => {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 744;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#131923'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#f0e6d3'; ctx.font = '600 27px Georgia'; ctx.fillText('THE FIFTH FLAME', 32, 40);
    ctx.fillStyle = '#9eacbc'; ctx.font = '15px Segoe UI'; ctx.fillText('THE SHATTERED CROWN  /  PIXEL ART PORTRAIT COLLECTION', 32, 65);
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < items.length; i++) {
      const img = new Image(); img.src = items[i].data; await img.decode();
      const x = 32 + i * 400;
      ctx.drawImage(img, x, 92, 384, 576);
      ctx.fillStyle = '#f0e6d3'; ctx.font = '600 21px Segoe UI'; ctx.fillText(items[i].name.toUpperCase(), x, 705);
    }
    return c.toDataURL('image/png');
  }, items);
  await writeFile(path.join(out, 'Party-preview.png'), Buffer.from(preview.split(',')[1], 'base64'));
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(`VERIFIED ${receipts.length} native projects and ${receipts.reduce((n, r) => n + r.exports.length, 0)} exports; zero renderer errors`);
  await app.evaluate(({ dialog }: any) => {
    dialog.showOpenDialog = (globalThis as any).__portraitOriginalOpen;
    dialog.showSaveDialog = (globalThis as any).__portraitOriginalSave;
  });
} finally {
  await app.close();
}
