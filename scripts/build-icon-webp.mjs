/**
 * Makes the WebP copies of the brand icons the site serves: assets/icons/<id>[.on-dark].webp,
 * 128 x 128 (twice the 64 px they are shown at) from the 350 x 350 PNG sources, which stay for the
 * block editor and as the master files. Run after adding or changing an icon PNG:
 *   node scripts/build-icon-webp.mjs
 * Uses the Chromium that Playwright already installed (canvas WebP encoder), so no image library.
 * Why (28/12/2026): Lighthouse "improve image delivery", 350 px PNGs of 5 to 18 KB shown at 64 px.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const SIZE = 128;
const QUALITY = 0.9;
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../wp-content/plugins/novidea-blocks/assets/icons');
const pngs = fs.readdirSync(dir).filter((f) => f.endsWith('.png'));

const browser = await chromium.launch();
const page = await browser.newPage();
let before = 0;
let after = 0;
for (const file of pngs) {
	const png = fs.readFileSync(path.join(dir, file));
	const dataUrl = await page.evaluate(
		async ({ b64, size, quality }) => {
			const img = new Image();
			img.src = 'data:image/png;base64,' + b64;
			await img.decode();
			// Halve in steps, then the last step to the target size: sharper than one big jump.
			let src = img;
			let w = img.naturalWidth;
			while (w / 2 >= size) {
				const c = new OffscreenCanvas(Math.round(w / 2), Math.round(w / 2));
				const ctx = c.getContext('2d');
				ctx.imageSmoothingQuality = 'high';
				ctx.drawImage(src, 0, 0, c.width, c.height);
				src = c;
				w = c.width;
			}
			const out = document.createElement('canvas');
			out.width = out.height = size;
			const ctx = out.getContext('2d');
			ctx.imageSmoothingQuality = 'high';
			ctx.drawImage(src, 0, 0, size, size);
			return out.toDataURL('image/webp', quality);
		},
		{ b64: png.toString('base64'), size: SIZE, quality: QUALITY }
	);
	const webp = Buffer.from(dataUrl.split(',')[1], 'base64');
	fs.writeFileSync(path.join(dir, file.replace(/\.png$/, '.webp')), webp);
	before += png.length;
	after += webp.length;
}
await browser.close();
console.log(`${pngs.length} icons: ${Math.round(before / 1024)} KB of PNG -> ${Math.round(after / 1024)} KB of WebP`);
