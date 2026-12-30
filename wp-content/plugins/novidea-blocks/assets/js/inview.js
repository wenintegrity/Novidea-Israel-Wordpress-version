/**
 * Plays a small CSS animation when an element scrolls into view (the bento ring chart).
 *
 * Markup API: data-nv-inview on the element. This script adds "is-waiting" (the CSS holds the start
 * state), then swaps it for "is-inview" once the element is on screen. Without JavaScript, or with
 * "reduce motion" turned on, nothing is added and the final state simply shows.
 */
(function () {
	'use strict';

	var els = document.querySelectorAll('[data-nv-inview]');
	if (!els.length || !('IntersectionObserver' in window)) return;
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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
		el.classList.add('is-waiting');
		observer.observe(el);
	});
})();
