/**
 * Animated owl mascot (decorative, aria-hidden). Desktop layout only (≥ 992px). Two scenes:
 *
 * 1. Hero: the owl hides behind the yellow panel, peeks out past its slanted edge, waddles 4 steps,
 *    pauses with a head tilt, turns and waddles back behind the panel. Once per page view, about 5
 *    seconds. It hurries back early when the hero scrolls out of view or the video owl is coming:
 *    there's only ever one owl on the page.
 * 2. Text section with a video: when the video comes into view the owl waddles in from the screen
 *    edge on the video's side and points at it with a wing until the visitor plays it, then leaves.
 *    Beside the video when the margin allows (smaller, wing tip just over its edge, on narrower
 *    screens), otherwise under it, otherwise not at all.
 *
 * Visitors who reduce motion: no hero scene; the owl stands still beside the video, pointing.
 * Styles: assets/css/mascot.css. Figure: inline SVG below (viewBox 160 × 180).
 */
( function () {
	'use strict';

	if ( ! window.matchMedia( '(min-width: 992px)' ).matches || ! ( 'IntersectionObserver' in window ) ) {
		return;
	}

	var reduced = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	var SVG = '<svg class="nv-mascot__svg" viewBox="0 0 160 180" xmlns="http://www.w3.org/2000/svg" focusable="false"><defs><radialGradient id="nvm-body" cx=".42" cy=".32" r=".75"><stop offset="0" stop-color="#2d3580"/><stop offset=".6" stop-color="#1b1f4a"/><stop offset="1" stop-color="#0c0f30"/></radialGradient><linearGradient id="nvm-belly" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4396"/><stop offset="1" stop-color="#262d6c"/></linearGradient><linearGradient id="nvm-wing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f2457"/><stop offset="1" stop-color="#0b0e2c"/></linearGradient><radialGradient id="nvm-disc" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#e3f3fc"/><stop offset="1" stop-color="#a9dcf5"/></radialGradient><radialGradient id="nvm-iris" cx=".45" cy=".4" r=".65"><stop offset="0" stop-color="#fff07a"/><stop offset=".55" stop-color="#fdd011"/><stop offset="1" stop-color="#e09a00"/></radialGradient></defs><ellipse cx="64" cy="176.5" rx="38" ry="3.6" fill="#101338" opacity=".16"/><g data-part="bob"><g data-part="foot-back"><path d="M50 167 C50 172 48.6 175 47 176.4 M55 167 L55 176.8 M60 167 C60 172 61.4 175 63 176.4" stroke="#d99a00" stroke-width="3.8" stroke-linecap="round" fill="none"/></g><g data-part="wing-back"><path d="M37 86 C24 94 19 118 23 140 C25 151 31.4 155 36 151 C40.6 137 42.6 110 41 90 Z" fill="url(#nvm-wing)"/></g><path d="M64 58 C96 58 108 90 106 121 C104 150 88 169 64 169 C40 169 24 150 22 121 C20 90 32 58 64 58 Z" fill="url(#nvm-body)"/><path d="M66 92 C88 92 96 112 95 131 C94 151 82 163 66 163 C50 163 38 151 37 131 C36 112 44 92 66 92 Z" fill="url(#nvm-belly)"/><path d="M50 110 q4 5 8 0 M60 110 q4 5 8 0 M70 110 q4 5 8 0 M80 110 q4 5 8 0 M45 122 q4 5 8 0 M55 122 q4 5 8 0 M65 122 q4 5 8 0 M75 122 q4 5 8 0 M85 122 q4 5 8 0 M45 134 q4 5 8 0 M55 134 q4 5 8 0 M65 134 q4 5 8 0 M75 134 q4 5 8 0 M85 134 q4 5 8 0 M50 146 q4 5 8 0 M60 146 q4 5 8 0 M70 146 q4 5 8 0 M80 146 q4 5 8 0" stroke="#61c2ee" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".6"/><g data-part="foot-front"><path d="M70 167 C70 172 68.6 175 67 176.4 M75 167 L75 176.8 M80 167 C80 172 81.4 175 83 176.4" stroke="#f5b400" stroke-width="3.8" stroke-linecap="round" fill="none"/></g><g data-part="head"><path d="M35 36 L27 10 L50 27 Z" fill="#0c0f30"/><path d="M97 36 L107 10 L82 27 Z" fill="#0c0f30"/><path d="M66 20 C95 20 108 40 106 64 C104 87 88 99 66 99 C44 99 27 87 25 64 C23 40 37 20 66 20 Z" fill="url(#nvm-body)"/><path d="M50 28 q3 -3 6 0 M60 26 q3 -3 6 0 M70 26 q3 -3 6 0 M80 28 q3 -3 6 0" stroke="#3d4699" stroke-width="1.2" stroke-linecap="round" fill="none"/><circle cx="54" cy="59" r="17" fill="url(#nvm-disc)"/><circle cx="83" cy="59" r="17" fill="url(#nvm-disc)"/><circle cx="55" cy="59.5" r="10.5" fill="url(#nvm-iris)" stroke="#101338" stroke-width="1.4"/><circle cx="84" cy="59.5" r="10.5" fill="url(#nvm-iris)" stroke="#101338" stroke-width="1.4"/><circle cx="57.4" cy="59.8" r="5.6" fill="#0a0c26"/><circle cx="86.4" cy="59.8" r="5.6" fill="#0a0c26"/><circle cx="59.6" cy="56.8" r="2.1" fill="#fff"/><circle cx="88.6" cy="56.8" r="2.1" fill="#fff"/><circle cx="55.6" cy="62.4" r=".9" fill="#fff" opacity=".7"/><circle cx="84.6" cy="62.4" r=".9" fill="#fff" opacity=".7"/><g data-part="lids"><circle cx="55" cy="59.5" r="12" fill="#d6edf9"/><circle cx="84" cy="59.5" r="12" fill="#d6edf9"/><path d="M46 59 Q55 66 64 59 M75 59 Q84 66 93 59" stroke="#101338" stroke-width="2.2" stroke-linecap="round" fill="none"/></g><path d="M38 44 C47 38 59 40 69.5 50 C79 40 91 38 100 44" stroke="#0c0f30" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M64.6 66 C68 63.4 73.6 63.6 75.6 66.4 C74.2 71 72 75.6 69.6 79.6 C67.4 75.4 65.4 71 64.6 66 Z" fill="#fdd011"/><path d="M69.6 79.6 C71.6 75.8 73.6 71.6 75.6 66.4 C75 70.8 72.8 76 69.6 79.6 Z" fill="#d99a00"/><ellipse cx="44" cy="76" rx="5" ry="2.6" fill="#ec8f86" opacity=".28"/><ellipse cx="94" cy="76" rx="5" ry="2.6" fill="#ec8f86" opacity=".28"/></g><g data-part="wing-front"><path d="M90 86 C104 94 109 118 105 140 C103 151 97 156 92 152 C87.4 138 85.6 110 86.6 90 Z" fill="url(#nvm-wing)"/><path d="M92 100 C96 112 97 126 95.6 140 M97.6 104 C101 116 101.6 128 100.4 140" stroke="#3d4699" stroke-width="1.1" stroke-linecap="round" fill="none"/><path d="M95 148 C97 151 99 152 101 150" stroke="#61c2ee" stroke-width="1.4" stroke-linecap="round" fill="none" opacity=".8"/></g></g></svg>';

	// Figure geometry, in SVG user units.
	var VB_H = 180;
	var CENTER = 64; // body center (x)
	var BODY = 42; // half the body's width
	var TOP = 12; // tips of the ear tufts (y)
	var FEET = 176; // ground line (y)
	var SHOULDER_X = 26; // front wing joint, ahead of the body center
	var SHOULDER_Y = 90;
	var REACH = SHOULDER_X + 64; // body center to wing tip, wing level

	var STEP = 0.2; // step length, as a share of its height
	var STEP_MS = 320;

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

	/**
	 * One figure inside `host`. Positions are in host px: `cx` = body center, `feet` = ground line.
	 *
	 * @param {HTMLElement} host
	 * @param {number}      height
	 */
	function Mascot( host, height ) {
		this.h = height;
		this.s = height / VB_H;
		this.x = 0;
		this.alive = true;
		this.anim = null;
		this.pace = 1; // < 1: faster

		// interrupt() rejects this, which ends whatever step the scene is waiting on.
		var self = this;
		this.breaker = new Promise( function ( resolve, reject ) {
			self.breakNow = reject;
		} );
		this.breaker.catch( function () {} );

		var el = document.createElement( 'div' );
		el.className = 'nv-mascot';
		el.setAttribute( 'aria-hidden', 'true' );
		el.style.setProperty( '--nv-mascot-h', height + 'px' );
		el.style.setProperty( '--nv-mascot-cycle', STEP_MS * 2 + 'ms' );
		// Gradient ids must be unique on the page (the hero and a video can each show one).
		el.innerHTML = '<div class="nv-mascot__flip">' + SVG.replace( /nvm-/g, 'nvm' + ++count + '-' ) + '</div>';
		host.classList.add( 'nv-mascot-host' );
		host.appendChild( el );
		this.el = el;
	}

	Mascot.prototype.offset = function ( cx ) {
		return 'translateX(' + ( cx - CENTER * this.s ).toFixed( 1 ) + 'px)';
	};

	Mascot.prototype.place = function ( cx, feet ) {
		this.x = cx;
		this.el.style.top = ( feet - FEET * this.s ).toFixed( 1 ) + 'px';
		this.el.style.transform = this.offset( cx );
	};

	/** +1: faces right (as drawn), -1: faces left. */
	Mascot.prototype.face = function ( dir ) {
		this.el.classList.toggle( 'is-mirrored', dir < 0 );
	};

	Mascot.prototype.pose = function ( name, on ) {
		this.el.classList.toggle( 'is-' + name, on );
	};

	/**
	 * Moves to `cx`. Walking: at step pace, legs moving. Otherwise a glide of `ms`.
	 *
	 * @return {Promise<void>}
	 */
	Mascot.prototype.moveTo = function ( cx, walking, ms ) {
		var self = this;
		var from = this.offset( this.x );
		var to = this.offset( cx );
		var duration = ( walking ? ( Math.abs( cx - this.x ) / ( STEP * this.h ) ) * STEP_MS : ms ) * this.pace;

		this.el.style.setProperty( '--nv-mascot-cycle', STEP_MS * 2 * this.pace + 'ms' );
		this.x = cx;
		this.el.style.transform = to;
		this.pose( 'walking', walking );
		this.anim = this.el.animate( [ { transform: from }, { transform: to } ], {
			duration: Math.max( 1, duration ),
			easing: walking ? 'linear' : 'cubic-bezier(0.2, 0.8, 0.2, 1)',
		} );

		return this.anim.finished
			.catch( function () {} )
			.then( function () {
				self.pose( 'walking', false );
			} );
	};

	/** Stops the scene's current step and freezes the figure where it is now (even mid-walk). */
	Mascot.prototype.interrupt = function () {
		var now = new window.DOMMatrixReadOnly( window.getComputedStyle( this.el ).transform );
		if ( this.anim ) {
			this.anim.cancel();
		}
		this.x = now.m41 + CENTER * this.s;
		this.el.style.transform = this.offset( this.x );
		this.pose( 'walking', false );
		this.breakNow( new Error( 'interrupted' ) );
	};

	Mascot.prototype.remove = function () {
		this.alive = false;
		if ( this.anim ) {
			this.anim.cancel();
		}
		this.el.remove();
	};

	/**
	 * Waits for one step of a scene. Rejects once the figure was removed (resize, video played) or
	 * interrupted, so the scene stops mid-way.
	 */
	function step( mascot, promise ) {
		return Promise.race( [ promise, mascot.breaker ] ).then( function () {
			if ( ! mascot.alive ) {
				throw new Error( 'stopped' );
			}
		} );
	}

	// ---------- 1. Hero: peek, 3 steps, pause, back ----------

	function heroScene() {
		var grid = document.querySelector( '.hero .hero__grid' );
		var panel = grid && grid.querySelector( '.hero__panel' );
		if ( ! panel || reduced ) {
			return null;
		}

		var mascot = null;

		function geometry() {
			var g = grid.getBoundingClientRect();
			var p = panel.getBoundingClientRect();
			// RTL: the panel is on the left and its slanted edge on its right, so the owl comes out to the right.
			var out = window.getComputedStyle( panel ).direction === 'rtl' ? 1 : -1;
			var slant = lengthPx( window.getComputedStyle( panel ).getPropertyValue( '--slant' ), panel );
			return {
				out: out,
				// The slanted edge at the bottom of the panel, where it stands (it's furthest in there).
				edge: ( out > 0 ? p.right - slant : p.left + slant ) - g.left,
				feet: p.bottom - g.top,
				width: g.width,
				h: clamp( p.height * 0.3, 150, 220 ),
			};
		}

		var started = false;
		var hurrying = false;
		var finished;
		// Resolves once the owl is back behind the panel (or never came out), so the video owl can wait for it.
		var done = new Promise( function ( resolve ) {
			finished = resolve;
		} );

		async function run() {
			if ( hurrying ) {
				finished(); // sent back before it even came out
				return;
			}
			var geo = geometry();
			mascot = new Mascot( grid, geo.h );
			var a = mascot;
			var s = a.s;
			var hidden = geo.edge - geo.out * ( BODY * s + 6 );
			var peek = geo.edge - geo.out * 40 * s; // leaning, only the head clears the edge
			var out = clamp( peek + geo.out * 4 * STEP * geo.h, BODY * s, geo.width - BODY * s );

			a.face( geo.out );
			a.place( hidden, geo.feet );

			try {
				await step( a, wait( 200 ) );
				a.pose( 'leaning', true ); // head first
				await step( a, a.moveTo( peek, false, 700 ) );
				await step( a, wait( 700 ) );
				a.pose( 'leaning', false );
				await step( a, wait( 350 ) );
				await step( a, a.moveTo( out, true ) ); // 4 steps
				a.pose( 'idle', true );
				await step( a, wait( 1200 ) );
			} catch {
				if ( ! a.alive ) {
					finished(); // removed by a resize
					return;
				}
				a.pace = 0.5; // interrupted: hurry back from wherever it is
			}

			// Back behind the panel.
			a.pose( 'leaning', false );
			a.pose( 'idle', false );
			a.face( -geo.out );
			await wait( 250 * a.pace );
			if ( a.alive ) {
				await a.moveTo( hidden, true );
				a.remove();
			}
			finished();
		}

		/** Sends the owl back behind the panel now (the video owl is coming, or the hero scrolled away). */
		function hurry() {
			if ( hurrying ) {
				return;
			}
			hurrying = true;
			if ( ! started ) {
				finished();
			} else if ( mascot && mascot.alive ) {
				mascot.interrupt();
			}
		}

		var io = new window.IntersectionObserver(
			function ( entries ) {
				if ( entries[ 0 ].isIntersecting && ! started ) {
					started = true;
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
				if ( mascot && mascot.alive ) {
					mascot.remove(); // the panel moved: end the scene rather than walk through it
					finished();
				}
			},
		};
	}

	// ---------- 2. Video: walk in, point, wait ----------

	/**
	 * @param {HTMLVideoElement} video
	 * @param {?Object}          hero  The hero scene, if any (to wait for its owl).
	 */
	function videoScene( video, hero ) {
		var section = video.closest( '.nv-text' );
		if ( ! section ) {
			return null;
		}

		var mascot = null;
		var state = 'waiting'; // waiting → entering → pointing → leaving / done
		var geo = null;

		function geometry() {
			var s = section.getBoundingClientRect();
			var v = video.getBoundingClientRect();
			var vw = document.documentElement.clientWidth;
			// It stands on the side of the video that faces the nearer screen edge, facing the video.
			var dir = ( v.left + v.right ) / 2 < vw / 2 ? 1 : -1;
			var edge = ( dir > 0 ? v.left : v.right ) - s.left;
			var screenEdge = ( dir > 0 ? 0 : vw ) - s.left;
			var feet = v.bottom - s.top;
			var h, sc, cx;

			/** Beside the video, wing tip `gap` px before its edge (negative: inside it, at mid-height). */
			function beside( height, gap ) {
				h = height;
				sc = h / VB_H;
				cx = edge - dir * ( REACH * sc + gap );
				return ( cx - screenEdge ) * dir >= BODY * sc + 8;
			}

			// 1. Beside the video, clear of it. 2. Smaller (two sizes), the wing tip just over its edge
			// (above the controls). 3. Under its outer corner, head clear of the controls. Otherwise not at all.
			if (
				! beside( clamp( v.height * 0.42, 150, 210 ), 12 ) &&
				! beside( 130, -16 ) &&
				! beside( 110, -22 )
			) {
				var room = s.bottom - v.bottom - 20;
				sc = Math.min( 190 / VB_H, room / ( FEET - TOP ) );
				h = sc * VB_H;
				if ( h < 110 ) {
					return null;
				}
				cx = edge + dir * ( BODY * sc + 16 );
				feet = v.bottom - s.top + 12 + ( FEET - TOP ) * sc;
			}

			// Wing angle: from its wing joint to a point inside the video (the wing hangs down at 0deg).
			var sx = cx + dir * SHOULDER_X * sc;
			var sy = feet - ( FEET - SHOULDER_Y ) * sc;
			var tx = edge + dir * v.width * 0.3;
			var ty = v.top - s.top + v.height * 0.45;
			var angle = ( Math.atan2( -( tx - sx ) * dir, ty - sy ) * 180 ) / Math.PI;

			return {
				dir: dir,
				h: h,
				cx: cx,
				feet: feet,
				start: screenEdge - dir * ( BODY + 12 ) * sc, // just outside the screen
				angle: clamp( angle, -165, -35 ),
			};
		}

		function point() {
			mascot.el.style.setProperty( '--nv-mascot-point', geo.angle.toFixed( 1 ) + 'deg' );
			mascot.pose( 'pointing', true );
			state = 'pointing';
		}

		/** Puts it straight into the final pose (reduced motion, or after a resize). */
		function showPointing() {
			if ( mascot ) {
				mascot.remove();
			}
			mascot = null;
			geo = geometry();
			if ( ! geo ) {
				state = 'done';
				return;
			}
			mascot = new Mascot( section, geo.h );
			mascot.face( geo.dir );
			mascot.place( geo.cx, geo.feet );
			point();
		}

		async function enter() {
			// One owl at a time: the hero owl hurries back behind its panel before this one comes in.
			if ( hero ) {
				hero.hurry();
			}
			await Promise.all( [ wait( 900 ), hero ? hero.done : null ] ); // + the video column's entrance
			if ( state !== 'waiting' ) {
				return;
			}
			section.classList.add( 'nv-mascot-host--clip' );
			if ( reduced ) {
				showPointing();
				return;
			}
			geo = geometry();
			if ( ! geo ) {
				state = 'done';
				return;
			}
			state = 'entering';
			mascot = new Mascot( section, geo.h );
			var a = mascot;
			a.face( geo.dir );
			a.place( geo.start, geo.feet );
			try {
				await step( a, a.moveTo( geo.cx, true ) );
				point();
			} catch {
				// Replaced by a resize.
			}
		}

		async function leave() {
			var previous = state;
			state = 'leaving';
			if ( ! mascot || ( previous !== 'pointing' && previous !== 'entering' ) ) {
				state = 'done';
				return;
			}
			var a = mascot;
			if ( reduced ) {
				a.remove();
				return;
			}
			try {
				if ( a.anim ) {
					a.anim.finish();
				}
				a.pose( 'pointing', false );
				await step( a, wait( 350 ) );
				a.face( -geo.dir );
				await step( a, wait( 250 ) );
				await step( a, a.moveTo( geo.start, true ) );
				a.remove();
			} catch {
				// Removed already.
			}
			state = 'done';
		}

		video.addEventListener( 'play', leave, { once: true } );

		var io = new window.IntersectionObserver(
			function ( entries ) {
				if ( entries[ 0 ].isIntersecting ) {
					io.disconnect();
					if ( video.paused && video.currentTime === 0 ) {
						enter();
					}
				}
			},
			{ threshold: 0.6 }
		);
		io.observe( video );

		return {
			relayout: function () {
				if ( state === 'entering' || state === 'pointing' ) {
					showPointing();
				} else if ( state === 'leaving' && mascot ) {
					mascot.remove();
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
