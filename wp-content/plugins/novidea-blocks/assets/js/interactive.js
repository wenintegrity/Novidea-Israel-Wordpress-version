/**
 * Interactive demos (blocks/interactive/render.php, docs/interactive-embeds.md), page side.
 *
 * Markup API:
 *   [data-nv-interactive]          the frame wrapper; its iframe has data-src until mounted
 *   [data-nv-interactive-toggle]   the pause / play button after the wrapper, invisible (class is-pending)
 *                                  until this runs; data-label-pause / data-label-play, a [data-nv-interactive-label]
 *
 * - Lazy mount: the iframe gets its src only when it comes within 250 px of the viewport, so p5.js and
 *   the sketch aren't downloaded for demos the visitor never reaches; and never before the page's load
 *   event, so a demo near the first screen doesn't compete with the hero picture (LCP). After load it
 *   also waits for the visitor's first scroll, pointer move, touch or key, or for an idle moment about
 *   3 s later: p5.js is about 1 MB to parse, and this keeps the page responsive while it settles
 *   (Total Blocking Time, 22/12/2026).
 * - Off-screen pause: the frame is told when it leaves or enters the viewport (NOVIDEA_SET_ACTIVE).
 * - Pause button (WCAG 2.2.2): NOVIDEA_SET_PAUSED. With "reduce motion" on, demos start paused.
 * The frame is sandboxed without allow-same-origin, so messages use targetOrigin '*'; they carry no data.
 */
(function () {
	'use strict';

	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	// Runs fn once the page has loaded (hero picture, styles, fonts), right away if it already has.
	function afterLoad(fn) {
		if (document.readyState === 'complete') {
			fn();
		} else {
			window.addEventListener('load', fn, { once: true });
		}
	}

	function setup(wrap) {
		var frame = wrap.querySelector('iframe[data-src]');
		if (!frame) {
			return;
		}
		var toggle = wrap.closest('.nv-interactive').querySelector('[data-nv-interactive-toggle]');
		var label = toggle && toggle.querySelector('[data-nv-interactive-label]');
		var active = false;
		var paused = reduce;

		function post(message) {
			if (frame.contentWindow && frame.getAttribute('src')) {
				frame.contentWindow.postMessage(message, '*');
			}
		}

		function sync() {
			post({ type: 'NOVIDEA_SET_ACTIVE', active: active });
			post({ type: 'NOVIDEA_SET_PAUSED', paused: paused });
		}

		function showToggle() {
			if (!toggle) {
				return;
			}
			toggle.classList.toggle('is-paused', paused);
			label.textContent = toggle.getAttribute(paused ? 'data-label-play' : 'data-label-pause');
			toggle.title = label.textContent; // icon-only button: the tooltip shows the action
		}

		frame.addEventListener('load', sync);

		if (toggle) {
			toggle.classList.remove('is-pending');
			showToggle();
			toggle.addEventListener('click', function () {
				paused = !paused;
				showToggle();
				post({ type: 'NOVIDEA_SET_PAUSED', paused: paused });
			});
		}

		function mount() {
			if (!frame.getAttribute('src')) {
				frame.setAttribute('src', frame.getAttribute('data-src'));
				frame.removeAttribute('data-src');
			}
		}

		if (!('IntersectionObserver' in window)) {
			active = true;
			afterLoad(function () {
				whenSettled(mount);
			});
			return;
		}

		var mountObserver = new IntersectionObserver(
			function (entries) {
				if (entries.some(function (e) { return e.isIntersecting; })) {
					mountObserver.disconnect();
					afterLoad(function () {
						whenSettled(mount);
					});
				}
			},
			{ rootMargin: '250px 0px' }
		);
		mountObserver.observe(wrap);

		new IntersectionObserver(function (entries) {
			active = entries[entries.length - 1].isIntersecting;
			post({ type: 'NOVIDEA_SET_ACTIVE', active: active });
		}).observe(wrap);
	}

	// Runs fn once, after load, at the first sign of a visitor or an idle moment about 3 s later.
	var ready = false;
	var waiting = [];
	function whenSettled(fn) {
		if (ready) {
			fn();
		} else {
			waiting.push(fn);
		}
	}
	function release() {
		if (ready) {
			return;
		}
		ready = true;
		EVENTS.forEach(function (type) {
			window.removeEventListener(type, release, listenerOptions);
		});
		waiting.splice(0).forEach(function (fn) {
			fn();
		});
	}
	var EVENTS = ['scroll', 'pointermove', 'pointerdown', 'touchstart', 'keydown', 'wheel'];
	var listenerOptions = { passive: true };
	EVENTS.forEach(function (type) {
		window.addEventListener(type, release, listenerOptions);
	});
	afterLoad(function () {
		window.setTimeout(function () {
			if ('requestIdleCallback' in window) {
				window.requestIdleCallback(release, { timeout: 2000 });
			} else {
				release();
			}
		}, 3000);
	});

	document.querySelectorAll('[data-nv-interactive]').forEach(setup);
})();
