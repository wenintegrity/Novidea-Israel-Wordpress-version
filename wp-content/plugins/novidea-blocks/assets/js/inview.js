/**
 * Plays small CSS animations when an element scrolls into view (the bento visuals).
 *
 * Markup API:
 * - data-nv-inview: this script adds "is-waiting" (the CSS holds the start state), then swaps it for
 *   "is-inview" once the element is on screen (the ring chart).
 * - data-nv-play: the visual plays on hover or keyboard focus (pure CSS). On touch screens, which have
 *   no hover, this script adds "is-inview" once it is on screen, so it plays once (owner, 30/12/2026).
 * - data-nv-once: plays once, on the first hover or keyboard focus of its card (pointer screens), or
 *   once on screen (touch): the signature (owner, 30/12/2026). Then it stays in its final state.
 * - Open API switches (.fv--switches): hovering a row that is off turns it on, and it stays on.
 * Without JavaScript, or with "reduce motion" turned on, nothing is added and the final state shows.
 */
(function () {
	'use strict';

	if (!('IntersectionObserver' in window)) return;
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	var all = function (selector) {
		return Array.prototype.slice.call(document.querySelectorAll(selector));
	};
	var els = all('[data-nv-inview]');
	if (window.matchMedia('(hover: none)').matches) {
		els = els.concat(all('[data-nv-play], [data-nv-once]'));
	} else {
		all('[data-nv-once]').forEach(function (el) {
			var card = el.closest('.feature-card') || el;
			var play = function () {
				el.classList.add('is-inview');
				card.removeEventListener('pointerenter', play);
				card.removeEventListener('focusin', play);
			};
			card.addEventListener('pointerenter', play);
			card.addEventListener('focusin', play);
		});
		all('.fv--switches li:not(.is-on)').forEach(function (row) {
			row.addEventListener('pointerenter', function () {
				row.classList.add('is-on');
			}, { once: true });
		});
	}
	if (!els.length) return;

	var observer = new IntersectionObserver(
		function (entries) {
			entries.forEach(function (entry) {
				if (!entry.isIntersecting) return;
				entry.target.classList.remove('is-waiting');
				entry.target.classList.add('is-inview');
				observer.unobserve(entry.target);
			});
		},
		{ rootMargin: '0px 0px -20% 0px' }
	);

	els.forEach(function (el) {
		if (el.hasAttribute('data-nv-inview')) {
			el.classList.add('is-waiting');
		}
		observer.observe(el);
	});
})();
