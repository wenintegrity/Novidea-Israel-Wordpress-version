/**
 * Scroll-entrance animations (docs/design-system.md §6.1). No library: IntersectionObserver plus the
 * Web Animations API (the Astro site used Motion for the same effect).
 *
 * Markup API:
 *   data-animate="fade-up | fade-in | zoom-in | fade-start | fade-end"   animate one element
 *   data-animate-children="soft"                                          soft entrance, each child on its
 *                                                                         own as it scrolls in (/solution cards)
 *   data-animate-children="<type>"                                        animate each child in turn
 *   data-animate-delay="0.1"                                              extra delay in seconds
 *
 * "start" and "end" follow the reading direction: in Hebrew, fade-start enters from the right.
 *
 * Progressive enhancement: nothing is hidden by CSS. This script hides only elements that are still
 * below the fold when it runs, then reveals them as they scroll in. Without JavaScript, or with
 * "reduce motion" turned on, everything is simply visible.
 */
(function () {
	'use strict';

	if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	var KINDS = ['fade-up', 'fade-in', 'zoom-in', 'fade-start', 'fade-end', 'soft'];
	var DISTANCE = 24; // px
	var DURATION = 600; // ms
	var STAGGER = 80; // ms between children
	var EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)'; // = --ease-out token
	// "soft": a short rise and a slight scale, slower and gentler (owner, 23/12/2026)
	var SOFT = { distance: 12, scale: 0.98, duration: 900, stagger: 120, ease: 'cubic-bezier(0.22, 1, 0.36, 1)' };

	var rtl = document.documentElement.dir === 'rtl';
	// Below lg the layout is a single column: sideways entrances would push content past the screen edge.
	var narrow = window.matchMedia('(max-width: 991.98px)').matches;

	function kindOf(value) {
		var kind = KINDS.indexOf(value) >= 0 ? value : 'fade-up';
		return narrow && (kind === 'fade-start' || kind === 'fade-end') ? 'fade-up' : kind;
	}

	function fromTransform(kind) {
		var startX = rtl ? DISTANCE : -DISTANCE; // the inline-start side
		switch (kind) {
			case 'fade-in':
				return 'none';
			case 'zoom-in':
				return 'scale(0.96)';
			case 'soft':
				return 'translateY(' + SOFT.distance + 'px) scale(' + SOFT.scale + ')';
			case 'fade-start':
				return 'translateX(' + startX + 'px)';
			case 'fade-end':
				return 'translateX(' + -startX + 'px)';
			default:
				return 'translateY(' + DISTANCE + 'px)';
		}
	}

	function belowFold(el) {
		return el.getBoundingClientRect().top > window.innerHeight;
	}

	function hide(el, from) {
		el.style.opacity = '0';
		el.style.transform = from;
	}

	function play(el, from, delay, soft) {
		var animation = el.animate(
			[
				{ opacity: 0, transform: from },
				{ opacity: 1, transform: 'none' },
			],
			{
				duration: soft ? SOFT.duration : DURATION,
				delay: delay,
				easing: soft ? SOFT.ease : EASE,
				fill: 'both',
			}
		);
		animation.finished.then(function () {
			el.style.opacity = '';
			el.style.transform = '';
			animation.cancel();
		});
	}

	function watch(target, amount, onEnter) {
		var observer = new IntersectionObserver(
			function (entries) {
				entries.forEach(function (entry) {
					if (!entry.isIntersecting) return;
					observer.disconnect();
					onEnter();
				});
			},
			{ threshold: amount }
		);
		observer.observe(target);
	}

	// Measure everything first, then change styles: reading a position right after a style change
	// forces a fresh layout each time (forced reflow, 22/12/2026).
	var singles = Array.prototype.filter.call(document.querySelectorAll('[data-animate]'), belowFold);
	var groups = Array.prototype.filter.call(document.querySelectorAll('[data-animate-children]'), belowFold);

	// Single elements
	singles.forEach(function (el) {
		var from = fromTransform(kindOf(el.dataset.animate));
		var delay = Number(el.dataset.animateDelay || 0) * 1000;
		hide(el, from);
		watch(el, 0.15, function () {
			play(el, from, delay);
		});
	});

	// Groups: children enter one after another
	groups.forEach(function (group) {
		var kind = kindOf(group.dataset.animateChildren);
		var from = fromTransform(kind);
		var delay = Number(group.dataset.animateDelay || 0) * 1000;
		var children = Array.prototype.slice.call(group.children);
		children.forEach(function (child) {
			hide(child, from);
		});
		if (kind === 'soft') {
			// Each card enters as it scrolls into view; cards that come in together (one row) follow each other.
			var observer = new IntersectionObserver(
				function (entries) {
					var shown = 0;
					entries.forEach(function (entry) {
						if (!entry.isIntersecting) return;
						observer.unobserve(entry.target);
						play(entry.target, from, delay + shown++ * SOFT.stagger, true);
					});
				},
				{ threshold: 0.15 }
			);
			children.forEach(function (child) {
				observer.observe(child);
			});
			return;
		}
		watch(group, 0.1, function () {
			children.forEach(function (child, i) {
				play(child, from, delay + i * STAGGER);
			});
		});
	});
})();
