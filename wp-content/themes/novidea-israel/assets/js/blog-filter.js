/**
 * Blog list and categories (template-parts/blog-list.php): the category links become an animated
 * filter, with the same motion as the feature cards filter on /capabilities (novidea-blocks
 * assets/js/features-filter.js, blocks/features/style.css).
 *
 * The links stay real links to /blog and /blog/category/<slug> (search engines and visitors without
 * JavaScript get ordinary pages). On a plain click the script loads that page, swaps the heading, intro,
 * breadcrumbs, cards and paging in place, and updates the address and the tab title. Cards present on
 * both pages are kept (li[data-post-id]), so they glide to their new places; the others fade out or in.
 * The clicked link keeps focus, and the status line reads out the result. Back and Forward replay it.
 *
 * Animation:
 *   - Element-scoped view transition (Chrome and Edge 147+) on the list's container; motion in blog.css.
 *   - Other browsers: Web Animations API, leaving cards fade out, staying cards glide (FLIP), new cards
 *     fade in.
 * With "reduce motion" turned on, cards switch at once. If loading fails, the browser simply opens
 * the page. Modern Web Guidance: same-document-transitions, scoped-component-transitions.
 */
(function () {
	'use strict';

	var nav = document.querySelector('.blog-categories');
	var box = document.querySelector('.blog-list > .container');
	if (!nav || !box || !window.fetch || !window.DOMParser || !history.pushState) return;

	var OUT = 280; // ms, cards leaving
	var MOVE = 650; // ms, cards moving and entering
	var STAGGER = 60; // ms between entering cards
	var EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)'; // = --ease-out token
	var GLIDE = 'cubic-bezier(0.45, 0, 0.2, 1)';
	var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
	var scoped = 'startViewTransition' in Element.prototype;
	var status = document.querySelector('[data-blog-status]');
	var run = 0;
	var running = [];

	function animate(el, keyframes, options) {
		var animation = el.animate(keyframes, options);
		running.push(animation);
		return animation;
	}

	function stopRunning() {
		running.forEach(function (animation) {
			animation.cancel();
		});
		running = [];
	}

	function cards(root) {
		return Array.prototype.slice.call(root.querySelectorAll('.blog-grid > li[data-post-id]'));
	}

	function markCurrent(url) {
		var path = new URL(url, location.href).pathname.replace(/\/$/, '');
		nav.querySelectorAll('a').forEach(function (link) {
			if (new URL(link.href).pathname.replace(/\/$/, '') === path) {
				link.setAttribute('aria-current', 'page');
			} else {
				link.removeAttribute('aria-current');
			}
		});
	}

	function ids(list) {
		return list.map(function (li) {
			return li.getAttribute('data-post-id');
		});
	}

	function swapText(doc) {
		[
			['.blog-hero h1', 'textContent'],
			['.blog-hero .breadcrumb', 'innerHTML'],
		].forEach(function (pair) {
			var from = doc.querySelector(pair[0]);
			var to = document.querySelector(pair[0]);
			if (from && to) to[pair[1]] = from[pair[1]];
		});
		var oldIntro = document.querySelector('.blog-hero .lead-nv');
		var newIntro = doc.querySelector('.blog-hero .lead-nv');
		if (oldIntro && newIntro) {
			oldIntro.textContent = newIntro.textContent;
		} else if (oldIntro) {
			oldIntro.remove();
		} else if (newIntro) {
			document.querySelector('.blog-hero h1').after(document.adoptNode(newIntro));
		}
		document.title = doc.title;
		var heading = document.querySelector('.blog-hero h1');
		if (heading && !reduce.matches && heading.animate) {
			heading.animate([{ opacity: 0 }, { opacity: 1 }], { duration: OUT, easing: EASE });
		}
	}

	function show(doc) {
		var token = run;
		var next = document.adoptNode(doc.querySelector('.blog-list > .container'));
		var before = cards(box);
		var beforeIds = ids(before);
		var afterIds = ids(cards(next));
		var staying = before.filter(function (li) {
			return afterIds.indexOf(li.getAttribute('data-post-id')) >= 0;
		});
		var leaving = before.filter(function (li) {
			return afterIds.indexOf(li.getAttribute('data-post-id')) < 0;
		});
		var entering = cards(next).filter(function (li) {
			return beforeIds.indexOf(li.getAttribute('data-post-id')) < 0;
		});
		// Runs inside the transition: cards on both pages are moved, not replaced, so they can glide.
		var held = 0;
		var update = function () {
			// Hold the list's old height, so the banner below doesn't jump up under the leaving cards;
			// settle() then eases it to the new height.
			held = box.offsetHeight;
			box.style.minBlockSize = held + 'px';
			cards(next).forEach(function (li) {
				var old = before[beforeIds.indexOf(li.getAttribute('data-post-id'))];
				if (old) li.replaceWith(old);
			});
			box.replaceChildren.apply(box, Array.prototype.slice.call(next.childNodes));
		};
		swapText(doc);
		var newStatus = doc.querySelector('[data-blog-status]');
		if (status && newStatus) status.textContent = newStatus.getAttribute('data-announce') || '';

		var settle = function () {
			var from = held + 'px';
			box.style.minBlockSize = '';
			if (reduce.matches || !box.animate || box.offsetHeight >= held) return;
			animate(box, [{ minBlockSize: from }, { minBlockSize: '0px' }], { duration: MOVE, easing: GLIDE });
		};

		if (reduce.matches || !Element.prototype.animate) {
			update();
			settle();
			return;
		}
		if (scoped) {
			var transition = box.startViewTransition(update);
			transition.ready.catch(function () {});
			transition.finished.then(settle, settle);
			return;
		}

		var fades = leaving.map(function (li) {
			return animate(li, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.94)' }], {
				duration: OUT,
				easing: EASE,
				fill: 'forwards',
			}).finished;
		});

		Promise.all(fades)
			.then(function () {
				if (token !== run) return; // another category was chosen meanwhile
				stopRunning();
				var first = staying.map(function (li) {
					return li.getBoundingClientRect();
				});
				update();
				setTimeout(settle, MOVE);
				staying.forEach(function (li, i) {
					var last = li.getBoundingClientRect();
					var dx = first[i].left - last.left;
					var dy = first[i].top - last.top;
					if (!dx && !dy) return;
					animate(li, [{ transform: 'translate(' + dx + 'px, ' + dy + 'px)' }, { transform: 'none' }], {
						duration: MOVE,
						easing: GLIDE,
					});
				});
				entering.forEach(function (li, i) {
					animate(li, [{ opacity: 0, transform: 'scale(0.94)' }, { opacity: 1, transform: 'none' }], {
						duration: MOVE,
						delay: i * STAGGER,
						easing: EASE,
						fill: 'backwards',
					});
				});
			})
			.catch(function () {});
	}

	function go(url, push) {
		var token = ++run;
		stopRunning();
		markCurrent(url);
		fetch(url, { headers: { Accept: 'text/html' }, credentials: 'same-origin' })
			.then(function (response) {
				if (!response.ok) throw new Error(response.status);
				return response.text();
			})
			.then(function (html) {
				if (token !== run) return;
				var doc = new DOMParser().parseFromString(html, 'text/html');
				if (!doc.querySelector('.blog-list > .container')) throw new Error('no list');
				if (push) history.pushState({ nvBlog: true }, '', url);
				show(doc);
			})
			.catch(function () {
				location.href = url; // fall back to an ordinary page load
			});
	}

	nav.addEventListener('click', function (event) {
		var link = event.target.closest('a');
		if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		if (link.origin !== location.origin) return;
		event.preventDefault();
		if (link.getAttribute('aria-current') === 'page') return;
		go(link.href, true);
	});

	history.replaceState({ nvBlog: true }, '', location.href);
	window.addEventListener('popstate', function (event) {
		if (event.state && event.state.nvBlog) go(location.href, false);
	});
})();
