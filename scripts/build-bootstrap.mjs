/**
 * Builds the trimmed Bootstrap stylesheets the site serves (ADR 0004):
 *   wp-content/themes/novidea-israel/assets/css/vendor/bootstrap.rtl.trim.css  (Hebrew, is_rtl())
 *   wp-content/themes/novidea-israel/assets/css/vendor/bootstrap.trim.css      (English, later)
 * from the unchanged Bootstrap 5.3.9 files in node_modules (byte-identical to the jsDelivr files of
 * ADR 0001), keeping only the rules whose selectors match a class, element or attribute that appears in:
 *   1. our code: the theme and the blocks plugin (PHP templates, render.php, includes, front-end JS);
 *   2. the live site: every page and post listed in the sitemap, so classes typed in wp-admin
 *      content are kept too (skipped with a warning when offline; use --no-live to skip on purpose);
 *   3. the safelist below: classes Bootstrap's own JavaScript adds while it runs.
 *
 *   npm run build:bootstrap
 *
 * Run it again, then commit the two files, whenever code or content starts using a Bootstrap class
 * that wasn't used before (a missing class shows as unstyled markup on the page).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PurgeCSS } from 'purgecss';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://novidea.co.il';
const theme = 'wp-content/themes/novidea-israel';
const plugin = 'wp-content/plugins/novidea-blocks';
const outDir = path.join(root, theme, 'assets/css/vendor');

const codeGlobs = [
	`${theme}/*.php`,
	`${theme}/inc/**/*.php`,
	`${theme}/template-parts/**/*.php`,
	`${theme}/assets/js/**/*.js`,
	`${plugin}/blocks/**/*.php`,
	`${plugin}/includes/**/*.php`,
	`${plugin}/assets/js/**/*.js`,
].map((g) => path.join(root, g).replace(/\\/g, '/'));

// Classes Bootstrap's JavaScript adds or needs at run time (offcanvas menu, carousel, collapse, fades).
const safelist = {
	standard: ['show', 'showing', 'hiding', 'fade', 'active', 'collapsing', 'pointer-event', 'offcanvas-backdrop'],
	greedy: [/^carousel-item-/],
};

// Bootstrap components the site doesn't use, but whose names are ordinary words in our code and texts
// ("progress", "card", "alert"), so PurgeCSS would keep them. Remove a name here before using that component.
// Not here: names that are also HTML elements in blog posts (table, figure, blockquote), whose resets are needed.
const blocklist = ['progress', 'legend', 'card', 'breadcrumb', 'badge', 'alert', 'tooltip', 'placeholder', 'btn-check'].map((name) => new RegExp(`^\\.?${name}$`));

// Custom properties nothing reads (Bootstrap's unused palette and component settings): checked against the
// trimmed CSS itself, our CSS, templates and scripts, and Bootstrap's own JavaScript.
const readers = [...codeGlobs, ...['theme', 'plugin'].map((k) => path.join(root, k === 'theme' ? theme : plugin, '**/*.css').replace(/\\/g, '/'))]
	.flatMap((g) => fs.globSync(g))
	.filter((f) => !/[\\/](vendor|build)[\\/]/.test(f))
	.concat(path.join(root, 'node_modules/bootstrap/dist/js/bootstrap.bundle.js'))
	.map((f) => fs.readFileSync(f, 'utf8'))
	.join('\n');

function dropUnreadVariables(css) {
	for (;;) {
		const next = css.replace(/(--bs-[\w-]+):[^;}]*(;|(?=\}))/g, (decl, name) =>
			new RegExp(`${name}(?![\\w-])(?!\\s*:)`).test(css) || new RegExp(`${name}(?![\\w-])(?!\\s*:)`).test(readers) ? decl : ''
		);
		if (next === css) {
			return css.replace(/[^{}]+\{\}/g, '');
		}
		css = next; // removing one can leave another unread
	}
}

async function livePages() {
	if (process.argv.includes('--no-live')) {
		return [];
	}
	try {
		const index = await (await fetch(`${SITE}/wp-sitemap.xml`)).text();
		const maps = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
		const urls = new Set([`${SITE}/`]);
		for (const map of maps) {
			const xml = await (await fetch(map)).text();
			for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
				urls.add(m[1]);
			}
		}
		const pages = [];
		for (const url of urls) {
			const res = await fetch(url);
			if (res.ok) {
				pages.push({ raw: await res.text(), extension: 'html' });
			}
		}
		console.log(`Live site: ${pages.length} pages read from the sitemap.`);
		return pages;
	} catch (err) {
		console.warn(`Live site not read (${err.message}): only code and the safelist are used.`);
		return [];
	}
}

const live = await livePages();
fs.mkdirSync(outDir, { recursive: true });

for (const [src, out] of [
	['bootstrap.rtl.min.css', 'bootstrap.rtl.trim.css'],
	['bootstrap.min.css', 'bootstrap.trim.css'],
]) {
	const file = path.join(root, 'node_modules/bootstrap/dist/css', src);
	const [result] = await new PurgeCSS().purge({
		content: [...codeGlobs, ...live],
		css: [file],
		safelist,
		blocklist,
		// Keep every custom property (our brand layer reads and overrides --bs-*), keyframe and font face.
		variables: false,
		keyframes: false,
		fontFace: false,
	});
	const css = dropUnreadVariables(result.css.replace(/\/\*# sourceMappingURL=.*?\*\/\s*$/, '').trim());
	const header = `/*! Bootstrap v5.3.9 (https://getbootstrap.com/), MIT licence, (c) The Bootstrap Authors.
 * Trimmed to the rules this site uses by scripts/build-bootstrap.mjs from dist/css/${src}. Don't edit: rebuild. */\n`;
	fs.writeFileSync(path.join(outDir, out), header + css + '\n');
	const before = fs.statSync(file).size;
	const after = Buffer.byteLength(header + css);
	console.log(`${out}: ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB`);
}
