/**
 * Animated dog mascot, a Border Collie (decorative, aria-hidden), next to the video of a text section.
 * Desktop layout only (≥ 992px).
 *
 * The dog waits hidden behind the video player. When the video comes into view it walks out from
 * behind the player towards the text and sits next to the player, partly tucked behind it, waiting:
 * tail wagging, head tilting, collar tag swinging.
 * - Video plays: tongue out, panting, a faster wag.
 * - Video paused: tongue in, it waits again.
 * - Video ended: it turns and walks back behind the player. Played again: it comes back out.
 *
 * Visitors who reduce motion: the dog sits still next to the video (tongue out while it plays).
 * Styles: assets/css/mascot.css. Poses: assets/mascot/koli-*.svg (one inline SVG per pose; each has
 * its moving parts as .koli-tail, .koli-head, .koli-tag, .koli-paw with their pivots set).
 */
( function () {
	'use strict';

	if ( ! window.matchMedia( '(min-width: 992px)' ).matches || ! ( 'IntersectionObserver' in window ) ) {
		return;
	}

	var reduced = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	var script = document.currentScript;
	var BASE = script ? script.src.replace( /assets\/js\/mascot\.js.*$/, 'assets/mascot/' ) : '';
	var VERSION = script ? ( script.src.split( '?ver=' )[ 1 ] || '' ) : '';

	/**
	 * The poses. Each file is drawn at its own scale, so `m` evens them out (the head stays the same
	 * size from pose to pose). Every pose faces right. Its pivot (the .koli-dog transform-origin) is
	 * on the ground line, between the front and back paws: that's the dog's anchor.
	 */
	var POSES = {
		walk: { file: 'koli-walk.svg', m: 0.9 },
		sit: { file: 'koli-sit.svg', m: 1 },
		tongue: { file: 'koli-sit-tongue.svg', m: 1 },
	};
	var NAMES = Object.keys( POSES );
	var UNITS = 182; // a standing dog's height, in its file's units (m = 1): `h` below is this, in px

	var WALK = 0.7; // walking speed, in dog heights per second
	var STRIDE_MS = 480; // one step

	var cache = null;
	var count = 0;

	function clamp( value, min, max ) {
		return Math.min( max, Math.max( min, value ) );
	}

	function wait( ms ) {
		return new Promise( function ( resolve ) {
			window.setTimeout( resolve, ms );
		} );
	}

	/** Fetches the pose files once (only when a video comes into view). */
	function load() {
		if ( ! cache ) {
			cache = Promise.all(
				NAMES.map( function ( name ) {
					return window
						.fetch( BASE + POSES[ name ].file + ( VERSION ? '?ver=' + VERSION : '' ) )
						.then( function ( response ) {
							if ( ! response.ok ) {
								throw new Error( response.status );
							}
							return response.text();
						} );
				} )
			).then( function ( texts ) {
				var out = {};
				NAMES.forEach( function ( name, i ) {
					out[ name ] = texts[ i ];
				} );
				return out;
			} );
		}
		return cache;
	}

	/**
	 * One dog inside `host`, made of the given poses (only one shows at a time). Positions are in
	 * host px: `x` = anchor (between the paws), `feet` = ground line. `h` = its standing height.
	 *
	 * @param {HTMLElement} host
	 * @param {number}      h
	 * @param {Object}      svgs Pose name => SVG source.
	 */
	function Dog( host, h, svgs ) {
		var self = this;
		this.h = h;
		this.x = 0;
		this.anim = null;
		this.poses = {};
		this.current = null;

		var el = document.createElement( 'div' );
		el.className = 'nv-mascot';
		el.setAttribute( 'aria-hidden', 'true' );
		el.style.setProperty( '--nv-mascot-stride', STRIDE_MS + 'ms' );
		var flip = document.createElement( 'div' );
		flip.className = 'nv-mascot__flip';
		el.appendChild( flip );

		var n = ++count;
		Object.keys( svgs ).forEach( function ( name ) {
			// Ids and class names must be unique on the page (one dog per video).
			var source = svgs[ name ].replace( /\b(kwalk|ksitton|ksit)-/g, 'nvd' + n + '$1-' );
			var svg = new window.DOMParser().parseFromString( source, 'image/svg+xml' ).documentElement;
			if ( svg.nodeName !== 'svg' ) {
				return;
			}
			svg = document.importNode( svg, true );
			svg.removeAttribute( 'role' );
			svg.removeAttribute( 'aria-label' );
			svg.setAttribute( 'focusable', 'false' );
			// The parts loop on their own (inline styles); mascot.css decides what moves, and when.
			svg.querySelectorAll( '[style]' ).forEach( function ( part ) {
				part.style.animation = '';
			} );

			var vb = svg.viewBox.baseVal;
			var origin = ( svg.querySelector( '.koli-dog' ).style.transformOrigin || '' ).split( ' ' );
			var ax = parseFloat( origin[ 0 ] );
			var ay = parseFloat( origin[ 1 ] );
			var k = ( h / UNITS ) * POSES[ name ].m; // px per unit
			var pad = -vb.x; // the files have empty space around the drawing, as much on each side

			var box = document.createElement( 'div' );
			box.className = 'nv-mascot__pose';
			box.hidden = true;
			box.style.cssText =
				'left:' + ( ( vb.x - ax ) * k ).toFixed( 1 ) + 'px;top:' + ( ( vb.y - ay ) * k ).toFixed( 1 ) + 'px;' +
				'width:' + ( vb.width * k ).toFixed( 1 ) + 'px;height:' + ( vb.height * k ).toFixed( 1 ) + 'px';
			box.appendChild( svg );
			flip.appendChild( box );
			self.poses[ name ] = {
				box: box,
				front: ( vb.x + vb.width - pad - ax ) * k, // anchor to nose, px
				back: ( ax - vb.x - pad ) * k, // anchor to tail tip, px
			};
		} );

		host.classList.add( 'nv-mascot-host' );
		host.appendChild( el );
		this.el = el;
	}

	Dog.prototype.offset = function ( x ) {
		return 'translateX(' + x.toFixed( 1 ) + 'px)';
	};

	Dog.prototype.place = function ( x, feet ) {
		this.stop();
		this.x = x;
		this.el.style.top = feet.toFixed( 1 ) + 'px';
		this.el.style.transform = this.offset( x );
	};

	/** +1: faces right (as drawn), -1: faces left. */
	Dog.prototype.face = function ( dir ) {
		this.el.classList.toggle( 'is-mirrored', dir < 0 );
	};

	Dog.prototype.show = function ( name ) {
		Object.keys( this.poses ).forEach( function ( key ) {
			this.poses[ key ].box.hidden = key !== name;
		}, this );
		this.current = name;
		this.el.dataset.pose = name;
	};

	Dog.prototype.mood = function ( name, on ) {
		this.el.classList.toggle( 'is-' + name, on );
	};

	/** Stops a walk where the dog is now (even mid-step). */
	Dog.prototype.stop = function () {
		if ( this.anim ) {
			var now = new window.DOMMatrixReadOnly( window.getComputedStyle( this.el ).transform );
			this.anim.cancel();
			this.anim = null;
			this.x = now.m41;
			this.el.style.transform = this.offset( this.x );
		}
		this.mood( 'walking', false );
	};

	/**
	 * Walks to `x` from wherever it is. Resolves true when it got there, false when stopped on the way.
	 *
	 * @return {Promise<boolean>}
	 */
	Dog.prototype.walkTo = function ( x ) {
		var self = this;
		this.stop();
		var from = this.offset( this.x );
		var duration = ( Math.abs( x - this.x ) / ( WALK * this.h ) ) * 1000;
		this.x = x;
		this.el.style.transform = this.offset( x );
		this.mood( 'walking', true );
		var anim = this.el.animate( [ { transform: from }, { transform: this.offset( x ) } ], {
			duration: Math.max( 1, duration ),
			easing: 'cubic-bezier(0.35, 0, 0.6, 1)',
		} );
		this.anim = anim;
		return anim.finished.then(
			function () {
				if ( self.anim === anim ) {
					self.anim = null;
					self.mood( 'walking', false );
				}
				return true;
			},
			function () {
				return false;
			}
		);
	};

	Dog.prototype.remove = function () {
		this.stop();
		this.el.remove();
	};

	// ---------- The video scene ----------

	/**
	 * @param {HTMLVideoElement} video
	 */
	function videoScene( video ) {
		var section = video.closest( '.nv-text' );
		var player = video.closest( '.text-block__video' );
		var body = section && section.querySelector( '.nv-text__body' );
		if ( ! section || ! player ) {
			return null;
		}

		var dog = null;
		var svgs = null;
		var geo = null;
		var where = 'hidden'; // hidden | out (where it is, or is walking to)

		function geometry() {
			var s = section.getBoundingClientRect();
			var v = player.getBoundingClientRect();
			// It comes out on the text side of the player.
			var dir = ( v.left + v.right ) / 2 < document.documentElement.clientWidth / 2 ? 1 : -1;
			var inner = ( dir > 0 ? v.right : v.left ) - s.left;

			// Room between the player and the text.
			var gap = 160;
			if ( body ) {
				var b = body.getBoundingClientRect();
				var cs = window.getComputedStyle( body );
				var padStart = parseFloat( dir > 0 ? cs.paddingLeft : cs.paddingRight ) || 0;
				gap = ( dir > 0 ? b.left + padStart - v.right : v.left - ( b.right - padStart ) ) - 8;
			}

			// Sitting, its tail (from x = 58 of the sit pose, 72 being the anchor) tucks behind the player.
			var TUCK = 58;
			var SIT_FRONT = 144 - TUCK; // tail base to chest, in sit units
			var h = clamp( v.height * 0.42, 110, 175 );
			h = Math.min( h, ( ( gap - 6 ) / SIT_FRONT ) * UNITS );
			// Hidden, the whole walking dog must fit behind the player.
			h = Math.min( h, v.height * 0.9, ( ( v.width - 12 ) / ( 182 * POSES.walk.m ) ) * UNITS );
			if ( h < 100 ) {
				return null;
			}
			var k = h / UNITS;
			var walkFront = ( 182 - 91 ) * k * POSES.walk.m; // anchor to nose of the walk pose, px

			return {
				dir: dir,
				h: h,
				out: inner + dir * ( 72 - TUCK ) * k, // sitting next to the player
				hidden: inner - dir * ( walkFront + 6 ), // nose just behind the player's edge
				feet: v.bottom - s.top - 2, // the player's bottom edge: hidden, its paws are too
			};
		}

		/** Sitting next to the player: tongue out while the video plays. */
		function sit() {
			var playing = ! video.paused && ! video.ended;
			dog.face( geo.dir );
			dog.show( playing ? 'tongue' : 'sit' );
			dog.mood( 'watching', playing );
		}

		async function comeOut() {
			where = 'out';
			dog.mood( 'watching', false );
			dog.face( geo.dir );
			dog.show( 'walk' );
			if ( await dog.walkTo( geo.out ) ) {
				sit();
			}
		}

		function goBack() {
			where = 'hidden';
			dog.mood( 'watching', false );
			dog.face( -geo.dir );
			dog.show( 'walk' );
			dog.walkTo( geo.hidden ); // and waits there, out of sight
		}

		/** Puts the dog where it belongs right now, without walking (reduced motion, resize). */
		function settle() {
			if ( dog ) {
				dog.remove();
				dog = null;
			}
			geo = geometry();
			if ( ! geo ) {
				return;
			}
			dog = new Dog( section, geo.h, svgs );
			if ( where === 'out' ) {
				dog.place( geo.out, geo.feet );
				sit();
			} else {
				dog.place( geo.hidden, geo.feet );
				dog.face( -geo.dir );
				dog.show( 'walk' );
			}
		}

		function update() {
			if ( ! dog ) {
				return;
			}
			if ( video.ended ) {
				if ( reduced ) {
					sit();
				} else if ( where === 'out' ) {
					goBack();
				}
			} else if ( where === 'hidden' && ! video.paused && ! reduced ) {
				comeOut(); // played again
			} else if ( where === 'out' && ! dog.anim ) {
				sit();
			}
		}

		async function start() {
			try {
				svgs = ( await Promise.all( [ load(), wait( 700 ) ] ) )[ 0 ];
			} catch {
				return;
			}
			where = reduced ? 'out' : 'hidden';
			settle();
			if ( dog && ! reduced ) {
				dog.face( geo.dir );
				comeOut();
			}
		}

		video.addEventListener( 'play', update );
		video.addEventListener( 'pause', update );
		video.addEventListener( 'ended', update );

		var io = new window.IntersectionObserver(
			function ( entries ) {
				if ( entries[ 0 ].isIntersecting ) {
					io.disconnect();
					start();
				}
			},
			{ threshold: 0.6 }
		);
		io.observe( video );

		return {
			relayout: function () {
				if ( svgs ) {
					settle();
				}
			},
		};
	}

	// ---------- Start ----------

	var scenes = [];
	document.querySelectorAll( '.nv-text .text-block__video video' ).forEach( function ( video ) {
		scenes.push( videoScene( video ) );
	} );
	scenes = scenes.filter( Boolean );

	var resizeTimer = null;
	window.addEventListener(
		'resize',
		function () {
			window.clearTimeout( resizeTimer );
			resizeTimer = window.setTimeout( function () {
				scenes.forEach( function ( scene ) {
					scene.relayout();
				} );
			}, 150 );
		},
		{ passive: true }
	);
} )();
