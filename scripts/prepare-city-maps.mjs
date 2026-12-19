import { readFile, mkdir, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import sharp from 'sharp';

// Keep these maps out of public/. The authenticated route serves optimized copies.
const maps = JSON.parse(await readFile('content/world-lore/city-maps.json', 'utf8'));
for (const map of maps) {
  const source = resolve('content/world-lore/cities', map.source);
  const target = resolve('.generated/city-maps', map.city, `${map.id}.webp`);
  const input = await stat(source);
  const output = await stat(target).catch(() => null);
  if (output && output.mtimeMs >= input.mtimeMs) continue;
  await mkdir(dirname(target), { recursive: true });
  await sharp(source).webp({ quality: 92 }).toFile(target);
}
console.log(`Prepared ${maps.length} private city maps.`);
