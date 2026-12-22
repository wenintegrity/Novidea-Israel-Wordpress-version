// Page speed test for the live site: Google PageSpeed Insights (the same Lighthouse test as
// pagespeed.web.dev), or Lighthouse on this computer with --local.
//
//   npm run speed                       all pages, mobile, PageSpeed Insights
//   npm run speed -- --desktop          desktop instead of mobile
//   npm run speed -- --runs=3           3 runs per page, reports the median (lab scores vary run to run)
//   npm run speed -- --local            Lighthouse here (Playwright's Chromium), no API key needed
//   npm run speed -- solution ai        only these pages (home page: home)
//
// API key: PageSpeed Insights without a key shares one small daily quota with everyone and often
// answers 429. A key is free (Google Cloud console → APIs & Services → enable "PageSpeed Insights
// API" → Credentials → API key, restricted to that API). Put it in .claude/PageSpeed-API-Key.txt
// (git-ignored) or in the PAGESPEED_API_KEY environment variable. Never commit it or paste it in chat.
//
// Field data (real Chrome users, CrUX) is shown when Google has enough visits for the page.

import { existsSync, readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const SITE = 'https://novidea.co.il';
const PAGES = [ '/', '/solution', '/capabilities', '/ai', '/why-novidea', '/israel', '/contact' ];

const args = process.argv.slice( 2 );
const strategy = args.includes( '--desktop' ) ? 'desktop' : 'mobile';
const local = args.includes( '--local' );
const runs = Math.max( 1, Number( ( args.find( ( a ) => a.startsWith( '--runs=' ) ) || '--runs=1' ).split( '=' )[ 1 ] ) || 1 );
// Page names without a leading slash: Git Bash turns '/solution' into a Windows path.
const pages = args.filter( ( a ) => ! a.startsWith( '--' ) ).map( ( a ) => a.split( /[\\/]/ ).pop() ).map( ( a ) => ( a === 'home' || a === '' ? '/' : '/' + a ) );
const targets = ( pages.length ? pages : PAGES ).map( ( p ) => SITE + p );

const keyFile = '.claude/PageSpeed-API-Key.txt';
const apiKey = process.env.PAGESPEED_API_KEY || ( existsSync( keyFile ) ? readFileSync( keyFile, 'utf8' ).trim() : '' );

const CATEGORIES = [ 'performance', 'accessibility', 'best-practices', 'seo' ];
const METRICS = {
	FCP: 'first-contentful-paint',
	LCP: 'largest-contentful-paint',
	TBT: 'total-blocking-time',
	CLS: 'cumulative-layout-shift',
	SI: 'speed-index',
};

async function viaPageSpeed( url ) {
	const q = new URLSearchParams( { url, strategy } );
	CATEGORIES.forEach( ( c ) => q.append( 'category', c ) );
	if ( apiKey ) {
		q.set( 'key', apiKey );
	}
	const res = await fetch( 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?' + q );
	const json = await res.json();
	if ( json.error ) {
		const hint = json.error.code === 429 && ! apiKey ? ' (no API key: see the top of scripts/speed-test.mjs, or use --local)' : '';
		throw new Error( `PageSpeed Insights ${ json.error.code }: ${ json.error.message.split( '.' )[ 0 ] }${ hint }` );
	}
	return { lhr: json.lighthouseResult, field: json.loadingExperience };
}

function viaLocalLighthouse( url ) {
	const require = createRequire( import.meta.url );
	const chrome = require( 'playwright' ).chromium.executablePath();
	const dir = mkdtempSync( join( tmpdir(), 'nv-speed-' ) );
	const out = join( dir, 'report.json' );
	try {
		execFileSync(
			process.execPath,
			[ require.resolve( 'lighthouse/cli/index.js' ), url, `--only-categories=${ CATEGORIES.join( ',' ) }`, ...( strategy === 'desktop' ? [ '--preset=desktop' ] : [ '--form-factor=mobile' ] ),
				'--output=json', `--output-path=${ out }`, '--chrome-flags=--headless=new --no-sandbox', '--quiet' ],
			{ env: { ...process.env, CHROME_PATH: chrome }, stdio: 'ignore' }
		);
		return { lhr: JSON.parse( readFileSync( out, 'utf8' ) ), field: null };
	} finally {
		rmSync( dir, { recursive: true, force: true } );
	}
}

const median = ( list ) => {
	const s = [ ...list ].sort( ( a, b ) => a - b );
	return s[ Math.floor( ( s.length - 1 ) / 2 ) ];
};

const fmt = {
	FCP: ( v ) => ( v / 1000 ).toFixed( 1 ) + ' s',
	LCP: ( v ) => ( v / 1000 ).toFixed( 1 ) + ' s',
	SI: ( v ) => ( v / 1000 ).toFixed( 1 ) + ' s',
	TBT: ( v ) => Math.round( v ) + ' ms',
	CLS: ( v ) => v.toFixed( 3 ),
};

console.log( `${ local ? 'Lighthouse (local)' : 'PageSpeed Insights' } · ${ strategy } · ${ runs } run(s) per page, median${ ! local && ! apiKey ? ' · no API key' : '' }\n` );
console.log( [ 'page'.padEnd( 14 ), 'perf', 'a11y', 'bp ', 'seo', ...Object.keys( METRICS ).map( ( k ) => k.padEnd( 7 ) ), 'field (real users, p75)' ].join( '  ' ) );

let failed = false;
for ( const url of targets ) {
	const results = [];
	try {
		for ( let i = 0; i < runs; i++ ) {
			results.push( local ? viaLocalLighthouse( url ) : await viaPageSpeed( url ) );
		}
	} catch ( e ) {
		console.log( url.replace( SITE, '' ).padEnd( 14 ), e.message );
		failed = true;
		continue;
	}
	const score = ( c ) => median( results.map( ( r ) => Math.round( ( r.lhr.categories[ c ]?.score ?? 0 ) * 100 ) ) );
	const metric = ( id ) => median( results.map( ( r ) => r.lhr.audits[ id ].numericValue ) );
	const field = results[ 0 ].field?.metrics;
	const fieldText = field
		? [ [ 'LCP', 'LARGEST_CONTENTFUL_PAINT_MS', ( v ) => ( v / 1000 ).toFixed( 1 ) + 's' ], [ 'INP', 'INTERACTION_TO_NEXT_PAINT', ( v ) => v + 'ms' ], [ 'CLS', 'CUMULATIVE_LAYOUT_SHIFT_SCORE', ( v ) => ( v / 100 ).toFixed( 2 ) ] ]
			.filter( ( [ , k ] ) => field[ k ] )
			.map( ( [ n, k, f ] ) => `${ n } ${ f( field[ k ].percentile ) }` )
			.join( ', ' )
		: 'not enough visits yet';
	console.log( [
		( url.replace( SITE, '' ) || '/' ).padEnd( 14 ),
		String( score( 'performance' ) ).padStart( 4 ),
		String( score( 'accessibility' ) ).padStart( 4 ),
		String( score( 'best-practices' ) ).padStart( 3 ),
		String( score( 'seo' ) ).padStart( 3 ),
		...Object.entries( METRICS ).map( ( [ k, id ] ) => fmt[ k ]( metric( id ) ).padEnd( 7 ) ),
		fieldText,
	].join( '  ' ) );
}

console.log( '\nTargets (AGENTS.md §3.4, mobile): performance ≥ 90, accessibility 100, SEO 100, best practices ≥ 95; LCP < 2.5 s, CLS < 0.1, TBT < 200 ms.' );
console.log( 'SEO stays below 100 while Settings → Reading → "Discourage search engines" is on (until launch).' );
process.exitCode = failed ? 1 : 0;
