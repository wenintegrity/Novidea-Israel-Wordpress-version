/**
 * Runtime of the interactive demo frame (frame.html), novidea/interactive block.
 *
 * 1. Reads ?asset=<id>&v=<version>, accepts only the ids below (keep in step with
 *    novidea_interactive_assets() in blocks/interactive/render.php).
 * 2. Loads p5.js (vendor/, self-hosted, ADR 0003) and waits for the site font (vendor/rubik.css), then
 *    loads the sketch (sketches/<id>.js).
 * 3. Runs the sketch only when it should, by stopping p5's draw loop (noLoop) otherwise:
 *    - the page says the frame is off screen:  { type: 'NOVIDEA_SET_ACTIVE', active: false }
 *    - the visitor pressed pause (or has "reduce motion" on): { type: 'NOVIDEA_SET_PAUSED', paused: true }
 *    - the browser tab is hidden.
 *    While paused, the first 1.8 s entrance still plays, and pointer movement or a click runs it for a
 *    moment so hover and clicks still answer.
 * Messages are accepted only from the parent page (the frame is sandboxed, without allow-same-origin).
 * frame.css gives the canvas a violet arrow cursor with a gold outline (cursor-arrow.svg). frame.html is loaded
 * with ?v=<this file's version>, so change this file (or this comment) whenever frame.html changes.
 * frame.html loads this file as frame.js?v=N: bump N there on every change here, or browsers and the CDN
 * keep running the old copy (it is cached for a year).
 */
(function () {
	'use strict';

	var ASSETS = ['pension-portfolio', 'novi-assistant', 'product-flow', 'quote-flow'];
	var ENTRANCE_MS = 1800;
	var BURST_MS = 1200;

	var params = new URLSearchParams(window.location.search);
	var asset = params.get('asset') || '';
	var version = (params.get('v') || '').replace(/[^0-9A-Za-z.\-]/g, '');
	if (ASSETS.indexOf(asset) < 0) {
		return;
	}

	var state = {
		active: true,
		paused: false,
		burstUntil: 0,
		startedAt: 0,
		inst: null
	};

	function now() {
		return window.performance ? window.performance.now() : Date.now();
	}

	function shouldRun() {
		if (!state.active || document.hidden) {
			return false;
		}
		var t = now();
		return !state.paused || t - state.startedAt < ENTRANCE_MS || t < state.burstUntil;
	}

	function update() {
		if (!state.inst) {
			return;
		}
		var run = shouldRun();
		if (run && !state.inst.isLooping()) {
			state.inst.loop();
		} else if (!run && state.inst.isLooping()) {
			// Stop now: the browser may not run another frame of an off-screen frame for a while.
			state.inst.noLoop();
		}
	}

	function burst() {
		state.burstUntil = now() + BURST_MS;
		update();
	}

	window.addEventListener('message', function (event) {
		if (event.source !== window.parent || !event.data || typeof event.data !== 'object') {
			return;
		}
		if (event.data.type === 'NOVIDEA_SET_ACTIVE') {
			state.active = !!event.data.active;
		} else if (event.data.type === 'NOVIDEA_SET_PAUSED') {
			state.paused = !!event.data.paused;
		} else {
			return;
		}
		update();
	});
	document.addEventListener('visibilitychange', update);
	window.addEventListener('pointermove', burst, { passive: true });
	window.addEventListener('pointerdown', burst, { passive: true });

	function load(src, done) {
		var script = document.createElement('script');
		script.src = src + (version ? '?ver=' + encodeURIComponent(version) : '');
		script.async = false;
		script.onload = done;
		document.body.appendChild(script);
	}

	// The site font (vendor/rubik.css, embedded). Canvas text doesn't redraw when a font arrives, so the
	// sketch starts only after Rubik has loaded (or failed, or 2 s passed): no swap from the fallback.
	// The sketches call textFont(window.NOVIDEA_FONT || 'sans-serif'); p5 takes one family name only.
	var FONT = 'Rubik Variable';
	var FONT_SAMPLE = 'אבג abc 123';
	var pending = 2;

	function ready() {
		pending -= 1;
		if (pending === 0) {
			startSketch();
		}
	}

	function loadFont() {
		var fonts = document.fonts;
		var done = false;
		function finish(ok) {
			if (!done) {
				done = true;
				window.NOVIDEA_FONT = ok ? FONT : 'sans-serif';
				ready();
			}
		}
		if (!fonts || !fonts.load) {
			finish(false);
			return;
		}
		window.setTimeout(function () {
			finish(false);
		}, 2000);
		Promise.all([
			fonts.load('400 16px "' + FONT + '"', FONT_SAMPLE),
			fonts.load('700 16px "' + FONT + '"', FONT_SAMPLE)
		]).then(
			function (faces) {
				finish(faces[0].length > 0 && faces[1].length > 0);
			},
			function () {
				finish(false);
			}
		);
	}

	loadFont();

	load('vendor/p5.min.js', function () {
		// The sketches don't use motion sensors. Without these handlers p5 adds no devicemotion /
		// deviceorientation listeners, which the sandbox refuses with a console error.
		window.p5.prototype._ondevicemotion = undefined;
		window.p5.prototype._ondeviceorientation = undefined;
		// Before every frame: stop the loop when the sketch shouldn't run (the current frame still draws).
		window.p5.prototype.registerMethod('pre', function () {
			if (!state.inst) {
				state.inst = this;
				state.startedAt = now();
			}
			if (!shouldRun()) {
				this.noLoop();
			}
		});
		ready();
	});

	function startSketch() {
		load('sketches/' + asset + '.js', function () {
			// p5 global mode starts on window load; start it here if load has already passed.
			if (!window.p5.instance) {
				new window.p5();
			}
		});
	}
})();
