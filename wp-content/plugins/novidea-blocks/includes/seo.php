<?php
/**
 * Technical SEO (docs/seo.md §5), as on the Astro site:
 *   - <title> and meta description per page (Novidea panel in the editor)
 *   - noindex per page; the whole site stays noindex while Settings → Reading → "Discourage search
 *     engines" is on (the temporary address). Turn it off at launch on the final domain (docs/seo.md §6).
 *   - link previews (Open Graph, X card) and structured data (one linked @graph: Organization, WebSite, WebPage, BreadcrumbList)
 *   - sitemap.xml lists pages, blog posts and blog categories, never noindex ones
 *   - robots.txt always allows crawling (crawlers must fetch a page to see its noindex) and names the AI
 *     search bots (docs/seo.md §10)
 * Blog posts use the same SEO fields as pages; the blog's own data and schema are in includes/aeo.php.
 * Absolute URLs come from the site address (Settings → General), never a hard-coded domain.
 *
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

/** ID of the page or blog post being viewed, else 0. */
function novidea_seo_page_id(): int {
	return is_singular( array( 'page', NOVIDEA_BLOG_POST_TYPE ) ) ? (int) get_queried_object_id() : 0;
}

function novidea_seo_noindex( int $page_id ): bool {
	return $page_id && (bool) get_post_meta( $page_id, '_novidea_noindex', true );
}

/** Site name (Settings → General → Site Title), used in titles and link previews. */
function novidea_seo_site_name(): string {
	return get_bloginfo( 'name' );
}

// "Title | נובידאה", not "Title – נובידאה".
add_filter( 'document_title_separator', static fn () => '|' );

add_filter(
	'pre_get_document_title',
	static function ( string $title ): string {
		$page_id = novidea_seo_page_id();
		$custom  = $page_id ? trim( (string) get_post_meta( $page_id, '_novidea_seo_title', true ) ) : '';
		if ( '' !== $custom ) {
			return $custom;
		}
		if ( is_404() ) {
			return __( 'Page not found', 'novidea-blocks' ) . ' | ' . novidea_seo_site_name();
		}
		if ( is_post_type_archive( NOVIDEA_BLOG_POST_TYPE ) && ! is_paged() ) {
			return novidea_blog_title() . ' | ' . novidea_seo_site_name();
		}
		return $title;
	}
);

add_filter(
	'wp_robots',
	static function ( array $robots ): array {
		if ( novidea_seo_noindex( novidea_seo_page_id() ) || novidea_blog_archive_is_empty() ) {
			$robots['noindex'] = true;
		}
		return $robots;
	}
);

// No canonical on pages kept out of search; a republished blog post points to its original publication.
add_filter(
	'get_canonical_url',
	static function ( $url, $post ) {
		if ( $post instanceof WP_Post && NOVIDEA_BLOG_POST_TYPE === $post->post_type ) {
			$original = novidea_aeo_canonical( $post->ID );
			if ( '' !== $original && ! get_post_meta( $post->ID, '_novidea_noindex', true ) ) {
				return $original;
			}
		}
		return ( $post instanceof WP_Post && in_array( $post->post_type, array( 'page', NOVIDEA_BLOG_POST_TYPE ), true ) && get_post_meta( $post->ID, '_novidea_noindex', true ) ) ? false : $url;
	},
	10,
	2
);

/** Description for the current view. */
function novidea_seo_description(): string {
	$page_id = novidea_seo_page_id();
	if ( $page_id && is_singular( NOVIDEA_BLOG_POST_TYPE ) ) {
		$description = novidea_aeo_description( $page_id );
		if ( '' !== $description ) {
			return $description;
		}
	} elseif ( $page_id ) {
		$description = trim( (string) get_post_meta( $page_id, '_novidea_seo_description', true ) );
		if ( '' !== $description ) {
			return $description;
		}
	}
	if ( is_404() ) {
		return __( "The page you're looking for isn't on the Novidea site.", 'novidea-blocks' );
	}
	$archive = novidea_blog_archive_description();
	if ( '' !== $archive ) {
		return $archive;
	}
	return (string) get_bloginfo( 'description' );
}

/** Image for link previews: a blog post's picture, else the theme's share image (1200×630), else the site icon. */
function novidea_seo_share_image(): ?array {
	if ( is_singular( NOVIDEA_BLOG_POST_TYPE ) && has_post_thumbnail() ) {
		$id    = (int) get_post_thumbnail_id();
		$image = wp_get_attachment_image_src( $id, 'large' );
		if ( $image ) {
			$alt = trim( (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) );
			return array(
				'url'    => $image[0],
				'width'  => (int) $image[1],
				'height' => (int) $image[2],
				'alt'    => '' !== $alt ? $alt : get_the_title(),
			);
		}
	}
	$path = get_theme_file_path( 'assets/images/og/novidea-share.jpg' );
	if ( file_exists( $path ) ) {
		return array(
			'url'    => add_query_arg( 'ver', (string) filemtime( $path ), get_theme_file_uri( 'assets/images/og/novidea-share.jpg' ) ),
			'width'  => 1200,
			'height' => 630,
		);
	}
	$icon = get_site_icon_url( 512 );
	return $icon ? array( 'url' => $icon, 'width' => 512, 'height' => 512 ) : null;
}

/**
 * schema.org JSON-LD for the current view, as one linked @graph (docs/seo.md §1b, W2): Organization (the
 * publisher, on every page), WebSite, the WebPage itself and, on internal pages, its BreadcrumbList.
 * Only facts already on the site (docs/seo.md §9). Empty on noindex pages and the 404.
 */
function novidea_seo_json_ld(): array {
	$root    = home_url( '/' );
	$page_id = novidea_seo_page_id();
	$is_home = is_front_page();
	$is_blog = novidea_is_blog();
	if ( ( ! $page_id && ! $is_home && ! $is_blog ) || novidea_seo_noindex( $page_id ) || novidea_blog_archive_is_empty() ) {
		return array();
	}

	$org_id   = home_url( '/#organization' );
	$site_id  = home_url( '/#website' );
	$language = str_replace( '_', '-', get_locale() );
	$url      = $page_id ? (string) wp_get_canonical_url( $page_id ) : novidea_blog_archive_url();
	if ( '' === $url ) {
		$url = $is_home ? $root : (string) get_permalink( $page_id );
	}
	$logo = file_exists( get_theme_file_path( 'assets/images/logo-novidea.png' ) ) ? get_theme_file_uri( 'assets/images/logo-novidea.png' ) : get_site_icon_url( 512 );

	$graph = array(
		array_filter(
			array(
				'@type'         => 'Organization',
				'@id'           => $org_id,
				'name'          => 'Novidea',
				'alternateName' => 'נובידאה',
				'url'           => $root,
				'logo'          => $logo ? $logo : null,
				'sameAs'        => array( 'https://novidea.com', 'https://www.facebook.com/novideasoftware', 'https://www.linkedin.com/company/novidea-software/' ),
				// The Israeli office (docs/sources/office-location.he.md; owner approved it for search data, 23/12/2026).
				'address'       => array(
					'@type'           => 'PostalAddress',
					'streetAddress'   => 'הפנינה 8, קומה 23 (מגדל אינפיניטי פארק)',
					'addressLocality' => 'רעננה',
					'addressCountry'  => 'IL',
				),
			)
		),
		array(
			'@type'      => 'WebSite',
			'@id'        => $site_id,
			'name'       => novidea_seo_site_name(),
			'url'        => $root,
			'inLanguage' => $language,
			'publisher'  => array( '@id' => $org_id ),
		),
	);

	$webpage = array_filter(
		array(
			'@type'       => 'WebPage',
			'@id'         => $url . '#webpage',
			'url'         => $url,
			'name'        => wp_get_document_title(),
			'description' => novidea_seo_description(),
			'inLanguage'  => $language,
			'isPartOf'    => array( '@id' => $site_id ),
		)
	);
	if ( $is_blog ) {
		$graph = array_merge( $graph, novidea_blog_json_ld_nodes( $url, $org_id, $site_id, $language ) );
	} elseif ( $is_home ) {
		$webpage['about'] = array( '@id' => $org_id );
		$graph[]          = $webpage;
	} else {
		$front_id              = (int) get_option( 'page_on_front' );
		$webpage['breadcrumb'] = array( '@id' => $url . '#breadcrumb' );
		$graph[]               = $webpage;
		$graph[]               = array(
			'@type'           => 'BreadcrumbList',
			'@id'             => $url . '#breadcrumb',
			'itemListElement' => array(
				array(
					'@type'    => 'ListItem',
					'position' => 1,
					'name'     => $front_id ? get_the_title( $front_id ) : novidea_seo_site_name(),
					'item'     => $root,
				),
				array(
					'@type'    => 'ListItem',
					'position' => 2,
					'name'     => get_the_title( $page_id ),
					'item'     => $url,
				),
			),
		);
	}

	return array(
		array(
			'@context' => 'https://schema.org',
			'@graph'   => $graph,
		),
	);
}

add_action(
	'wp_head',
	static function (): void {
		$description = novidea_seo_description();
		$title       = wp_get_document_title();
		$page_id     = novidea_seo_page_id();
		$url         = $page_id && ! novidea_seo_noindex( $page_id ) ? wp_get_canonical_url( $page_id ) : ( is_front_page() ? home_url( '/' ) : '' );
		$image       = novidea_seo_share_image();
		$is_post     = is_singular( NOVIDEA_BLOG_POST_TYPE );
		// A republished post's canonical is elsewhere, but link previews stay on our own address.
		if ( $is_post && $page_id && '' !== $url && '' !== novidea_aeo_canonical( $page_id ) ) {
			$url = (string) get_permalink( $page_id );
		}

		// Core prints rel=canonical on single posts and pages only: the blog list and categories get theirs here.
		$archive_url = novidea_blog_archive_is_empty() ? '' : novidea_blog_archive_url();
		if ( '' !== $archive_url ) {
			$url = $archive_url;
			printf( '<link rel="canonical" href="%s">' . "\n", esc_url( $archive_url ) );
		}

		$tags = array(
			'<meta name="description" content="%s">'         => $description,
			'<meta property="og:type" content="%s">'         => $is_post ? 'article' : 'website',
			'<meta property="og:site_name" content="%s">'    => novidea_seo_site_name(),
			'<meta property="og:locale" content="%s">'       => get_locale(),
			'<meta property="og:title" content="%s">'        => $title,
			'<meta property="og:description" content="%s">'  => $description,
			'<meta property="og:url" content="%s">'          => $url,
			'<meta property="og:image" content="%s">'        => $image['url'] ?? '',
			'<meta property="og:image:width" content="%s">'  => $image ? (string) $image['width'] : '',
			'<meta property="og:image:height" content="%s">' => $image ? (string) $image['height'] : '',
			'<meta property="og:image:alt" content="%s">'    => $image ? ( $image['alt'] ?? __( 'The Novidea policy management dashboard beside the Novidea logo', 'novidea-blocks' ) ) : '',
			'<meta name="twitter:card" content="%s">'        => 'summary_large_image',
		);
		if ( $is_post && $page_id ) {
			$category = novidea_blog_primary_category( $page_id );
			$reviewed = novidea_aeo_reviewed_time( $page_id );
			$tags    += array(
				'<meta property="article:published_time" content="%s">' => get_post_time( DATE_W3C, false, $page_id ),
				'<meta property="article:modified_time" content="%s">'  => $reviewed ? wp_date( DATE_W3C, $reviewed ) : get_post_modified_time( DATE_W3C, false, $page_id ),
				'<meta property="article:section" content="%s">'        => $category ? $category->name : '',
			);
		}
		foreach ( $tags as $format => $value ) {
			if ( '' !== $value && false !== $value ) {
				printf( $format . "\n", esc_attr( $value ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- formats are fixed above.
			}
		}

		foreach ( novidea_seo_json_ld() as $data ) {
			// wp_json_encode escapes "/" and, with JSON_HEX_TAG, "<" and ">", so the text can never close the script element.
			printf( '<script type="application/ld+json">%s</script>' . "\n", wp_json_encode( $data, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG ) ); // phpcs:ignore WordPress.Security.EscapeOutput
		}
	},
	3
);

// ---------- sitemap.xml (/wp-sitemap.xml): pages, blog posts and blog categories, never noindex ones ----------
// Core lists a category only once it has a published post, so empty ones stay out.
add_filter(
	'wp_sitemaps_add_provider',
	static fn ( $provider, string $name ) => in_array( $name, array( 'posts', 'taxonomies' ), true ) ? $provider : false,
	10,
	2
);
add_filter(
	'wp_sitemaps_post_types',
	static fn ( array $types ) => array_intersect_key(
		$types,
		array(
			'page'                 => true,
			NOVIDEA_BLOG_POST_TYPE => true,
		)
	)
);
add_filter( 'wp_sitemaps_taxonomies', static fn ( array $taxonomies ) => array_intersect_key( $taxonomies, array( NOVIDEA_BLOG_TAXONOMY => true ) ) );
add_filter(
	'wp_sitemaps_posts_query_args',
	static function ( array $args ): array {
		// Not noindex, and not a republished post whose canonical is elsewhere.
		$args['meta_query'] = array( // phpcs:ignore WordPress.DB.SlowDBQuery -- small site, cached by core.
			'relation' => 'AND',
			array(
				'relation' => 'OR',
				array(
					'key'     => '_novidea_noindex',
					'compare' => 'NOT EXISTS',
				),
				array(
					'key'     => '_novidea_noindex',
					'value'   => '1',
					'compare' => '!=',
				),
			),
			array(
				'relation' => 'OR',
				array(
					'key'     => '_novidea_aeo_canonical',
					'compare' => 'NOT EXISTS',
				),
				array(
					'key'     => '_novidea_aeo_canonical',
					'value'   => '',
				),
			),
		);
		return $args;
	}
);

// ---------- robots.txt: crawling always allowed; AI search bots named and the Sitemap line only when the site may be indexed ----------
/**
 * AI search bots, allowed by name (owner, 24/12/2026; docs/seo.md §10): they fetch pages to answer and
 * cite in ChatGPT, Perplexity and Claude. AI training bots (GPTBot, ClaudeBot, CCBot, Google-Extended)
 * get no rule of their own, so they follow "User-agent: *".
 */
function novidea_ai_search_bots(): array {
	return array( 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Claude-SearchBot', 'Claude-User' );
}

add_filter(
	'robots_txt',
	static function ( string $output, $is_public ): string {
		$lines = array( 'User-agent: *', 'Allow: /' );
		if ( $is_public ) {
			$lines[] = '';
			foreach ( novidea_ai_search_bots() as $bot ) {
				$lines[] = 'User-agent: ' . $bot;
			}
			$lines[] = 'Allow: /';
			$lines[] = '';
			$lines[] = 'Sitemap: ' . home_url( '/wp-sitemap.xml' );
		}
		return implode( "\n", $lines ) . "\n";
	},
	10,
	2
);

/**
 * Google Search Console ownership (owner, 23/12/2026): the verification meta tag. A public token, not a
 * secret; it costs nothing to load. Leave it in place after verification, or Search Console drops it.
 */
const NOVIDEA_GSC_VERIFICATION = 'Je1iqmIb9HtkvXfVhrHgKcdUuPs6YDTT7hqftdDRWw0';

add_action(
	'wp_head',
	static function (): void {
		echo '<meta name="google-site-verification" content="' . esc_attr( NOVIDEA_GSC_VERIFICATION ) . '">' . "\n";
	},
	1
);
