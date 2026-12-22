/**
 * 3D tilt of the hero and page-header pictures: the picture leans toward the pointer while it moves
 * over it, and settles back when the pointer leaves. Decorative only.
 *
 * Runs only with a fine pointer that can hover (not on touch) and without "reduce motion". The CSS
 * (common.css, .nv-tilt) reads --nv-tilt-x and --nv-tilt-y; without this script nothing moves.
 */
( function () {
	'use strict';

	const MAX = 8; // degrees at the picture's edge
	const canHover = window.matchMedia( '(hover: hover) and (pointer: fine)' );
	const reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' );

	document.querySelectorAll( '.nv-tilt' ).forEach( function ( area ) {
		let rect = null;
		let frame = 0;
		let x = 0;
		let y = 0;

		function apply() {
			frame = 0;
			area.style.setProperty( '--nv-tilt-x', ( x * MAX ).toFixed( 2 ) + 'deg' );
			area.style.setProperty( '--nv-tilt-y', ( -y * MAX ).toFixed( 2 ) + 'deg' );
		}

		function reset() {
			x = 0;
			y = 0;
			area.classList.remove( 'is-tilting' );
			if ( ! frame ) {
				frame = window.requestAnimationFrame( apply );
			}
		}

		area.addEventListener( 'pointerenter', function () {
			if ( ! canHover.matches || reduce.matches ) {
				return;
			}
			rect = area.getBoundingClientRect();
			area.classList.add( 'is-tilting' );
		} );

		area.addEventListener( 'pointermove', function ( event ) {
			if ( ! rect || ! canHover.matches || reduce.matches ) {
				return;
			}
			// -0.5 … 0.5 from the centre, in screen terms (the same in RTL and LTR).
			x = ( event.clientX - rect.left ) / rect.width - 0.5;
			y = ( event.clientY - rect.top ) / rect.height - 0.5;
			if ( ! frame ) {
				frame = window.requestAnimationFrame( apply );
			}
		} );

		area.addEventListener( 'pointerleave', function () {
			rect = null;
			reset();
		} );

		reduce.addEventListener( 'change', reset );
	} );
}() );
