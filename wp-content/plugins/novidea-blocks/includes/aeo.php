<?php
/**
 * Blog post fields (author, sources, original publication). The blog follows classic SEO (owner,
 * 24/12/2026): title, meta description, links. The AI-answer blocks (question, direct answer, key facts,
 * FAQ, contents list) were removed from the posts the same day; their meta stays registered so saved
 * values aren't lost, but nothing shows or edits them.
 *
 * Post meta of a blog post, edited in the "Novidea: answers and author (AEO)" panel (src/aeo-panel.js):
 *   _novidea_aeo_question     the reader's question, the heading of the "In short" box
 *   _novidea_aeo_answer       direct answer, 40–80 words, makes sense on its own
 *   _novidea_aeo_facts        key facts, one "Label: value" per line
 *   _novidea_aeo_faq          FAQ: "Q: …" then "A: …" lines ("ש:" / "ת:" also work)
 *   _novidea_aeo_author_name  named author (a real person) …
 *   _novidea_aeo_author_role  … role,
 *   _novidea_aeo_author_bio   … short bio,
 *   _novidea_aeo_author_url   … and profile link (LinkedIn), used as sameAs
 *   _novidea_aeo_reviewed     last reviewed date (YYYY-MM-DD): set only when the content changed
 *   _novidea_aeo_sources      sources, one "Title | https://…" per line
 *   _novidea_aeo_canonical    original publication (republished article): rel=canonical points there,
 *                             and the post is left out of the sitemap (seo.php)
 * Blog posts also have the page SEO fields (search title, description, noindex, lead banner: meta.php).
 *
 * Also here: the table of contents built from the post's H2s, and the blog's structured data
 * (BlogPosting, FAQPage, CollectionPage, BreadcrumbList), added to the @graph in includes/seo.php.
 *
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

/** Field => [type, sanitize callback]. */
function novidea_aeo_fields(): array {
	return array(
		'_novidea_aeo_question'    => array( 'string', 'sanitize_text_field' ),
		'_novidea_aeo_answer'      => array( 'string', 'sanitize_textarea_field' ),
		'_novidea_aeo_facts'       => array( 'string', 'sanitize_textarea_field' ),
		'_novidea_aeo_faq'         => array( 'string', 'sanitize_textarea_field' ),
		'_novidea_aeo_author_name' => array( 'string', 'sanitize_text_field' ),
		'_novidea_aeo_author_role' => array( 'string', 'sanitize_text_field' ),
		'_novidea_aeo_author_bio'  => array( 'string', 'sanitize_textarea_field' ),
		'_novidea_aeo_author_url'  => array( 'string', 'novidea_aeo_sanitize_url' ),
		'_novidea_aeo_reviewed'    => array( 'string', 'novidea_aeo_sanitize_date' ),
		'_novidea_aeo_sources'     => array( 'string', 'novidea_aeo_sanitize_sources' ),
		'_novidea_aeo_canonical'   => array( 'string', 'novidea_aeo_sanitize_url' ),
	);
}

/** An http(s) URL, or ''. */
function novidea_aeo_sanitize_url( $value ): string {
	$url = esc_url_raw( trim( (string) $value ), array( 'https', 'http' ) );
	return $url ? $url : '';
}

/**
 * Sources, one "Title | URL" per line. Each part is cleaned on its own: sanitize_textarea_field() on the
 * whole field strips percent-encoded octets, which broke links to Hebrew article URLs (polisa.news/-----/).
 */
function novidea_aeo_sanitize_sources( $value ): string {
	$lines = array();
	foreach ( novidea_aeo_lines( (string) $value ) as $line ) {
		$parts = array_map( 'trim', explode( '|', $line, 2 ) );
		$url   = novidea_aeo_sanitize_url( end( $parts ) );
		if ( '' === $url ) {
			continue;
		}
		$title   = 2 === count( $parts ) ? sanitize_text_field( str_replace( '|', '', $parts[0] ) ) : '';
		$lines[] = '' !== $title ? $title . ' | ' . $url : $url;
	}
	return implode( "\n", $lines );
}

/** The original publication of a republished blog post (an http(s) URL), or ''. */
function novidea_aeo_canonical( int $post_id ): string {
	return novidea_aeo_sanitize_url( get_post_meta( $post_id, '_novidea_aeo_canonical', true ) );
}

/** A real YYYY-MM-DD date, or ''. */
function novidea_aeo_sanitize_date( $value ): string {
	$value = trim( (string) $value );
	if ( preg_match( '/^(\d{4})-(\d{2})-(\d{2})$/', $value, $m ) && checkdate( (int) $m[2], (int) $m[3], (int) $m[1] ) ) {
		return $value;
	}
	return '';
}

add_action(
	'init',
	static function (): void {
		$auth = static fn ( $allowed, $meta_key, $post_id ) => current_user_can( 'edit_post', $post_id );
		foreach ( novidea_aeo_fields() as $key => list( $type, $sanitize ) ) {
			register_post_meta(
				NOVIDEA_BLOG_POST_TYPE,
				$key,
				array(
					'type'              => $type,
					'single'            => true,
					'show_in_rest'      => true,
					'default'           => '',
					'sanitize_callback' => $sanitize,
					'auth_callback'     => $auth,
				)
			);
		}
	}
);

/** Non-empty trimmed lines of a text field. */
function novidea_aeo_lines( string $text ): array {
	return array_values( array_filter( array_map( 'trim', preg_split( '/\R/u', $text ) ), 'strlen' ) );
}

/**
 * Everything the post template and the schema need, parsed and trimmed. Empty values mean "don't show".
 *
 * @return array{question:string, answer:string, facts:array, faq:array, author:array, reviewed:string, sources:array}
 */
function novidea_aeo_data( int $post_id ): array {
	$get = static fn ( string $key ): string => trim( (string) get_post_meta( $post_id, $key, true ) );

	// Key facts: "Label: value" (the first colon splits); a line without one is skipped.
	$facts = array();
	foreach ( novidea_aeo_lines( $get( '_novidea_aeo_facts' ) ) as $line ) {
		$parts = array_map( 'trim', explode( ':', $line, 2 ) );
		if ( 2 === count( $parts ) && '' !== $parts[0] && '' !== $parts[1] ) {
			$facts[] = array( $parts[0], $parts[1] );
		}
	}

	// FAQ: "Q:" starts a question, "A:" its answer; lines that follow continue the current one.
	$faq     = array();
	$current = null;
	$part    = '';
	foreach ( novidea_aeo_lines( $get( '_novidea_aeo_faq' ) ) as $line ) {
		if ( preg_match( '/^(Q|ש)\s*[:：]\s*(.*)$/u', $line, $m ) ) {
			if ( $current ) {
				$faq[] = $current;
			}
			$current = array( $m[2], '' );
			$part    = 'q';
		} elseif ( $current && preg_match( '/^(A|ת)\s*[:：]\s*(.*)$/u', $line, $m ) ) {
			$current[1] = $m[2];
			$part       = 'a';
		} elseif ( $current ) {
			$current[ 'q' === $part ? 0 : 1 ] .= ' ' . $line;
		}
	}
	if ( $current ) {
		$faq[] = $current;
	}
	$faq = array_values( array_filter( $faq, static fn ( $item ) => '' !== trim( $item[0] ) && '' !== trim( $item[1] ) ) );

	// Sources: "Title | URL"; a line with only a URL uses the URL as its title.
	$sources = array();
	foreach ( novidea_aeo_lines( $get( '_novidea_aeo_sources' ) ) as $line ) {
		$parts = array_map( 'trim', explode( '|', $line, 2 ) );
		$url   = novidea_aeo_sanitize_url( end( $parts ) );
		if ( '' === $url ) {
			continue;
		}
		$sources[] = array( 2 === count( $parts ) && '' !== $parts[0] ? $parts[0] : $url, $url );
	}

	return array(
		'question' => $get( '_novidea_aeo_question' ),
		'answer'   => $get( '_novidea_aeo_answer' ),
		'facts'    => $facts,
		'faq'      => $faq,
		'author'   => array(
			'name' => $get( '_novidea_aeo_author_name' ),
			'role' => $get( '_novidea_aeo_author_role' ),
			'bio'  => $get( '_novidea_aeo_author_bio' ),
			'url'  => $get( '_novidea_aeo_author_url' ),
		),
		'reviewed' => $get( '_novidea_aeo_reviewed' ),
		'sources'  => $sources,
	);
}

/**
 * Date the post was last reviewed, as a timestamp: the "Last reviewed" field when it is after the
 * publish date, else 0 (then only the publish date shows).
 */
function novidea_aeo_reviewed_time( int $post_id ): int {
	$reviewed = novidea_aeo_data( $post_id )['reviewed'];
	if ( '' === $reviewed ) {
		return 0;
	}
	$time = strtotime( $reviewed . ' 12:00:00 ' . wp_timezone_string() );
	return ( $time && $time > (int) get_post_time( 'U', true, $post_id ) ) ? (int) $time : 0;
}

/**
 * The post content, rendered, with an id on every H2 that lacks one, and the contents list built from
 * those H2s: ['html' => string, 'toc' => [[id, text], …]]. The contents list is shown from 3 H2s up.
 */
function novidea_aeo_content( ?int $post_id = null ): array {
	$html = (string) apply_filters( 'the_content', get_the_content( null, false, $post_id ) );
	$toc  = array();
	$used = array();
	$html = (string) preg_replace_callback(
		'#<h2(\s[^>]*)?>(.*?)</h2>#is',
		static function ( array $m ) use ( &$toc, &$used ): string {
			$attrs = $m[1] ?? '';
			$text  = trim( wp_strip_all_tags( $m[2] ) );
			if ( '' === $text ) {
				return $m[0];
			}
			if ( preg_match( '/\sid=(["\'])(.*?)\1/i', $attrs, $id_match ) ) {
				$id = $id_match[2];
			} else {
				// Latin-only ids ("section-2"): Hebrew text would become a long %-encoded id.
				$id     = 'section-' . ( count( $toc ) + 1 );
				$attrs .= ' id="' . esc_attr( $id ) . '"';
			}
			if ( isset( $used[ $id ] ) ) {
				return $m[0];
			}
			$used[ $id ] = true;
			$toc[]       = array( $id, $text );
			return '<h2' . $attrs . '>' . $m[2] . '</h2>';
		},
		$html
	);
	return array(
		'html' => $html,
		'toc'  => count( $toc ) >= 3 ? $toc : array(),
	);
}

/** Description of a blog post for search and link previews: search description, direct answer, excerpt. */
function novidea_aeo_description( int $post_id ): string {
	$text = trim( (string) get_post_meta( $post_id, '_novidea_seo_description', true ) );
	if ( '' === $text ) {
		$text = trim( wp_strip_all_tags( get_the_excerpt( $post_id ) ) );
	}
	$text = (string) preg_replace( '/\s+/u', ' ', $text );
	if ( mb_strlen( $text ) > 155 ) {
		$cut  = mb_substr( $text, 0, 154 );
		$text = mb_substr( $cut, 0, (int) mb_strrpos( $cut, ' ' ) ) . '…';
	}
	return $text;
}

/** The blog list or category description, plain text ('' when none). */
function novidea_blog_archive_description(): string {
	if ( is_tax( NOVIDEA_BLOG_TAXONOMY ) ) {
		return trim( wp_strip_all_tags( term_description() ) );
	}
	return is_post_type_archive( NOVIDEA_BLOG_POST_TYPE ) ? novidea_blog_intro() : '';
}

/** Canonical URL of the blog list or a category, page 2+ included ('' elsewhere). */
function novidea_blog_archive_url(): string {
	if ( is_tax( NOVIDEA_BLOG_TAXONOMY ) ) {
		$url = get_term_link( get_queried_object() );
	} elseif ( is_post_type_archive( NOVIDEA_BLOG_POST_TYPE ) ) {
		$url = get_post_type_archive_link( NOVIDEA_BLOG_POST_TYPE );
	} else {
		return '';
	}
	if ( ! is_string( $url ) ) {
		return '';
	}
	$paged = (int) get_query_var( 'paged' );
	return $paged > 1 ? user_trailingslashit( trailingslashit( $url ) . 'page/' . $paged ) : $url;
}

/** True on the blog list or a category with no published post (kept out of search until there is one). */
function novidea_blog_archive_is_empty(): bool {
	global $wp_query;
	return ( is_post_type_archive( NOVIDEA_BLOG_POST_TYPE ) || is_tax( NOVIDEA_BLOG_TAXONOMY ) ) && ! $wp_query->have_posts();
}

/**
 * Structured data nodes for the blog view, added to the shared @graph (includes/seo.php): the WebPage
 * (CollectionPage on the list and categories), BreadcrumbList, and on a post BlogPosting and FAQPage.
 * Only what is visible on the page.
 */
function novidea_blog_json_ld_nodes( string $url, string $org_id, string $site_id, string $language ): array {
	$crumbs = array();
	foreach ( novidea_blog_breadcrumbs() as $i => list( $name, $item ) ) {
		$crumbs[] = array(
			'@type'    => 'ListItem',
			'position' => $i + 1,
			'name'     => $name,
			'item'     => $item,
		);
	}
	$breadcrumb = array(
		'@type'           => 'BreadcrumbList',
		'@id'             => $url . '#breadcrumb',
		'itemListElement' => $crumbs,
	);

	if ( ! is_singular( NOVIDEA_BLOG_POST_TYPE ) ) {
		$page = array_filter(
			array(
				'@type'       => 'CollectionPage',
				'@id'         => $url . '#webpage',
				'url'         => $url,
				'name'        => wp_get_document_title(),
				'description' => novidea_blog_archive_description(),
				'inLanguage'  => $language,
				'isPartOf'    => array( '@id' => $site_id ),
				'breadcrumb'  => array( '@id' => $url . '#breadcrumb' ),
			)
		);
		return array( $page, $breadcrumb );
	}

	$post_id  = (int) get_queried_object_id();
	$data     = novidea_aeo_data( $post_id );
	$reviewed = novidea_aeo_reviewed_time( $post_id );
	$category = novidea_blog_primary_category( $post_id );
	$image    = has_post_thumbnail( $post_id ) ? wp_get_attachment_image_src( get_post_thumbnail_id( $post_id ), 'full' ) : false;

	$author = array(
		'@type' => 'Organization',
		'@id'   => $org_id,
	);
	if ( '' !== $data['author']['name'] ) {
		$author = array_filter(
			array(
				'@type'       => 'Person',
				'name'        => $data['author']['name'],
				'jobTitle'    => $data['author']['role'],
				'description' => $data['author']['bio'],
				'sameAs'      => $data['author']['url'],
				'worksFor'    => array( '@id' => $org_id ),
			)
		);
	}

	$webpage = array(
		'@type'      => 'WebPage',
		'@id'        => $url . '#webpage',
		'url'        => $url,
		'name'       => wp_get_document_title(),
		'inLanguage' => $language,
		'isPartOf'   => array( '@id' => $site_id ),
		'breadcrumb' => array( '@id' => $url . '#breadcrumb' ),
	);

	$article = array_filter(
		array(
			'@type'            => 'BlogPosting',
			'@id'              => $url . '#article',
			'headline'         => get_the_title( $post_id ),
			'description'      => novidea_aeo_description( $post_id ),
			'image'            => $image ? array(
				'@type'  => 'ImageObject',
				'url'    => $image[0],
				'width'  => $image[1],
				'height' => $image[2],
			) : null,
			'datePublished'    => get_post_time( DATE_W3C, false, $post_id ),
			'dateModified'     => $reviewed ? wp_date( DATE_W3C, $reviewed ) : get_post_modified_time( DATE_W3C, false, $post_id ),
			'author'           => $author,
			'publisher'        => array( '@id' => $org_id ),
			'mainEntityOfPage' => array( '@id' => $url . '#webpage' ),
			'articleSection'   => $category ? $category->name : null,
			'inLanguage'       => $language,
			'citation'         => $data['sources'] ? array_map( static fn ( $source ) => $source[1], $data['sources'] ) : null,
		)
	);

	$nodes = array( $webpage, $article, $breadcrumb );

	return $nodes;
}

// Blog list title and intro: Appearance → Customize → "Novidea: blog" (plugin options, so they survive a theme change).
add_action(
	'customize_register',
	static function ( WP_Customize_Manager $wp_customize ): void {
		$wp_customize->add_section(
			'novidea_blog',
			array(
				'title'       => __( 'Novidea: blog', 'novidea-blocks' ),
				'description' => __( 'The heading and intro of the blog list (/blog). Category intros are the category descriptions (Blog → Categories).', 'novidea-blocks' ),
				'priority'    => 31,
			)
		);
		$fields = array(
			'novidea_blog_title' => array( __( 'Blog: title', 'novidea-blocks' ), 'text', 'sanitize_text_field' ),
			'novidea_blog_intro' => array( __( 'Blog: intro', 'novidea-blocks' ), 'textarea', 'sanitize_textarea_field' ),
		);
		foreach ( $fields as $id => list( $label, $type, $sanitize ) ) {
			$wp_customize->add_setting(
				$id,
				array(
					'type'              => 'option',
					'capability'        => 'edit_theme_options',
					'sanitize_callback' => $sanitize,
					'transport'         => 'refresh',
				)
			);
			$wp_customize->add_control(
				$id,
				array(
					'label'   => $label,
					'section' => 'novidea_blog',
					'type'    => $type,
				)
			);
		}
	}
);

/**
 * Tables in blog posts scroll sideways in their own box on narrow screens (blog.css). The box gets
 * tabindex and a region name, so keyboard users can scroll it too (Modern Web Guidance "responsive-table").
 */
add_filter(
	'render_block_core/table',
	static function ( string $html ): string {
		if ( ! is_singular( NOVIDEA_BLOG_POST_TYPE ) ) {
			return $html;
		}
		$tags = new WP_HTML_Tag_Processor( $html );
		if ( $tags->next_tag( array( 'tag_name' => 'figure' ) ) && null === $tags->get_attribute( 'tabindex' ) ) {
			$tags->set_attribute( 'tabindex', '0' );
			$tags->set_attribute( 'role', 'region' );
			$tags->set_attribute( 'aria-label', __( 'Table', 'novidea-blocks' ) );
		}
		return $tags->get_updated_html();
	}
);
