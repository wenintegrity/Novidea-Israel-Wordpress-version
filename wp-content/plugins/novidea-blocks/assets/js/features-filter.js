/**
 * Category filter of the feature cards block (blocks/features/render.php, design-system.md §10.8).
 *
 * Markup API (printed by render.php only when the block has categories with cards):
 *   [data-nv-filters]          the button group, hidden until this script runs
 *   button[data-filter="id"]   a toggle button (aria-pressed); "" shows every card
 *   [data-announce]            what the status line reads out after the button is chosen
 *   [data-nv-filter-status]    a visually hidden role="status" line
 *   li[data-categories="a b"]  each card's category ids
 *
 * Animation:
 *   - Element-scoped view transition (Chrome and Edge 147+): list.startViewTransition() around the
 *     change. Leaving, staying and entering cards, row colors and the list height all animate together;
 *     the motion is in the block's style.css. The rest of the page, the filter buttons included, stays
 *     usable during the transition. Modern Web Guidance: scoped-component-transitions,
 *     group-element-transitions.
 *   - Other browsers (Safari, Firefox), Web Animations API: cards that leave fade out, then the cards
 *     that stay glide to their new places (FLIP) while new cards fade in. No document-wide view
 *     transition as a fallback: it would draw the cards over the sticky header and block the page.
 * With "reduce motion" turned on, cards switch at once. Without JavaScript the buttons stay hidden and
 * every card is shown.
 */
(function () {
	'use strict';

	var OUT = 280; // ms, cards leaving
	var MOVE = 650; // ms, cards moving and entering
	var STAGGER = 60; // ms between entering cards
	var EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)'; // = --ease-out token: fades
	var GLIDE = 'cubic-bezier(0.45, 0, 0.2, 1)'; // soft start and landing for cards changing place
	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
	var scoped = 'startViewTransition' in Element.prototype;

	function matches(card, filter) {
		return !filter || (' ' + (card.getAttribute('data-categories') || '') + ' ').indexOf(' ' + filter + ' ') >= 0;
	}

	function setup(bar) {
		var section = bar.closest('section');
		var list = section && section.querySelector('.features');
		if (!list) return;

		var status = section.querySelector('[data-nv-filter-status]');
		var buttons = Array.prototype.slice.call(bar.querySelectorAll('button[data-filter]'));
		var cards = Array.prototype.slice.call(list.children);
		var running = []; // our own animations only: the scroll-entrance animations are left alone
		var run = 0;

		function animate(card, keyframes, options) {
			var animation = card.animate(keyframes, options);
			running.push(animation);
			return animation;
		}

		function stopRunning() {
			running.forEach(function (animation) {
				animation.cancel();
			});
			running = [];
		}

		function apply(filter) {
			cards.forEach(function (card) {
				card.hidden = !matches(card, filter);
			});
		}

		function show(filter) {
			var token = ++run;
			stopRunning();

			if (reduce.matches) {
				apply(filter);
				return;
			}

			if (scoped) {
				// A newer choice skips this transition (its cards jump to their end state) and rejects
				// `ready`; that choice takes over.
				list.startViewTransition(function () {
					apply(filter);
				}).ready.catch(function () {});
				return;
			}

			if (!Element.prototype.animate) {
				apply(filter);
				return;
			}

			var leaving = cards.filter(function (card) {
				return !card.hidden && !matches(card, filter);
			});
			var staying = cards.filter(function (card) {
				return !card.hidden && matches(card, filter);
			});
			var entering = cards.filter(function (card) {
				return card.hidden && matches(card, filter);
			});

			var fades = leaving.map(function (card) {
				return animate(card, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.94)' }], {
					duration: OUT,
					easing: EASE,
					fill: 'forwards',
				}).finished;
			});

			Promise.all(fades)
				.then(function () {
					if (token !== run) return; // another button was chosen meanwhile
					stopRunning();

					// FLIP: measure, change the layout, then play each card from its old place to its new one.
					var first = staying.map(function (card) {
						return card.getBoundingClientRect();
					});
					leaving.forEach(function (card) {
						card.hidden = true;
					});
					entering.forEach(function (card) {
						card.hidden = false;
					});

					staying.forEach(function (card, i) {
						var last = card.getBoundingClientRect();
						var dx = first[i].left - last.left;
						var dy = first[i].top - last.top;
						if (!dx && !dy) return;
						animate(card, [{ transform: 'translate(' + dx + 'px, ' + dy + 'px)' }, { transform: 'none' }], {
							duration: MOVE,
							easing: GLIDE,
						});
					});

					entering.forEach(function (card, i) {
						animate(card, [{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'none' }], {
							duration: MOVE,
							delay: i * STAGGER,
							easing: EASE,
							fill: 'backwards',
						});
					});
				})
				.catch(function () {
					// A fade was cancelled by a newer choice; that choice takes over.
				});
		}

		buttons.forEach(function (button) {
			button.addEventListener('click', function () {
				if (button.getAttribute('aria-pressed') === 'true') return;
				buttons.forEach(function (other) {
					other.setAttribute('aria-pressed', other === button ? 'true' : 'false');
				});
				if (status) status.textContent = button.getAttribute('data-announce') || '';
				show(button.getAttribute('data-filter'));
			});
		});

		bar.hidden = false;
	}

	document.querySelectorAll('[data-nv-filters]').forEach(setup);
})();
