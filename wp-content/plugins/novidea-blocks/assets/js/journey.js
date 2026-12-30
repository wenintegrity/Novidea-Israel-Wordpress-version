/**
 * Process steps on scroll (blocks/journey/render.php).
 *
 * Markup:
 *   [data-nv-journey]          the steps and the windows; style="--journey-steps: N"
 *   .journey__pin              steps column + stage, made sticky by CSS when the root has is-pinned
 *   .journey__step[data-step]  step buttons; the current one has aria-current="step"
 *   .journey__window           one product window per step; the current one has is-active
 *   .journey__track            empty space after the pin, shown only when pinned
 *
 * Without this script every window is shown. With it (is-ready) one window shows at a time:
 * - Pinned (desktop, motion allowed, the pin fits the screen): the step follows the scroll position
 *   through the section; a step button scrolls to its part of the section.
 * - Otherwise: the step buttons switch the window.
 * Modern Web Guidance: scrollspy (aria-current mirrors the visual state, not colour alone) and
 * scrollytelling (no motion under prefers-reduced-motion).
 */
( function () {
	'use strict';

	const wide = window.matchMedia(
		'(min-width: 992px) and (prefers-reduced-motion: no-preference)'
	);

	document
		.querySelectorAll( '[data-nv-journey]' )
		.forEach( function ( root ) {
			const pin = root.querySelector( '.journey__pin' );
			const buttons = Array.from(
				root.querySelectorAll( '.journey__step' )
			);
			const windows = Array.from(
				root.querySelectorAll( '.journey__window' )
			);
			const count = windows.length;
			if ( ! pin || count < 2 || buttons.length !== count ) {
				return;
			}

			let current = -1;
			let pinned = false;
			let ticking = false;

			function show( index ) {
				if ( index === current ) {
					return;
				}
				current = index;
				buttons.forEach( function ( button, i ) {
					if ( i === index ) {
						button.setAttribute( 'aria-current', 'step' );
					} else {
						button.removeAttribute( 'aria-current' );
					}
				} );
				windows.forEach( function ( win, i ) {
					win.classList.toggle( 'is-active', i === index );
				} );
			}

			/** Pixels from the top of the viewport where the pin sticks (its CSS inset-block-start). */
			function stickTop() {
				return parseFloat( getComputedStyle( pin ).top ) || 0;
			}

			/** The scroll distance during which the pin stays stuck. */
			function range() {
				return Math.max( 1, root.offsetHeight - pin.offsetHeight );
			}

			function update() {
				ticking = false;
				if ( ! pinned ) {
					return;
				}
				const progress =
					( stickTop() - root.getBoundingClientRect().top ) / range();
				const index = Math.floor(
					Math.min( Math.max( progress, 0 ), 0.9999 ) * count
				);
				show( index );
			}

			function onScroll() {
				if ( ! ticking ) {
					ticking = true;
					window.requestAnimationFrame( update );
				}
			}

			// Listen to scrolling only while the section is near the viewport.
			const observer = new IntersectionObserver(
				function ( entries ) {
					if ( entries[ 0 ].isIntersecting ) {
						window.addEventListener( 'scroll', onScroll, {
							passive: true,
						} );
						onScroll();
					} else {
						window.removeEventListener( 'scroll', onScroll );
					}
				},
				{ rootMargin: '200px 0px' }
			);

			function setMode() {
				// Pin only when the steps and the window fit under the header, then centre them in the space below it.
				const header = document.querySelector( '.site-header' );
				const headerHeight = header
					? header.getBoundingClientRect().bottom
					: 0;
				const free =
					window.innerHeight - headerHeight - pin.offsetHeight;
				pinned = wide.matches && free >= 32;
				root.classList.toggle( 'is-pinned', pinned );
				pin.style.setProperty(
					'--journey-top',
					pinned ? Math.round( headerHeight + free / 2 ) + 'px' : ''
				);
				if ( pinned ) {
					observer.observe( root );
					update();
				} else {
					observer.unobserve( root );
					window.removeEventListener( 'scroll', onScroll );
				}
			}

			buttons.forEach( function ( button, i ) {
				button.addEventListener( 'click', function () {
					if ( ! pinned ) {
						show( i );
						return;
					}
					// Scroll to the middle of this step's part of the section; the scroll handler shows it.
					const top =
						window.scrollY +
						root.getBoundingClientRect().top -
						stickTop() +
						( range() * ( i + 0.5 ) ) / count;
					window.scrollTo( { top, behavior: 'smooth' } );
				} );
			} );

			root.classList.add( 'is-ready' );
			show( 0 );
			setMode();
			wide.addEventListener( 'change', setMode );
			window.addEventListener( 'resize', function () {
				window.requestAnimationFrame( setMode );
			} );
		} );
} )();
