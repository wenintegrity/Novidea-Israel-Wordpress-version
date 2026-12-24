// Blog post picture in the house style (docs/blog-images.md): an AI render on the lilac gradient,
// then a 1600×840 card with the Novidea logo at the left. Output is a JPEG ready for the media library.
//
//   node scripts/blog-image.mjs --subject "a tablet showing an abstract form…" --out C:/path/post-slug.jpg
//   node scripts/blog-image.mjs --bg C:/path/render.jpg --out C:/path/post-slug.jpg   (card only, no AI call)
//
// --subject  what is in the picture: objects only, no brands, people's faces or text (the style is fixed below)
// --bg       an existing render to use instead of generating one
// --out      the finished card (the raw render is saved next to it as <name>-render.jpg)
//
// Needs the gemini-api CLI with a key (each render costs a few US cents) and Playwright from npm install.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

// The fixed style. Change it here (and in docs/blog-images.md) only with the owner's approval.
export const STYLE = [
	'Soft 3D render in a premium minimal illustration style (smooth matte materials, rounded simplified forms):',
	'%SUBJECT%.',
	'No real brand, no logos, no readable text, no letters or numbers.',
	'Colours: deep indigo-navy (#1A1440), lavender (#AFA3FF) and white, with small warm gold (#DEA73A) accents.',
	'Objects in the right half of the frame; the left half is empty background.',
	'Background: smooth seamless gradient from almost white at the top left through pale lilac (#EEEBFF) to lavender (#D9D2FF),',
	'very faint warm cream glow at the bottom left. Soft contact shadows. Calm, clean, wide composition.',
].join( ' ' );

const args = Object.fromEntries(
	process.argv.slice( 2 ).reduce( ( acc, a, i, all ) => ( a.startsWith( '--' ) ? [ ...acc, [ a.slice( 2 ), all[ i + 1 ] ] ] : acc ), [] )
);
if ( ! args.out || ( ! args.subject && ! args.bg ) ) {
	console.error( 'Usage: node scripts/blog-image.mjs (--subject "…" | --bg render.jpg) --out card.jpg' );
	process.exit( 2 );
}

const root = resolve( dirname( fileURLToPath( import.meta.url ) ), '..' );
const out = resolve( args.out );
let bg = args.bg ? resolve( args.bg ) : '';

if ( ! bg ) {
	const cli = process.env.LOCALAPPDATA ? join( process.env.LOCALAPPDATA, 'Programs', 'gemini-api', 'gemini-api.exe' ) : 'gemini-api';
	bg = join( dirname( out ), basename( out, '.jpg' ) + '-render.jpg' );
	const prompt = STYLE.replace( '%SUBJECT%', args.subject.replace( /\.$/, '' ) );
	execFileSync( existsSync( cli ) ? cli : 'gemini-api', [ 'image', prompt, '--aspect-ratio', '16:9', '--image-size', '2K', '--output-mime-type', 'image/jpeg', '--out', bg ], { stdio: 'inherit' } );
}

// The card: render as background (anchored right of centre), logo 440 px wide, 150 px from the left edge.
const shapes = readFileSync( join( root, 'wp-content/themes/novidea-israel/assets/images/logo-shapes.svg' ), 'utf8' );
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0}
.c{position:relative;width:1600px;height:840px;overflow:hidden;background:url("${ pathToFileURL( bg ).href }") 70% 55%/cover no-repeat}
.l{position:absolute;left:150px;top:50%;width:440px;transform:translateY(-50%)}.logo__wordmark{fill:#0f1238}.logo__mark{fill:#dea73a}</style></head>
<body><div class="c"><svg class="l" viewBox="0 0 1398.33333 462.8661">${ shapes }</svg></div></body></html>`;
const tmp = join( dirname( out ), '.blog-image-card.html' );
writeFileSync( tmp, html );
const browser = await chromium.launch();
const page = await browser.newPage( { viewport: { width: 1600, height: 840 } } );
await page.goto( pathToFileURL( tmp ).href );
await page.waitForTimeout( 300 );
await page.screenshot( { path: out, type: 'jpeg', quality: 86 } );
await browser.close();
rmSync( tmp );
console.log( out );
