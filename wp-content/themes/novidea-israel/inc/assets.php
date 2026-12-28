<?php
/**
 * Styles and scripts. Bootstrap 5.3.9 CSS is a trimmed copy served from the theme
 * (docs/decisions/0004-trimmed-bootstrap-css.md, built by npm run build:bootstrap): the RTL build on
 * Hebrew pages, the LTR build otherwise. Bootstrap's JavaScript and the block editor's full stylesheet
 * still come from jsDelivr with Subresource Integrity (ADR 0001). The brand layer loads after Bootstrap.
 *
 * @package novidea-israel
 */

defined( 'ABSPATH' ) || exit;

/**
 * Bootstrap CDN files. Integrity hashes were computed from the CDN files and checked byte-for-byte
 * against the npm package bootstrap@5.3.9 on 19/11/2026. Update version and hashes together.
 */
function novidea_bootstrap(): array {
	$base = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist';
	return array(
		'version' => '5.3.9',
		'origin'  => 'https://cdn.jsdelivr.net',
		'css'     => array(
			'ltr' => array(
				'href'      => $base . '/css/bootstrap.min.css',
				'integrity' => 'sha384-yEPZ7jP9S0QKiUQ0m3jjsO4ProIW7wvR9gXkI7JOGa2XVsw53Yke2bsdkBbjmmiX',
			),
			'rtl' => array(
				'href'      => $base . '/css/bootstrap.rtl.min.css',
				'integrity' => 'sha384-fFMX5LqaHoT6olm8r/JTe3Dg4+vFEFXrVlhIo8IGs96iA+JhgKLLYwY4y2fHeyMY',
			),
		),
		'js'      => array(
			'src'       => $base . '/js/bootstrap.bundle.min.js',
			'integrity' => 'sha384-WyOxWvTyr1QaMPfiPJSv76iReVthorl5uWlFtZPyK0IEB0hGzo9y5Bp9mYanr8Bu',
		),
	);
}

/** Version string for a theme file: its modification time, so browsers never keep a stale copy. */
function novidea_asset_version( string $relative_path ): string {
	$file = get_template_directory() . '/' . $relative_path;
	return file_exists( $file ) ? (string) filemtime( $file ) : wp_get_theme()->get( 'Version' );
}

add_action(
	'wp_enqueue_scripts',
	static function (): void {
		$bs  = novidea_bootstrap();
		$uri = get_template_directory_uri();

		// Bootstrap first (trimmed, same origin: no render-blocking request to another host), then the
		// brand layer (handles depend on each other in this order).
		$bs_css = 'assets/css/vendor/' . ( is_rtl() ? 'bootstrap.rtl.trim.css' : 'bootstrap.trim.css' );
		wp_enqueue_style( 'bootstrap', "{$uri}/{$bs_css}", array(), novidea_asset_version( $bs_css ) );

		foreach ( array( 'fonts', 'tokens', 'brand', 'layout' ) as $i => $name ) {
			$path = "assets/css/{$name}.css";
			$deps = 0 === $i ? array( 'bootstrap' ) : array( 'novidea-' . array( 'fonts', 'tokens', 'brand', 'layout' )[ $i - 1 ] );
			wp_enqueue_style( "novidea-{$name}", "{$uri}/{$path}", $deps, novidea_asset_version( $path ) );
		}

		// Blog pages only (the blog post type comes from the Novidea Blocks plugin).
		if ( function_exists( 'novidea_is_blog' ) && novidea_is_blog() ) {
			wp_enqueue_style( 'novidea-blog', "{$uri}/assets/css/blog.css", array( 'novidea-layout' ), novidea_asset_version( 'assets/css/blog.css' ) );
			if ( ! is_singular() ) {
				// The blog list and its categories: animated category filter.
				wp_enqueue_script( 'novidea-blog-filter', "{$uri}/assets/js/blog-filter.js", array(), novidea_asset_version( 'assets/js/blog-filter.js' ), array( 'strategy' => 'defer', 'in_footer' => true ) );
			}
		}

		wp_enqueue_script( 'bootstrap', $bs['js']['src'], array(), null, array( 'strategy' => 'defer', 'in_footer' => false ) ); // phpcs:ignore WordPress.WP.EnqueuedResourceParameters.MissingVersion
		wp_script_add_data( 'bootstrap', 'integrity', $bs['js']['integrity'] );

		wp_enqueue_script(
			'novidea-animate',
			"{$uri}/assets/js/animate-on-scroll.js",
			array(),
			novidea_asset_version( 'assets/js/animate-on-scroll.js' ),
			array( 'strategy' => 'defer', 'in_footer' => true )
		);
	}
);

/** Adds integrity + crossorigin to a CDN <link> or <script> tag that was given an 'integrity' value. */
function novidea_add_sri( string $tag, string $handle, string $type ): string {
	$registry  = 'script' === $type ? wp_scripts() : wp_styles();
	$integrity = $registry->get_data( $handle, 'integrity' );
	if ( ! $integrity ) {
		return $tag;
	}
	$attr = sprintf( ' integrity="%s" crossorigin="anonymous"', esc_attr( $integrity ) );
	return preg_replace( '/<(script|link)\b/', '<$1' . $attr, $tag, 1 );
}

add_filter( 'style_loader_tag', static fn ( string $tag, string $handle ) => novidea_add_sri( $tag, $handle, 'style' ), 10, 2 );
add_filter( 'script_loader_tag', static fn ( string $tag, string $handle ) => novidea_add_sri( $tag, $handle, 'script' ), 10, 2 );

// Connect to the CDN early.
add_filter(
	'wp_resource_hints',
	static function ( array $urls, string $relation ): array {
		if ( 'preconnect' === $relation ) {
			$urls[] = array(
				'href'        => novidea_bootstrap()['origin'],
				'crossorigin' => 'anonymous',
			);
		}
		return $urls;
	},
	10,
	2
);

// Preload the Rubik files every page uses, so text is drawn in its final font at once. Without this
// the browser only finds them after fonts.css arrives, swaps the font late and the text re-wraps, which
// moved the next section down (layout shift on /solution and /capabilities, 22/12/2026).
add_action(
	'wp_head',
	static function (): void {
		$fonts = array( 'rubik-hebrew-wght-normal.woff2', 'rubik-latin-wght-normal.woff2' );
		foreach ( $fonts as $font ) {
			printf(
				'<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n",
				esc_url( get_template_directory_uri() . '/assets/fonts/' . $font )
			);
		}
	},
	1
);

// Brand color for the browser UI, and the favicons (unless a Site Icon is set in the Customizer).
add_action(
	'wp_head',
	static function (): void {
		echo '<meta name="theme-color" content="#1a1440">' . "\n";
		if ( has_site_icon() ) {
			return;
		}
		// ?ver= changes when the file does: the CDN caches images for a year.
		$img = static function ( string $name ): string {
			$path = get_template_directory() . '/assets/images/' . $name;
			return add_query_arg( 'ver', file_exists( $path ) ? (string) filemtime( $path ) : '1', get_template_directory_uri() . '/assets/images/' . $name );
		};
		printf( '<link rel="icon" href="%s" sizes="16x16 32x32 48x48">' . "\n", esc_url( $img( 'favicon.ico' ) ) );
		printf( '<link rel="icon" href="%s" type="image/png" sizes="192x192">' . "\n", esc_url( $img( 'icon-192.png' ) ) );
		printf( '<link rel="apple-touch-icon" href="%s">' . "\n", esc_url( $img( 'apple-touch-icon.png' ) ) );
	},
	5
);
