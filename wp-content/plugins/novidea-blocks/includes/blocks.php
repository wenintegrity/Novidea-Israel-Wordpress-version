<?php
/**
 * Block registration. Every block is dynamic: block.json + render.php in blocks/<name>/, rendered by
 * PHP with the same markup as the Astro components. The editor (src/ → build/) shows a live server
 * preview and a form for the block's fields.
 *
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

/** Names of the blocks in blocks/, in inserter order. */
function novidea_block_names(): array {
	return array( 'hero', 'page-header', 'text', 'journey', 'interactive', 'features', 'names', 'links', 'quotes', 'location', 'prose', 'lead-form' );
}

/**
 * Interactive demos (novidea/interactive, docs/interactive-embeds.md): id => frame shape and default
 * accessible name. Each id has a sketch in assets/interactive/sketches/<id>.js and is listed in
 * assets/interactive/frame.js too; its frame shape (aspect-ratio) is in blocks/interactive/style.css.
 */
function novidea_interactive_assets(): array {
	return array(
		'pension-portfolio' => array(
			'title' => __( 'Interactive demo: a client\'s pension portfolio in real time', 'novidea-blocks' ),
		),
		'novi-assistant'    => array(
			'title' => __( 'Interactive demo: a conversation with Novi', 'novidea-blocks' ),
		),
		'product-flow'      => array(
			'title' => __( 'Interactive demo: from the client record to an email written with AI', 'novidea-blocks' ),
		),
		'quote-flow'        => array(
			'title' => __( 'Interactive demo: from a lead to a price quote from every insurer', 'novidea-blocks' ),
		),
	);
}

function novidea_blocks_version( string $relative_path ): string {
	$file = NOVIDEA_BLOCKS_DIR . '/' . $relative_path;
	return file_exists( $file ) ? (string) filemtime( $file ) : '0.1.0';
}

add_action(
	'init',
	static function (): void {
		// Styles shared by several blocks (stripe motif, "coming soon" badge, video). Blocks list it in block.json.
		wp_register_style( 'novidea-blocks-common', NOVIDEA_BLOCKS_URL . 'assets/css/common.css', array(), novidea_blocks_version( 'assets/css/common.css' ) );

		// The editing form inside the editor canvas (an iframe): listed as each block's editorStyle.
		wp_register_style( 'novidea-blocks-editor-ui', NOVIDEA_BLOCKS_URL . 'build/index.css', array(), novidea_blocks_version( 'build/index.css' ) );

		// Cookie consent API (window.nvConsent), needed by the HubSpot form.
		wp_register_script(
			'novidea-consent',
			NOVIDEA_BLOCKS_URL . 'assets/js/consent.js',
			array(),
			novidea_blocks_version( 'assets/js/consent.js' ),
			array( 'strategy' => 'defer', 'in_footer' => false )
		);

		// HubSpot form loader: the lead-form block's view script.
		wp_register_script(
			'novidea-hubspot-form',
			NOVIDEA_BLOCKS_URL . 'assets/js/hubspot-form.js',
			array( 'novidea-consent' ),
			novidea_blocks_version( 'assets/js/hubspot-form.js' ),
			array( 'strategy' => 'defer', 'in_footer' => true )
		);

		// Category filter of the feature cards: enqueued by the block's render.php only when it shows a filter.
		wp_register_script(
			'novidea-features-filter',
			NOVIDEA_BLOCKS_URL . 'assets/js/features-filter.js',
			array(),
			novidea_blocks_version( 'assets/js/features-filter.js' ),
			array( 'strategy' => 'defer', 'in_footer' => true )
		);

		// 3D tilt of the hero and page-header pictures on hover. Enqueued by those blocks' render.php.
		wp_register_script(
			'novidea-tilt',
			NOVIDEA_BLOCKS_URL . 'assets/js/tilt.js',
			array(),
			novidea_blocks_version( 'assets/js/tilt.js' ),
			array( 'strategy' => 'defer', 'in_footer' => true )
		);

		// Customer logos as a scrolling row (names block, "slider" on). Enqueued by the block's render.php.
		wp_register_script(
			'novidea-names-slider',
			NOVIDEA_BLOCKS_URL . 'assets/js/names-slider.js',
			array(),
			novidea_blocks_version( 'assets/js/names-slider.js' ),
			array( 'strategy' => 'defer', 'in_footer' => true )
		);

		// Interactive demos: lazy mount, off-screen pause and the pause button. Enqueued by the block's render.php.
		wp_register_script(
			'novidea-interactive',
			NOVIDEA_BLOCKS_URL . 'assets/js/interactive.js',
			array(),
			novidea_blocks_version( 'assets/js/interactive.js' ),
			array( 'strategy' => 'defer', 'in_footer' => true )
		);

		// Process steps on scroll: one window per step, pinned on desktop. Enqueued by the journey block's render.php.
		wp_register_script(
			'novidea-journey',
			NOVIDEA_BLOCKS_URL . 'assets/js/journey.js',
			array(),
			novidea_blocks_version( 'assets/js/journey.js' ),
			array( 'strategy' => 'defer', 'in_footer' => true )
		);

		// Starts a small CSS animation when it scrolls into view (bento ring chart). Enqueued by the features block.
		wp_register_script(
			'novidea-inview',
			NOVIDEA_BLOCKS_URL . 'assets/js/inview.js',
			array(),
			novidea_blocks_version( 'assets/js/inview.js' ),
			array( 'strategy' => 'defer', 'in_footer' => true )
		);

		foreach ( novidea_block_names() as $name ) {
			register_block_type( NOVIDEA_BLOCKS_DIR . '/blocks/' . $name );
		}
	}
);

// block.json has no version, so WordPress adds ?ver=<WordPress version> to each block's style.css, which
// never changes: browsers keep the old file for a year (the host caches static files that long). Set the
// file's change time as the version when the link is printed, whenever the style was registered (30/12/2026).
add_filter(
	'style_loader_src',
	static function ( $src, $handle ) {
		if ( is_string( $src ) && preg_match( '/^novidea-([a-z0-9-]+?)-style(?:-[0-9]+)?$/', (string) $handle, $match ) && false !== strpos( $src, '/novidea-blocks/blocks/' . $match[1] . '/' ) ) {
			$src = add_query_arg( 'ver', novidea_blocks_version( 'blocks/' . $match[1] . '/style.css' ), $src );
		}
		return $src;
	},
	10,
	2
);

// Inserter category.
add_filter(
	'block_categories_all',
	static function ( array $categories ): array {
		array_unshift(
			$categories,
			array(
				'slug'  => 'novidea',
				'title' => __( 'Novidea sections', 'novidea-blocks' ),
				'icon'  => null,
			)
		);
		return $categories;
	}
);

// Editor: block forms, previews and the page's SEO panel (one bundle, built from src/).
add_action(
	'enqueue_block_editor_assets',
	static function (): void {
		$asset_file = NOVIDEA_BLOCKS_DIR . '/build/index.asset.php';
		if ( ! file_exists( $asset_file ) ) {
			return; // Not built yet: run `npm run build`.
		}
		$asset = require $asset_file;
		wp_enqueue_script( 'novidea-blocks-editor', NOVIDEA_BLOCKS_URL . 'build/index.js', $asset['dependencies'], $asset['version'], true );
		wp_set_script_translations( 'novidea-blocks-editor', 'novidea-blocks', NOVIDEA_BLOCKS_DIR . '/languages' );

		// The icon picker needs the catalogue and where the files are.
		$icons = array();
		foreach ( novidea_icons() as $id => $icon ) {
			$icons[] = array(
				'id'    => $id,
				'label' => $icon['he'] ?? ( $icon['en'] ?? $id ),
				'en'    => $icon['en'] ?? '',
			);
		}
		wp_add_inline_script(
			'novidea-blocks-editor',
			'window.novideaBlocks = ' . wp_json_encode(
				array(
					'iconBase' => NOVIDEA_BLOCKS_URL . 'assets/icons/',
					'icons'    => $icons,
				)
			) . ';',
			'before'
		);
	}
);

// Video captions (WebVTT) can be uploaded to the media library.
add_filter(
	'upload_mimes',
	static function ( array $mimes ): array {
		$mimes['vtt'] = 'text/vtt';
		return $mimes;
	}
);
