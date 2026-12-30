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
 * Each step's scene is a set of CSS animations (is-playing). Pinned, they follow the scroll: they are
 * paused and their time is set from the position inside the step's part of the section, so
 * scrolling back plays them backwards (owner, 30/12/2026). Otherwise they play once the section has
 * been in view.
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
			let seen = false; // the scene animations start only once the section has been in view
			let scrub = []; // the current scene's paused animations (pinned mode)
			let scrubEnd = 0; // when the last of them ends, in ms

			/** Pause the scene's one-off animations so the scroll can drive them (looping ones keep running). */
			function capture( win ) {
				scrub = [];
				scrubEnd = 0;
				if ( typeof window.CSSAnimation === 'undefined' ) {
					return;
				}
				win.getAnimations( { subtree: true } ).forEach( function ( anim ) {
					if ( ! ( anim instanceof window.CSSAnimation ) ) {
						return;
					}
					const end = anim.effect.getComputedTiming().endTime;
					if ( ! isFinite( end ) ) {
						return;
					}
					anim.pause();
					scrub.push( anim );
					scrubEnd = Math.max( scrubEnd, end );
				} );
			}

			/** Set the scene's time from the position inside its step (0 to 1); it is complete at 75%. */
			function seek( local ) {
				const time = Math.min( Math.max( local / 0.75, 0 ), 1 ) * scrubEnd;
				scrub.forEach( function ( anim ) {
					anim.currentTime = time;
				} );
			}

			/** Leaving pinned mode: let the paused animations finish on their own. */
			function release() {
				scrub.forEach( function ( anim ) {
					anim.play();
				} );
				scrub = [];
			}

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
					win.classList.toggle(
						'is-playing',
						( pinned || seen ) && i === index
					);
				} );
				if ( pinned ) {
					capture( windows[ index ] );
				}
			}

			// First time the section is well in view: play the current step's scene.
			const seenObserver = new IntersectionObserver(
				function ( entries ) {
					if ( entries[ 0 ].isIntersecting ) {
						seen = true;
						seenObserver.disconnect();
						if ( current >= 0 ) {
							windows[ current ].classList.add( 'is-playing' );
						}
					}
				},
				{ rootMargin: '0px 0px -40% 0px' } // its top has passed 60% of the screen height (it can be taller than the screen)
			);
			seenObserver.observe( root );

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
				const position =
					Math.min( Math.max( progress, 0 ), 0.9999 ) * count;
				const index = Math.floor( position );
				show( index );
				seek( position - index );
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
				let free =
					window.innerHeight - headerHeight - pin.offsetHeight;
				// Short screens (laptops): if only the title is in the way, stick higher so the title slides
				// under the header and the steps and the window stay in view (owner, 30/12/2026).
				let lift = 0;
				if ( free < 32 ) {
					const pinTop = pin.getBoundingClientRect().top;
					const rows = [ '.journey__text', '.journey__stage' ]
						.map( function ( selector ) {
							const el = pin.querySelector( selector );
							return el ? el.getBoundingClientRect().top - pinTop : 0;
						} );
					const above = Math.max( 0, Math.min.apply( null, rows ) );
					if ( free + above >= 32 ) {
						lift = above;
						free += above;
					}
				}
				pinned = wide.matches && free >= 32;
				root.classList.toggle( 'is-pinned', pinned );
				pin.style.setProperty(
					'--journey-top',
					pinned
						? Math.round( headerHeight + free / 2 - lift ) + 'px'
						: ''
				);
				if ( pinned ) {
					current = -1; // show the step again, so its animations are captured for the scroll
					observer.observe( root );
					update();
				} else {
					release();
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
					// Scroll to where this step's scene is complete (80% of its part); the scroll handler shows it.
					const top =
						window.scrollY +
						root.getBoundingClientRect().top -
						stickTop() +
						( range() * ( i + 0.8 ) ) / count;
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
