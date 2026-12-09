/**
 * Animated dog mascot, a Border Collie (decorative, aria-hidden). Desktop layout only (≥ 992px).
 * Two scenes on the page:
 *
 * 1. Hero: the dog creeps out from behind the yellow panel, crouched, head first; looks around,
 *    trots a few steps out, stands wagging its tail, then trots back behind the panel. Once per page
 *    view, about 7 seconds. It hurries back early when the hero scrolls out of view or the video dog
 *    is coming: there's only ever one dog on the page.
 * 2. Text section with a video: when the video comes into view the dog runs in from the screen edge,
 *    behind the player (only its paws show under it), comes out on the text side and sits next to
 *    the player, partly tucked behind it. While it sits: tail wags, head tilts, the collar tag swings.
 *    While the video plays it watches along, tongue out, panting and wagging faster.
 *
 * Visitors who reduce motion: no hero scene; the dog sits still next to the video.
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
		stand: { file: 'koli-stand-tail-out.svg', m: 1 },
		sit: { file: 'koli-sit.svg', m: 1 },
		tongue: { file: 'koli-sit-tongue.svg', m: 1 },
		crouch: { file: 'koli-crouch.svg', m: 1.45 },
	};
	var UNITS = 182; // a standing dog's height, in its file's units (m = 1): `h` below is this, in px

	var RUN = 3; // running speed, in dog heights per second
	var STRIDE_MS = 300; // one bound while running

	var cache = {};
	var count = 0;

	function clamp( value, min, max ) {
		return Math.min( max, Math.max( min, value ) );
	}

	function wait( ms ) {
		return new Promise( function ( resolve ) {
			window.setTimeout( resolve, ms );
		} );
	}

	/** A CSS length (e.g. the hero's --slant: "3rem") in px, as resolved inside `el`. */
	function lengthPx( value, el ) {
		var probe = document.createElement( 'div' );
		probe.style.cssText = 'position:absolute;visibility:hidden;inline-size:' + ( value.trim() || '0px' );
		el.appendChild( probe );
		var px = probe.getBoundingClientRect().width;
		probe.remove();
		return px;
	}

	/** Fetches the pose files once (they're only loaded when a scene is about to start). */
	function load( names ) {
		return Promise.all(
			names.map( function ( name ) {
				if ( ! cache[ name ] ) {
					cache[ name ] = window
						.fetch( BASE + POSES[ name ].file + ( VERSION ? '?ver=' + VERSION : '' ) )
						.then( function ( response ) {
							if ( ! response.ok ) {
								throw new Error( response.status );
							}
							return response.text();
						} );
				}
				return cache[ name ];
			} )
		).then( function ( texts ) {
			var out = {};
			names.forEach( function ( name, i ) {
				out[ name ] = texts[ i ];
			} );
			return out;
		} );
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
		this.alive = true;
		this.anim = null;
		this.pace = 1; // < 1: faster
		this.poses = {};
		this.current = null;

		// interrupt() rejects this, which ends whatever step the scene is waiting on.
		this.breaker = new Promise( function ( resolve, reject ) {
			self.breakNow = reject;
		} );
		this.breaker.catch( function () {} );

		var el = document.createElement( 'div' );
		el.className = 'nv-mascot';
		el.setAttribute( 'aria-hidden', 'true' );
		el.style.setProperty( '--nv-mascot-stride', STRIDE_MS + 'ms' );
		var flip = document.createElement( 'div' );
		flip.className = 'nv-mascot__flip';
		el.appendChild( flip );

		var n = ++count;
		Object.keys( svgs ).forEach( function ( name ) {
			// Ids and class names must be unique on the page (two dogs can briefly share it).
			var source = svgs[ name ].replace( /\b(kwalk|kstandt|kstand|ksitton|ksit|kcrouch)-/g, 'nvd' + n + '$1-' );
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
				width: ( vb.width - 2 * pad ) * k,
				k: k,
				ax: ax,
			};
		} );

		host.classList.add( 'nv-mascot-host' );
		host.appendChild( el );
		this.el = el;
		this.dir = 1;
	}

	Dog.prototype.offset = function ( x ) {
		return 'translateX(' + x.toFixed( 1 ) + 'px)';
	};

	Dog.prototype.place = function ( x, feet ) {
		this.x = x;
		this.el.style.top = feet.toFixed( 1 ) + 'px';
		this.el.style.transform = this.offset( x );
	};

	/** +1: faces right (as drawn), -1: faces left. */
	Dog.prototype.face = function ( dir ) {
		this.dir = dir;
		this.el.classList.toggle( 'is-mirrored', dir < 0 );
	};

	/**
	 * Shows one pose. `keepNose`: shifts the dog so its nose stays where it was (from crouching to
	 * standing up, say), rather than its paws.
	 */
	Dog.prototype.show = function ( name, keepNose ) {
		var next = this.poses[ name ];
		if ( ! next ) {
			return;
		}
		if ( keepNose && this.current ) {
			var shift = this.dir * ( this.poses[ this.current ].front - next.front );
			this.x += shift;
			this.el.style.transform = this.offset( this.x );
		}
		Object.keys( this.poses ).forEach( function ( key ) {
			this.poses[ key ].box.hidden = key !== name;
		}, this );
		this.current = name;
		this.el.dataset.pose = name;
	};

	Dog.prototype.mood = function ( name, on ) {
		this.el.classList.toggle( 'is-' + name, on );
	};

	/**
	 * Moves to `x`. Running: at running speed, bounding. Otherwise a glide of `ms` (creeping).
	 *
	 * @return {Promise<void>}
	 */
	Dog.prototype.moveTo = function ( x, running, ms ) {
		var self = this;
		var from = this.offset( this.x );
		var to = this.offset( x );
		var duration = ( running ? ( Math.abs( x - this.x ) / ( RUN * this.h ) ) * 1000 : ms ) * this.pace;

		this.el.style.setProperty( '--nv-mascot-stride', STRIDE_MS * Math.max( 0.6, this.pace ) + 'ms' );
		this.x = x;
		this.el.style.transform = to;
		this.mood( 'running', running );
		this.anim = this.el.animate( [ { transform: from }, { transform: to } ], {
			duration: Math.max( 1, duration ),
			easing: running ? 'cubic-bezier(0.3, 0, 0.7, 1)' : 'cubic-bezier(0.4, 0, 0.3, 1)',
		} );

		return this.anim.finished
			.catch( function () {} )
			.then( function () {
				self.mood( 'running', false );
			} );
	};

	/** Stops the scene's current step and freezes the dog where it is now (even mid-run). */
	Dog.prototype.interrupt = function () {
		var now = new window.DOMMatrixReadOnly( window.getComputedStyle( this.el ).transform );
		if ( this.anim ) {
			this.anim.cancel();
		}
		this.x = now.m41;
		this.el.style.transform = this.offset( this.x );
		this.mood( 'running', false );
		this.breakNow( new Error( 'interrupted' ) );
	};

	Dog.prototype.remove = function () {
		this.alive = false;
		if ( this.anim ) {
			this.anim.cancel();
		}
		this.el.remove();
	};

	/**
	 * Waits for one step of a scene. Rejects once the dog was removed (resize) or interrupted, so the
	 * scene stops mid-way.
	 */
	function step( dog, promise ) {
		return Promise.race( [ promise, dog.breaker ] ).then( function () {
			if ( ! dog.alive ) {
				throw new Error( 'stopped' );
			}
		} );
	}

	// ---------- 1. Hero: creep out, look, trot out, wag, trot back ----------

	function heroScene() {
		var grid = document.querySelector( '.hero .hero__grid' );
		var panel = grid && grid.querySelector( '.hero__panel' );
		if ( ! panel || reduced ) {
			return null;
		}

		var dog = null;

		function geometry() {
			var g = grid.getBoundingClientRect();
			var p = panel.getBoundingClientRect();
			// RTL: the panel is on the left and its slanted edge on its right, so the dog comes out to the right.
			var out = window.getComputedStyle( panel ).direction === 'rtl' ? 1 : -1;
			var slant = lengthPx( window.getComputedStyle( panel ).getPropertyValue( '--slant' ), panel );
			return {
				out: out,
				// The slanted edge at the bottom of the panel, where it stands (it's furthest in there).
				edge: ( out > 0 ? p.right - slant : p.left + slant ) - g.left,
				feet: p.bottom - g.top,
				width: g.width,
				h: clamp( p.height * 0.3, 130, 190 ),
			};
		}

		var started = false;
		var hurrying = false;
		var finished;
		// Resolves once the dog is back behind the panel (or never came out), so the video dog can wait for it.
		var done = new Promise( function ( resolve ) {
			finished = resolve;
		} );

		/** Anchor x that keeps the whole dog (current pose) behind the panel. */
		function hiddenAt( a, geo ) {
			var pose = a.poses[ a.current ];
			return geo.edge - geo.out * ( Math.max( pose.front, pose.back ) + 6 );
		}

		async function run() {
			if ( hurrying ) {
				finished(); // sent back before it even came out
				return;
			}
			var svgs;
			try {
				svgs = await load( [ 'crouch', 'walk', 'stand' ] );
			} catch {
				finished();
				return;
			}
			if ( hurrying ) {
				finished();
				return;
			}
			var geo = geometry();
			dog = new Dog( grid, geo.h, svgs );
			var a = dog;

			a.face( geo.out );
			a.show( 'crouch' );
			a.place( hiddenAt( a, geo ), geo.feet );
			var crouch = a.poses.crouch;
			// Only the head clears the edge.
			var peek = geo.edge - geo.out * ( crouch.front - crouch.width * 0.3 );

			try {
				await step( a, wait( 150 ) );
				a.mood( 'sneaking', true );
				await step( a, a.moveTo( peek, false, 1300 ) ); // creeps out, head first
				await step( a, wait( 1100 ) ); // looks around
				a.mood( 'sneaking', false );
				a.show( 'walk', true );
				var walk = a.poses.walk;
				var out = clamp( geo.edge + geo.out * ( walk.back + geo.h * 0.5 ), walk.back, geo.width - walk.front );
				await step( a, a.moveTo( out, true ) );
				a.show( 'stand' );
				a.mood( 'happy', true );
				await step( a, wait( 1700 ) );
			} catch {
				if ( ! a.alive ) {
					finished(); // removed by a resize
					return;
				}
				a.pace = 0.6; // interrupted: hurry back from wherever it is
			}

			// Back behind the panel.
			a.mood( 'sneaking', false );
			a.mood( 'happy', false );
			a.face( -geo.out );
			a.show( 'walk' );
			await wait( 200 * a.pace );
			if ( a.alive ) {
				await a.moveTo( hiddenAt( a, geo ), true );
				a.remove();
			}
			finished();
		}

		/** Sends the dog back behind the panel now (the video dog is coming, or the hero scrolled away). */
		function hurry() {
			if ( hurrying ) {
				return;
			}
			hurrying = true;
			if ( ! started ) {
				finished();
			} else if ( dog && dog.alive ) {
				dog.interrupt();
			}
		}

		var io = new window.IntersectionObserver(
			function ( entries ) {
				if ( entries[ 0 ].isIntersecting && ! started ) {
					started = true;
					load( [ 'crouch', 'walk', 'stand' ] ).catch( function () {} );
					window.setTimeout( run, 1000 ); // after the panel's entrance animation
				} else if ( ! entries[ 0 ].isIntersecting && started ) {
					hurry();
				}
			},
			{ threshold: 0.5 }
		);
		io.observe( panel );

		return {
			hurry: hurry,
			done: done,
			relayout: function () {
				if ( dog && dog.alive ) {
					dog.remove(); // the panel moved: end the scene rather than walk through it
					finished();
				}
			},
		};
	}

	// ---------- 2. Video: run in behind the player, sit next to it, watch along ----------

	/**
	 * @param {HTMLVideoElement} video
	 * @param {?Object}          hero  The hero scene, if any (to wait for its dog).
	 */
	function videoScene( video, hero ) {
		var section = video.closest( '.nv-text' );
		var player = video.closest( '.text-block__video' );
		var body = section && section.querySelector( '.nv-text__body' );
		if ( ! section || ! player ) {
			return null;
		}

		var dog = null;
		var svgs = null;
		var state = 'waiting'; // waiting → entering → sitting
		var geo = null;
		var POSES_USED = [ 'walk', 'sit', 'tongue' ];

		function geometry() {
			var s = section.getBoundingClientRect();
			var v = player.getBoundingClientRect();
			var vw = document.documentElement.clientWidth;
			// It runs in from the nearer screen edge, behind the player, towards the text.
			var dir = ( v.left + v.right ) / 2 < vw / 2 ? 1 : -1;
			var inner = ( dir > 0 ? v.right : v.left ) - s.left;
			var screenEdge = ( dir > 0 ? 0 : vw ) - s.left;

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
			if ( h < 100 ) {
				return null;
			}
			var k = h / UNITS;
			// Ground a little below the player, so its paws show under it as it runs behind.
			var below = s.bottom - v.bottom;
			var feet = v.bottom - s.top + Math.min( h * 0.1, Math.max( 0, below - 8 ) );

			return {
				dir: dir,
				h: h,
				x: inner + dir * ( 72 - TUCK ) * k,
				feet: feet,
				start: screenEdge - dir * ( h * 1.2 ), // just outside the screen
			};
		}

		function sit() {
			dog.show( video.paused ? 'sit' : 'tongue' );
			dog.mood( 'watching', ! video.paused );
			state = 'sitting';
		}

		/** Puts it straight into the sitting pose (reduced motion, or after a resize). */
		function showSitting() {
			if ( dog ) {
				dog.remove();
			}
			dog = null;
			geo = geometry();
			if ( ! geo ) {
				state = 'done';
				return;
			}
			dog = new Dog( section, geo.h, svgs );
			dog.face( geo.dir );
			dog.place( geo.x, geo.feet );
			sit();
		}

		async function enter() {
			// One dog at a time: the hero dog hurries back behind its panel before this one comes in.
			if ( hero ) {
				hero.hurry();
			}
			try {
				var loaded = await Promise.all( [ load( POSES_USED ), wait( 900 ), hero ? hero.done : null ] );
				svgs = loaded[ 0 ];
			} catch {
				state = 'done';
				return;
			}
			if ( state !== 'waiting' ) {
				return;
			}
			section.classList.add( 'nv-mascot-host--clip' );
			if ( reduced ) {
				showSitting();
				return;
			}
			geo = geometry();
			if ( ! geo ) {
				state = 'done';
				return;
			}
			state = 'entering';
			dog = new Dog( section, geo.h, svgs );
			var a = dog;
			a.face( geo.dir );
			a.show( 'walk' );
			a.place( geo.start, geo.feet );
			try {
				await step( a, a.moveTo( geo.x, true ) );
				sit();
			} catch {
				// Replaced by a resize.
			}
		}

		function update() {
			if ( state === 'sitting' && dog ) {
				sit();
			}
		}

		video.addEventListener( 'play', update );
		video.addEventListener( 'pause', update );
		video.addEventListener( 'ended', update );

		var io = new window.IntersectionObserver(
			function ( entries ) {
				if ( entries[ 0 ].isIntersecting ) {
					io.disconnect();
					load( POSES_USED ).catch( function () {} );
					enter();
				}
			},
			{ threshold: 0.6 }
		);
		io.observe( video );

		return {
			relayout: function () {
				if ( svgs && ( state === 'entering' || state === 'sitting' ) ) {
					showSitting();
				}
			},
		};
	}

	// ---------- Start ----------

	var hero = heroScene();
	var scenes = [ hero ];
	document.querySelectorAll( '.nv-text .text-block__video video' ).forEach( function ( video ) {
		scenes.push( videoScene( video, hero ) );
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
