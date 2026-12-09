/**
 * Animated agent (decorative, aria-hidden). Desktop layout only (≥ 992px). Two scenes:
 *
 * 1. Hero: she hides behind the yellow panel, peeks out past its slanted edge, walks 3 steps,
 *    pauses, turns and walks back behind the panel. Once per page view.
 * 2. Text section with a video: when the video comes into view she walks in from the screen edge
 *    on the video's side and points at it until the visitor plays it, then walks away.
 *    Beside the video when the margin allows (smaller, fingertip just over its edge, on narrower
 *    screens), otherwise under it, otherwise not at all.
 *
 * Visitors who reduce motion: no hero scene; she stands still beside the video, pointing.
 * Styles: assets/css/agent-guide.css. Figure: inline SVG below (viewBox 160 × 292).
 */
( function () {
	'use strict';

	if ( ! window.matchMedia( '(min-width: 992px)' ).matches || ! ( 'IntersectionObserver' in window ) ) {
		return;
	}

	var reduced = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	var SVG = '<svg class="nv-agent__svg" viewBox="0 0 160 292" xmlns="http://www.w3.org/2000/svg" focusable="false"><ellipse cx="64" cy="289" rx="30" ry="3.2" fill="#101338" opacity=".14"/><g data-part="bob"><g data-part="arm-back"><path d="M47 70 Q55 64 61 73 L58 136 L49 136 Z" fill="#101338"/><ellipse cx="53.5" cy="141" rx="5" ry="6.5" fill="#e3b08c"/></g><g data-part="leg-back"><path d="M53 150 Q64 146 70 152 L67 280 L57 280 Z" fill="#0f1236"/><path d="M56 278 L67 278 Q76 280 78 286 L78 289 L55 289 Z" fill="#06071c"/></g><g data-part="leg-front"><path d="M57 150 Q70 146 76 152 L72 280 L62 280 Z" fill="#161a46"/><path d="M61 278 L72 278 Q81 280 83 286 L83 289 L60 289 Z" fill="#0b0d29"/></g><path d="M47 67 Q62 59 80 66 Q85 71 84 82 L80 117 Q78 125 80 133 L83 166 Q64 172 45 166 L48 133 Q50 125 48 117 L44 84 Q43 71 47 67 Z" fill="#1b1f4a"/><path d="M60 64 L75 64 L70 104 Z" fill="#fff"/><path d="M59 65 L64 66 L70 104 L66 108 Z" fill="#101338"/><path d="M76 65 L79 69 L72 104 L70 104 Z" fill="#101338"/><path d="M48 142 L80 142" stroke="#101338" stroke-width="1.4"/><circle cx="70.5" cy="122" r="1.7" fill="#0b0d29"/><circle cx="76" cy="81" r="2.3" fill="#fdd011"/><g data-part="head"><path d="M60 46 L71 46 L70 64 L61 64 Z" fill="#e3b08c"/><path d="M66 12 Q48 12 47 33 Q46 47 49 56 Q56 59 62 54 L60 40 Z" fill="#3b2a24"/><ellipse cx="67" cy="34" rx="14.5" ry="17" fill="#f1c7a5"/><path d="M51 30 Q52 12 68 12 Q83 13 83 30 Q76 21 66 21 Q60 28 52 33 Z" fill="#3b2a24"/><path d="M50 32 Q51 45 53 54 L49 55 Q46 44 50 32 Z" fill="#3b2a24"/><ellipse cx="70.5" cy="34" rx="1.5" ry="2" fill="#2a1d18"/><ellipse cx="78.5" cy="34" rx="1.3" ry="1.9" fill="#2a1d18"/><path d="M67.5 29.5 Q70.5 28 73 29.5 M77 29.6 Q79 28.6 80.5 29.8" stroke="#3b2a24" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M76 36 Q78.5 39.5 76 40.5" stroke="#d29a76" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M70 43.5 Q74.5 47 78.5 43" stroke="#b5524a" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="66" cy="40" r="3" fill="#f29c94" opacity=".35"/></g><path d="M57 61 Q66 70 78 61 Q79 69 71 72 Q61 72 57 61 Z" fill="#61c2ee"/><path d="M69 70 L77 85 L72 87 L66 72 Z" fill="#3fafe3"/><path d="M68 70 L62 83 L66 85 L71 72 Z" fill="#61c2ee"/><g data-part="arm-front"><path d="M66 70 Q76 63 81 72 L78 136 L68 136 Z" fill="#232860"/><path d="M68 132 L78 132 L78 137 L68 137 Z" fill="#fff"/><ellipse cx="73" cy="142" rx="5.2" ry="6.8" fill="#f1c7a5"/><rect data-part="finger" x="71.2" y="144" width="3.6" height="14" rx="1.8" fill="#f1c7a5"/></g></g></svg>';

	// Figure geometry, in SVG user units.
	var VB_H = 292;
	var CENTER = 64; // body center (x)
	var BODY = 22; // half the body's width, shoes and hair included
	var FEET = 289; // ground line (y)
	var SHOULDER_X = 8; // front shoulder, ahead of the body center
	var SHOULDER_Y = 74;
	var REACH = SHOULDER_X + 86; // body center to fingertip, arm level

	var STEP = 0.3; // step length, as a share of her height
	var STEP_MS = 450;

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
	function Agent( host, height ) {
		this.h = height;
		this.s = height / VB_H;
		this.x = 0;
		this.alive = true;
		this.anim = null;

		var el = document.createElement( 'div' );
		el.className = 'nv-agent';
		el.setAttribute( 'aria-hidden', 'true' );
		el.style.setProperty( '--nv-agent-h', height + 'px' );
		el.style.setProperty( '--nv-agent-cycle', STEP_MS * 2 + 'ms' );
		el.innerHTML = '<div class="nv-agent__flip">' + SVG + '</div>';
		host.classList.add( 'nv-agent-host' );
		host.appendChild( el );
		this.el = el;
	}

	Agent.prototype.offset = function ( cx ) {
		return 'translateX(' + ( cx - CENTER * this.s ).toFixed( 1 ) + 'px)';
	};

	Agent.prototype.place = function ( cx, feet ) {
		this.x = cx;
		this.el.style.top = ( feet - FEET * this.s ).toFixed( 1 ) + 'px';
		this.el.style.transform = this.offset( cx );
	};

	/** +1: faces right (as drawn), -1: faces left. */
	Agent.prototype.face = function ( dir ) {
		this.el.classList.toggle( 'is-mirrored', dir < 0 );
	};

	Agent.prototype.pose = function ( name, on ) {
		this.el.classList.toggle( 'is-' + name, on );
	};

	/**
	 * Moves to `cx`. Walking: at step pace, legs moving. Otherwise a glide of `ms`.
	 *
	 * @return {Promise<void>}
	 */
	Agent.prototype.moveTo = function ( cx, walking, ms ) {
		var self = this;
		var from = this.offset( this.x );
		var to = this.offset( cx );
		var duration = walking ? ( Math.abs( cx - this.x ) / ( STEP * this.h ) ) * STEP_MS : ms;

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

	Agent.prototype.remove = function () {
		this.alive = false;
		if ( this.anim ) {
			this.anim.cancel();
		}
		this.el.remove();
	};

	/** Rejects once the figure was removed (resize, video played), so a scene stops mid-way. */
	function step( agent, promise ) {
		return Promise.resolve( promise ).then( function () {
			if ( ! agent.alive ) {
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

		var agent = null;

		function geometry() {
			var g = grid.getBoundingClientRect();
			var p = panel.getBoundingClientRect();
			// RTL: the panel is on the left and its slanted edge on its right, so she comes out to the right.
			var out = window.getComputedStyle( panel ).direction === 'rtl' ? 1 : -1;
			var slant = lengthPx( window.getComputedStyle( panel ).getPropertyValue( '--slant' ), panel );
			return {
				out: out,
				// The slanted edge at the bottom of the panel, where she stands (it's furthest in there).
				edge: ( out > 0 ? p.right - slant : p.left + slant ) - g.left,
				feet: p.bottom - g.top,
				width: g.width,
				h: clamp( p.height * 0.5, 240, 340 ),
			};
		}

		async function run() {
			var geo = geometry();
			agent = new Agent( grid, geo.h );
			var a = agent;
			var s = a.s;
			var hidden = geo.edge - geo.out * ( BODY * s + 6 );
			var peek = geo.edge - geo.out * 4 * s;
			var out = clamp( peek + geo.out * 3 * STEP * geo.h, BODY * s, geo.width - BODY * s );

			a.face( geo.out );
			a.place( hidden, geo.feet );

			try {
				await step( a, wait( 300 ) );
				a.pose( 'leaning', true ); // head first
				await step( a, a.moveTo( peek, false, 900 ) );
				await step( a, wait( 1100 ) );
				a.pose( 'leaning', false );
				await step( a, wait( 450 ) );
				await step( a, a.moveTo( out, true ) ); // 3 steps
				a.pose( 'idle', true );
				await step( a, wait( 2200 ) );
				a.pose( 'idle', false );
				a.face( -geo.out );
				await step( a, wait( 300 ) );
				await step( a, a.moveTo( hidden, true ) );
				a.remove();
			} catch {
				// Stopped by a resize: nothing to do.
			}
		}

		var io = new window.IntersectionObserver(
			function ( entries ) {
				if ( entries[ 0 ].isIntersecting ) {
					io.disconnect();
					window.setTimeout( run, 1200 ); // after the panel's entrance animation
				}
			},
			{ threshold: 0.5 }
		);
		io.observe( panel );

		return {
			relayout: function () {
				if ( agent && agent.alive ) {
					agent.remove(); // the panel moved: end the scene rather than walk through it
				}
			},
		};
	}

	// ---------- 2. Video: walk in, point, wait ----------

	function videoScene( video ) {
		var section = video.closest( '.nv-text' );
		if ( ! section ) {
			return null;
		}

		var agent = null;
		var state = 'waiting'; // waiting → entering → pointing → leaving / done
		var geo = null;

		function geometry() {
			var s = section.getBoundingClientRect();
			var v = video.getBoundingClientRect();
			var vw = document.documentElement.clientWidth;
			// She stands on the side of the video that faces the nearer screen edge, facing the video.
			var dir = ( v.left + v.right ) / 2 < vw / 2 ? 1 : -1;
			var edge = ( dir > 0 ? v.left : v.right ) - s.left;
			var screenEdge = ( dir > 0 ? 0 : vw ) - s.left;
			var feet = v.bottom - s.top;
			var h, sc, cx;

			/** Beside the video, fingertip `gap` px before its edge (negative: inside it, at mid-height). */
			function beside( height, gap ) {
				h = height;
				sc = h / VB_H;
				cx = edge - dir * ( REACH * sc + gap );
				return ( cx - screenEdge ) * dir >= BODY * sc + 8;
			}

			// 1. Beside the video, clear of it. 2. Smaller, the fingertip just over its edge (above the
			// controls). 3. Under its outer corner, head clear of the controls. Otherwise not at all.
			if ( ! beside( clamp( v.height * 0.62, 210, 300 ), 12 ) && ! beside( 200, -24 ) ) {
				var room = s.bottom - v.bottom - 20;
				sc = Math.min( 260 / VB_H, room / ( FEET - 12 ) );
				h = sc * VB_H;
				if ( h < 180 ) {
					return null;
				}
				cx = edge + dir * ( BODY * sc + 16 );
				feet = v.bottom - s.top + 12 + ( FEET - 12 ) * sc;
			}

			// Arm angle: from her shoulder to a point inside the video (the figure points down at 0deg).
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
				start: screenEdge - dir * 40 * sc, // just outside the screen
				angle: clamp( angle, -165, -35 ),
			};
		}

		function point() {
			agent.el.style.setProperty( '--nv-agent-point', geo.angle.toFixed( 1 ) + 'deg' );
			agent.pose( 'pointing', true );
			state = 'pointing';
		}

		/** Puts her straight into the final pose (reduced motion, or after a resize). */
		function showPointing() {
			if ( agent ) {
				agent.remove();
			}
			agent = null;
			geo = geometry();
			if ( ! geo ) {
				state = 'done';
				return;
			}
			agent = new Agent( section, geo.h );
			agent.face( geo.dir );
			agent.place( geo.cx, geo.feet );
			point();
		}

		async function enter() {
			await wait( 900 ); // the video column's own entrance animation
			if ( state !== 'waiting' ) {
				return;
			}
			section.classList.add( 'nv-agent-host--clip' );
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
			agent = new Agent( section, geo.h );
			var a = agent;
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
			if ( ! agent || ( previous !== 'pointing' && previous !== 'entering' ) ) {
				state = 'done';
				return;
			}
			var a = agent;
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
				} else if ( state === 'leaving' && agent ) {
					agent.remove();
				}
			},
		};
	}

	// ---------- Start ----------

	var scenes = [ heroScene() ];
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
