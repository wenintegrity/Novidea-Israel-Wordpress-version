/**
 * Customer logos as a slowly scrolling row (names block with "slider" on, design-system.md §10.10).
 *
 * Markup from blocks/names/render.php:
 *   [data-nv-names-slider]   wraps the list (ul.names)
 *   [data-nv-names-toggle]   the pause / play button after it, hidden until this runs;
 *                            data-label-pause / data-label-play, a [data-nv-names-label] span
 *
 * The list is repeated until one copy is wider than the row, then the whole list is copied once
 * more, so moving the track by half its width loops without a seam. Copies are hidden from
 * assistive technology (aria-hidden, inert): screen readers read each customer once.
 *
 * Runs only without "reduce motion"; otherwise (or without this script) the logos stay a still
 * grid. Pause button: WCAG 2.2.2. The row also stops while the pointer is over it (CSS).
 */
( function () {
	'use strict';

	if ( window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) {
		return;
	}

	const SPEED = 40; // pixels per second

	document.querySelectorAll( '[data-nv-names-slider]' ).forEach( function ( slider ) {
		const list = slider.querySelector( '.names' );
		const toggle = slider.parentElement.querySelector( '[data-nv-names-toggle]' );
		if ( ! list || ! toggle || list.children.length < 2 ) {
			return;
		}

		// "And more" ends a list; a row that loops has no end, so it's left out here (the still grid keeps it).
		const more = list.querySelector( '.name--more' );
		if ( more ) {
			more.remove();
		}

		const track = document.createElement( 'div' );
		track.className = 'names-slider__track';
		list.before( track );
		track.append( list );
		slider.classList.add( 'is-running' );

		const originals = Array.from( list.children );
		const hide = function ( el ) {
			el.setAttribute( 'aria-hidden', 'true' );
			el.inert = true;
			return el;
		};

		// Fill one copy to at least the row's width, so the loop never shows an empty gap.
		for ( let guard = 0; list.offsetWidth < slider.clientWidth && guard < 10; guard++ ) {
			originals.forEach( function ( li ) {
				list.append( hide( li.cloneNode( true ) ) );
			} );
		}
		track.append( hide( list.cloneNode( true ) ) );
		track.style.setProperty( '--names-duration', Math.round( list.offsetWidth / SPEED ) + 's' );

		const label = toggle.querySelector( '[data-nv-names-label]' );
		toggle.hidden = false;
		toggle.addEventListener( 'click', function () {
			const paused = slider.classList.toggle( 'is-paused' );
			toggle.classList.toggle( 'is-paused', paused );
			label.textContent = toggle.getAttribute( paused ? 'data-label-play' : 'data-label-pause' );
			toggle.title = label.textContent; // icon-only button: the tooltip shows the action
		} );
	} );
} )();
