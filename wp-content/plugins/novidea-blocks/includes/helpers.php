<?php
/**
 * Shared rendering helpers for the blocks.
 *
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

/** Section surfaces (design-system.md §3.3) a block may use. */
const NOVIDEA_SURFACES = array( 'light', 'subtle', 'tint', 'navy', 'fade', 'lilac' ); // lilac: feature cards only (its block.json enum).

/** A surface from block attributes, falling back to $default when unknown. */
function novidea_surface( $value, string $default = 'light' ): string {
	return in_array( $value, NOVIDEA_SURFACES, true ) ? $value : $default;
}

/**
 * The HTML hero artwork for a page slug, from assets/heroes/<slug>.html ('' when there is none).
 * The files are a fixed 2190×1250 composition whose sizes are in cqw, so it scales with its column;
 * they are plugin files (trusted, edited in git), never editor input. {{LOGO}} becomes the logo URL.
 */
function novidea_hero_artwork( string $slug ): string {
	$slug = sanitize_key( $slug );
	// Swapped for now (owner, 30/12/2026): /solution shows the why-novidea artwork and the other way round.
	$swap = array(
		'solution'    => 'why-novidea',
		'why-novidea' => 'solution',
	);
	$slug = $swap[ $slug ] ?? $slug;
	$file = NOVIDEA_BLOCKS_DIR . '/assets/heroes/' . $slug . '.html';
	if ( '' === $slug || ! is_readable( $file ) ) {
		return '';
	}
	$html = (string) file_get_contents( $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- local plugin file.
	$logo = esc_url( NOVIDEA_BLOCKS_URL . 'assets/heroes/novidea-logo.webp' );
	return '<div class="nv-art nv-art--' . esc_attr( $slug ) . '" aria-hidden="true">' . str_replace( '{{LOGO}}', $logo, $html ) . '</div>';
}

/**
 * Decorative layer behind the hero and page-header picture (owner, 27/12/2026; design-system.md §0.1).
 * Every page shares two thin tilted gold rings with glowing nodes and a few gold particles; each page adds
 * a small set of marks that relate to its content (minimal, low opacity):
 *   home          a line chart (three segments) and two outline squares
 *   ai            four-point "AI" stars
 *   solution      separate systems (small squares) whose lines meet in one point: one platform
 *   capabilities  a renewal-cycle arrow and a small grid of modules
 *   why-novidea   360° arcs and a shield outline (security)
 *   israel        a map pin with a ping and a dotted route
 * The viewBox is about the shape of the box it covers (1000×560), so circles stay round. Nodes, particles
 * and stars glow a few times after load (common.css). Hidden from assistive technology.
 *
 * @param string $slug The page's slug (post_name); unknown slugs get the shared layer only.
 */
function novidea_hero_orbits( string $slug = '' ): string {
	// A point on an ellipse (cx, cy, rx, ry) at angle $deg, in the ellipse's own (unrotated) frame.
	$on   = static fn ( float $cx, float $cy, float $rx, float $ry, float $deg ): array => array(
		round( $cx + $rx * cos( deg2rad( $deg ) ), 1 ),
		round( $cy + $ry * sin( deg2rad( $deg ) ), 1 ),
	);
	$node = static fn ( array $p, float $r, int $i ): string => sprintf(
		'<circle class="nv-orbits__glow" style="--i:%3$d" cx="%1$s" cy="%2$s" r="%4$s"/><circle class="nv-orbits__node" style="--i:%3$d" cx="%1$s" cy="%2$s" r="%5$s"/>',
		$p[0],
		$p[1],
		$i,
		$r * 3,
		$r
	);
	$dot  = static fn ( float $x, float $y, float $r, int $i ): string => sprintf( '<circle class="nv-orbits__dot" style="--i:%3$d" cx="%1$s" cy="%2$s" r="%4$s"/>', $x, $y, $i, $r );
	$star = static fn ( float $x, float $y, float $r, int $i ): string => sprintf(
		'<path class="nv-orbits__star" style="--i:%1$d" d="M%2$s %3$sQ%4$s %5$s %6$s %7$sQ%4$s %8$s %2$s %9$sQ%10$s %8$s %11$s %7$sQ%10$s %5$s %2$s %3$sZ"/>',
		$i,
		$x,
		$y - $r,
		$x + $r * 0.18,
		$y - $r * 0.18,
		$x + $r,
		$y,
		$y + $r * 0.18,
		$y + $r,
		$x - $r * 0.18,
		$x - $r
	);
	$line = static fn ( array $pts, string $class = 'nv-orbits__mark' ): string => '<polyline class="' . $class . '" points="' . implode( ' ', array_map( static fn ( $p ) => $p[0] . ',' . $p[1], $pts ) ) . '"/>';

	switch ( sanitize_key( $slug ) ) {
		case 'home':
			$chart = array( array( 790, 140 ), array( 835, 108 ), array( 872, 124 ), array( 930, 76 ) );
			$marks = $line( $chart, 'nv-orbits__chart' )
				. implode( '', array_map( static fn ( $p ) => sprintf( '<circle class="nv-orbits__chart-dot" cx="%s" cy="%s" r="4"/>', $p[0], $p[1] ), $chart ) )
				. '<rect class="nv-orbits__mark" x="215" y="40" width="26" height="26" rx="3"/><rect class="nv-orbits__mark" x="255" y="515" width="16" height="16" rx="2"/>';
			break;
		case 'ai':
			$marks = $star( 930, 40, 16, 0 );
			break;
		case 'solution':
			$marks = $line( array( array( 234, 68 ), array( 420, 100 ) ) ) . $line( array( array( 304, 48 ), array( 420, 100 ) ) ) . $line( array( array( 374, 60 ), array( 420, 100 ) ) )
				. '<rect class="nv-orbits__mark" x="220" y="54" width="28" height="28" rx="4"/><rect class="nv-orbits__mark" x="290" y="34" width="28" height="28" rx="4"/><rect class="nv-orbits__mark" x="360" y="46" width="28" height="28" rx="4"/>'
				. $node( array( 420, 100 ), 5, 5 );
			break;
		case 'capabilities':
			$marks = '<path class="nv-orbits__mark" d="M955 70a30 30 0 1 1-12-24"/><path class="nv-orbits__mark" d="M935 38l9 9-11 5"/>'
				. '<g class="nv-orbits__grid">'
				. '<rect x="560" y="505" width="16" height="16" rx="3"/><rect x="584" y="505" width="16" height="16" rx="3"/><rect x="608" y="505" width="16" height="16" rx="3"/>'
				. '<rect x="560" y="529" width="16" height="16" rx="3"/><rect class="nv-orbits__grid-on" x="584" y="529" width="16" height="16" rx="3"/><rect x="608" y="529" width="16" height="16" rx="3"/></g>';
			break;
		case 'why-novidea':
			$marks = '<path class="nv-orbits__mark" d="M912 96a22 22 0 1 1 22 22"/><path class="nv-orbits__mark" d="M898 96a36 36 0 1 1 36 36"/><path class="nv-orbits__mark nv-orbits__mark--faint" d="M884 96a50 50 0 1 1 50 50"/>'
				. '<path class="nv-orbits__mark" d="M260 480l26 10v20c0 18-12 30-26 36-14-6-26-18-26-36v-20z"/><path class="nv-orbits__mark" d="M250 514l8 8 14-16"/>';
			break;
		case 'israel':
			$marks = '<path class="nv-orbits__mark" d="M930 98c-14-16-24-28-24-42a24 24 0 0 1 48 0c0 14-10 26-24 42z"/><circle class="nv-orbits__mark" cx="930" cy="56" r="8"/>'
				. '<ellipse class="nv-orbits__mark nv-orbits__mark--faint" cx="930" cy="104" rx="26" ry="7"/>'
				. '<path class="nv-orbits__mark nv-orbits__mark--dotted" d="M220 515C380 550 560 548 720 535"/>' . $node( array( 220, 515 ), 4, 5 );
			break;
		default:
			$marks = '';
	}

	return '<span class="nv-orbits" aria-hidden="true"><svg viewBox="0 0 1000 560" preserveAspectRatio="none" focusable="false">'
		. '<defs><linearGradient id="nv-orbit-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f5c131" stop-opacity="0"/><stop offset="0.45" stop-color="#f5c131" stop-opacity="0.9"/><stop offset="1" stop-color="#f5c131" stop-opacity="0.1"/></linearGradient>'
		. '<radialGradient id="nv-orbit-glow"><stop offset="0" stop-color="#f5c131" stop-opacity="0.55"/><stop offset="1" stop-color="#f5c131" stop-opacity="0"/></radialGradient></defs>'
		. '<g transform="rotate(-14 500 304)"><ellipse class="nv-orbits__ring" cx="500" cy="304" rx="470" ry="120"/>'
		. $node( $on( 500, 304, 470, 120, 200 ), 5, 0 ) . $node( $on( 500, 304, 470, 120, 35 ), 4, 2 ) . '</g>'
		. '<g transform="rotate(-24 520 264)"><ellipse class="nv-orbits__ring nv-orbits__ring--b" cx="520" cy="264" rx="420" ry="184"/>'
		. $node( $on( 520, 264, 420, 184, 300 ), 4, 1 ) . '</g>'
		. $marks
		. $dot( 190, 110, 3, 3 ) . $dot( 870, 330, 2.5, 4 ) . $dot( 880, 512, 2, 7 ) . $dot( 300, 32, 2, 8 )
		. '</svg></span>';
}

/**
 * Wraps a picture's <img> in <picture> with an empty source below md (< 768 px), for pictures that are
 * hidden on phones (hero and page header): the phone then downloads nothing.
 */
function novidea_desktop_only_picture( string $img ): string {
	if ( '' === $img ) {
		return '';
	}
	return '<picture class="nv-desktop-picture"><source media="(max-width: 767.98px)" srcset="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" width="1" height="1">' . $img . '</picture>';
}

/** A safe HTML id from an editor-typed anchor ('' when empty). */
function novidea_anchor( $value ): string {
	return sanitize_html_class( (string) $value );
}

/** Non-empty trimmed strings from a list attribute. */
function novidea_strings( $list ): array {
	if ( ! is_array( $list ) ) {
		return array();
	}
	return array_values( array_filter( array_map( static fn ( $s ) => trim( (string) $s ), $list ), 'strlen' ) );
}

/** HTML attributes from an array; null/false values are left out, true prints the bare name. */
function novidea_attrs( array $attrs ): string {
	$html = '';
	foreach ( $attrs as $name => $value ) {
		if ( null === $value || false === $value ) {
			continue;
		}
		$html .= true === $value ? ' ' . $name : sprintf( ' %s="%s"', $name, esc_attr( (string) $value ) );
	}
	return $html;
}

// ---------- Brand icon library (assets/icons/, catalogue in assets/icons/icons.json) ----------

/** The icon catalogue: id => [he, en, category, directional, light, dark]. */
function novidea_icons(): array {
	static $icons = null;
	if ( null === $icons ) {
		$json  = file_get_contents( NOVIDEA_BLOCKS_DIR . '/assets/icons/icons.json' );
		$icons = $json ? (array) json_decode( $json, true ) : array();
	}
	return $icons;
}

/**
 * Brand illustration icon (design-system.md §7.4). Icons sit next to text that says the same thing,
 * so they're decorative (alt="").
 *   light: navy lines, for white, light grey, yellow, sky and red surfaces
 *   dark:  white lines, for navy surfaces
 */
function novidea_brand_icon( string $id, string $variant = 'light', string $class = '' ): string {
	$icon = novidea_icons()[ $id ] ?? null;
	if ( ! $icon ) {
		return '';
	}
	$dark = 'dark' === $variant && ! empty( $icon['dark'] );
	if ( ! $dark && empty( $icon['light'] ) ) {
		return '';
	}
	$file = $dark ? "{$id}.on-dark.png" : "{$id}.png";
	// The 128 px WebP copy when there is one (scripts/build-icon-webp.mjs); the PNG is the 350 px master.
	$webp = substr( $file, 0, -4 ) . '.webp';
	if ( file_exists( NOVIDEA_BLOCKS_DIR . '/assets/icons/' . $webp ) ) {
		$file = $webp;
	}
	$classes = trim( 'brand-icon ' . ( ! empty( $icon['directional'] ) ? 'icon-directional ' : '' ) . $class );
	return sprintf(
		'<img src="%s" alt="" width="64" height="64" loading="lazy" decoding="async" class="%s">',
		// ?ver= changes when the file does: the CDN caches images for a year.
		esc_url( add_query_arg( 'ver', novidea_blocks_version( 'assets/icons/' . $file ), NOVIDEA_BLOCKS_URL . 'assets/icons/' . rawurlencode( $file ) ) ),
		esc_attr( $classes )
	);
}

// ---------- UI icons: 24×24 line icons (currentColor), plus filled 16×16 Bootstrap Icons ----------

/**
 * UI icon. Directional icons (arrow, rocket) mirror in RTL (design-system.md §8.1); play is a media
 * control and never mirrors. rocket = Bootstrap Icons v1.13.2 "rocket-takeoff-fill" (MIT).
 */
function novidea_ui_icon( string $name, string $class = '' ): string {
	$line   = array(
		'arrow' => '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
		'check' => '<path d="M20 6 9 17l-5-5"/>',
		'play'  => '<path d="M6 3.5v17L20 12z"/>',
		'pause' => '<path d="M8 5v14"/><path d="M16 5v14"/>',
		'menu'  => '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
		'link'  => '<path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5"/><path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"/>',
		'file'  => '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
		'mail'  => '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
		'user'  => '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
		'pen'   => '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
		'calendar' => '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M3 10h18"/>',
		'filter'   => '<path d="M3 6h18"/><path d="M7 12h10"/><path d="M10 18h4"/>',
	);
	$filled = array(
		'rocket' => '<path d="M12.17 9.53c2.307-2.592 3.278-4.684 3.641-6.218.21-.887.214-1.58.16-2.065a3.6 3.6 0 0 0-.108-.563 2 2 0 0 0-.078-.23V.453c-.073-.164-.168-.234-.352-.295a2 2 0 0 0-.16-.045 4 4 0 0 0-.57-.093c-.49-.044-1.19-.03-2.08.188-1.536.374-3.618 1.343-6.161 3.604l-2.4.238h-.006a2.55 2.55 0 0 0-1.524.734L.15 7.17a.512.512 0 0 0 .433.868l1.896-.271c.28-.04.592.013.955.132.232.076.437.16.655.248l.203.083c.196.816.66 1.58 1.275 2.195.613.614 1.376 1.08 2.191 1.277l.082.202c.089.218.173.424.249.657.118.363.172.676.132.956l-.271 1.9a.512.512 0 0 0 .867.433l2.382-2.386c.41-.41.668-.949.732-1.526zm.11-3.699c-.797.8-1.93.961-2.528.362-.598-.6-.436-1.733.361-2.532.798-.799 1.93-.96 2.528-.361s.437 1.732-.36 2.531Z"/><path d="M5.205 10.787a7.6 7.6 0 0 0 1.804 1.352c-1.118 1.007-4.929 2.028-5.054 1.903-.126-.127.737-4.189 1.839-5.18.346.69.837 1.35 1.411 1.925"/>',
	);
	$directional = in_array( $name, array( 'arrow', 'rocket' ), true );
	$classes     = trim( 'icon ' . ( $directional ? 'icon-directional ' : '' ) . $class );

	if ( isset( $filled[ $name ] ) ) {
		return sprintf( '<svg class="%s" viewBox="0 0 16 16" fill="currentColor" focusable="false" aria-hidden="true">%s</svg>', esc_attr( $classes ), $filled[ $name ] );
	}
	if ( isset( $line[ $name ] ) ) {
		return sprintf( '<svg class="%s" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">%s</svg>', esc_attr( $classes ), $line[ $name ] );
	}
	return '';
}

/**
 * Decorative stripe motif (design-system.md §7.2): rounded diagonal bars in brand yellow. An abstract
 * stand-in, not a copy of the logo mark. The angle never mirrors in RTL.
 */
function novidea_stripe_motif( string $class = '' ): string {
	$bars  = array( array( 70, 20, 200, 115 ), array( 45, 55, 200, 168 ), array( 55, 105, 195, 207 ), array( 75, 152, 170, 222 ), array( 100, 197, 140, 226 ) );
	$lines = '';
	foreach ( $bars as list( $x1, $y1, $x2, $y2 ) ) {
		$lines .= sprintf( '<line x1="%d" y1="%d" x2="%d" y2="%d"/>', $x1, $y1, $x2, $y2 );
	}
	return sprintf( '<svg class="%s" viewBox="0 0 240 240" aria-hidden="true" focusable="false">%s</svg>', esc_attr( trim( 'stripe-motif ' . $class ) ), $lines );
}

// ---------- Pictures from the media library ----------

/**
 * <img> for a picture attribute ({id, url, alt}) with srcset from the media library.
 * The alt text is the block's own (it describes the picture in this context); "" = decorative.
 *
 * @param array $args class, sizes, eager (bool: the likely LCP image).
 */
function novidea_picture( $picture, array $args = array() ): string {
	if ( ! is_array( $picture ) ) {
		return '';
	}
	$id    = (int) ( $picture['id'] ?? 0 );
	$alt   = (string) ( $picture['alt'] ?? '' );
	$eager = ! empty( $args['eager'] );
	$attr  = array(
		'alt'      => $alt,
		'class'    => $args['class'] ?? '',
		'loading'  => $eager ? 'eager' : 'lazy',
		'decoding' => 'async',
	);
	if ( $eager ) {
		$attr['fetchpriority'] = 'high';
	}
	if ( ! empty( $args['sizes'] ) ) {
		$attr['sizes'] = $args['sizes'];
	}

	if ( $id && wp_attachment_is_image( $id ) ) {
		return wp_get_attachment_image( $id, $args['size'] ?? 'full', false, $attr );
	}
	if ( ! empty( $picture['url'] ) ) {
		$attr['src'] = $picture['url'];
		unset( $attr['sizes'] );
		return '<img' . novidea_attrs( $attr ) . '>';
	}
	return '';
}

/** True when a picture attribute points at something. */
function novidea_has_picture( $picture ): bool {
	return is_array( $picture ) && ( ! empty( $picture['id'] ) || ! empty( $picture['url'] ) );
}

// ---------- Video (design-system.md §10.25) ----------

/**
 * Video from the media library with native controls. Without a file it shows a "coming soon"
 * placeholder of the same size, so the layout doesn't change when the video arrives. Media controls
 * are never mirrored in RTL. Nothing loads before the visitor plays it: preload="none", and loading="lazy"
 * also defers the poster where supported (Chrome/Edge 150; others ignore it). Poster: the 1024 px size,
 * the player is at most about 680 px wide (28/12/2026, Lighthouse).
 *
 * @param array $video {id, url, title, posterId, posterUrl, captionsId, captionsUrl}.
 */
function novidea_video( array $video ): string {
	$title    = (string) ( $video['title'] ?? '' );
	$src      = ! empty( $video['id'] ) ? wp_get_attachment_url( (int) $video['id'] ) : ( $video['url'] ?? '' );
	$poster   = ! empty( $video['posterId'] ) ? wp_get_attachment_image_url( (int) $video['posterId'], 'large' ) : ( $video['posterUrl'] ?? '' );
	$captions = ! empty( $video['captionsId'] ) ? wp_get_attachment_url( (int) $video['captionsId'] ) : ( $video['captionsUrl'] ?? '' );

	if ( ! $src ) {
		return sprintf(
			'<div class="video video--placeholder surface-navy">%s<div class="video__content"><span class="video__play">%s</span><p class="video__soon mb-0"><span class="visually-hidden">%s: </span>%s</p></div></div>',
			novidea_stripe_motif(),
			novidea_ui_icon( 'play' ),
			esc_html( $title ),
			esc_html__( 'Video coming soon', 'novidea-blocks' )
		);
	}

	$type  = str_ends_with( strtolower( (string) wp_parse_url( $src, PHP_URL_PATH ) ), '.webm' ) ? 'video/webm' : 'video/mp4';
	$track = $captions ? sprintf(
		'<track kind="captions" src="%s" srclang="%s" label="%s" default>',
		esc_url( $captions ),
		esc_attr( substr( get_locale(), 0, 2 ) ),
		esc_attr__( 'Hebrew captions', 'novidea-blocks' )
	) : '';

	return sprintf(
		'<video class="video" controls preload="none" loading="lazy" width="1280" height="720" playsinline%s aria-label="%s"><source src="%s" type="%s">%s<p>%s <a href="%s">%s</a></p></video>',
		$poster ? ' poster="' . esc_url( $poster ) . '"' : '',
		esc_attr( $title ),
		esc_url( $src ),
		esc_attr( $type ),
		$track,
		esc_html__( "Your browser can't play this video.", 'novidea-blocks' ),
		esc_url( $src ),
		esc_html__( 'Download the video', 'novidea-blocks' )
	);
}

// ---------- Inline formatting for long-form text (legal pages) ----------

/**
 * Escapes the text, then turns [label](href) into links. Only http(s), mailto:, tel:, site-relative
 * and #anchor hrefs are allowed. [label](#cookie-settings) becomes a button that opens the cookie
 * settings. Placeholders still to fill in, e.g. "[לעדכון: שם הרכז]", are highlighted with <mark>.
 */
function novidea_inline( string $text ): string {
	$html = htmlspecialchars( $text, ENT_QUOTES | ENT_HTML5, 'UTF-8' );

	$html = preg_replace_callback(
		'/\[([^\]]+)\]\(([^)\s]+)\)/u',
		static function ( array $m ): string {
			list( $match, $label, $href ) = $m;
			if ( '#cookie-settings' === $href ) {
				return '<button type="button" class="prose-link-button" data-consent-open>' . $label . '</button>';
			}
			if ( ! preg_match( '~^(https?://|mailto:|tel:|/|#)~', $href ) ) {
				return $match;
			}
			$external = (bool) preg_match( '~^https?://~', $href );
			$ltr      = (bool) preg_match( '~^(mailto:|tel:|https?:)~', $href );
			return '<a href="' . $href . '"' . ( $external ? ' rel="noopener"' : '' ) . ( $ltr ? ' dir="ltr"' : '' ) . '>' . $label . '</a>';
		},
		$html
	);

	return preg_replace( '/\[(לעדכון|TODO):([^\]]*)\](?!\()/u', '<mark>[$1:$2]</mark>', $html );
}
