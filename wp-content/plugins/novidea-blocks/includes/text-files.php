<?php
/**
 * Plain-text index files, built from WordPress data on every request (docs/seo.md §1b):
 *   - /sitemap.txt  one absolute URL per line (Google's text sitemap format)
 *   - /llms.txt     the llmstxt.org format: "# site name", "> tagline", "## Pages" with a link and the
 *                   meta description of each page
 * Both list the same pages as /wp-sitemap.xml: published pages without a password, never noindex ones,
 * never the privacy policy page (it redirects to novidea.com, see privacy.php).
 *
 * Served from `parse_request`, so no rewrite rule (and no permalink flush on the live site) is needed,
 * and the request ends before redirect_canonical can add a trailing slash. While Settings → Reading →
 * "Discourage search engines" is on, both are still served, with `X-Robots-Tag: noindex`.
 * robots.txt is left as it is: its Sitemap line points to the XML sitemap only.
 *
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

/**
 * Indexable pages, home first, then in menu order.
 *
 * @return WP_Post[]
 */
function novidea_text_files_pages(): array {
	$exclude    = array_filter( array( (int) get_option( 'wp_page_for_privacy_policy' ) ) );
	$pages      = get_posts(
		array(
			'post_type'        => 'page',
			'post_status'      => 'publish',
			'has_password'     => false,
			'posts_per_page'   => 500,
			'orderby'          => array(
				'menu_order' => 'ASC',
				'title'      => 'ASC',
			),
			'post__not_in'     => $exclude, // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_post__not_in -- one ID.
			'suppress_filters' => false,
		)
	);
	$pages      = array_values(
		array_filter(
			$pages,
			static fn ( WP_Post $page ): bool => ! get_post_meta( $page->ID, '_novidea_noindex', true )
		)
	);
	$front_id   = (int) get_option( 'page_on_front' );
	$front_page = array_filter( $pages, static fn ( WP_Post $page ): bool => $page->ID === $front_id );
	$others     = array_filter( $pages, static fn ( WP_Post $page ): bool => $page->ID !== $front_id );
	return array_values( array_merge( $front_page, $others ) );
}

/** Text of a WordPress string (title, setting) as plain text on one line. */
function novidea_text_files_plain( string $text ): string {
	$text = html_entity_decode( wp_strip_all_tags( $text ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	return trim( (string) preg_replace( '/\s+/u', ' ', $text ) );
}

/** Body of /sitemap.txt. */
function novidea_sitemap_txt(): string {
	$lines = array();
	foreach ( novidea_text_files_pages() as $page ) {
		$lines[] = esc_url_raw( (string) get_permalink( $page ) );
	}
	return implode( "\n", $lines ) . "\n";
}

/** Body of /llms.txt (https://llmstxt.org). */
function novidea_llms_txt(): string {
	$lines   = array( '# ' . novidea_text_files_plain( (string) get_bloginfo( 'name' ) ) );
	$tagline = novidea_text_files_plain( (string) get_bloginfo( 'description' ) );
	if ( '' !== $tagline ) {
		$lines[] = '';
		$lines[] = '> ' . $tagline;
	}
	$lines[] = '';
	$lines[] = '## ' . __( 'Pages', 'novidea-blocks' );
	$lines[] = '';
	foreach ( novidea_text_files_pages() as $page ) {
		// Square brackets would end the Markdown link text early.
		$title       = str_replace( array( '[', ']' ), array( '(', ')' ), novidea_text_files_plain( get_the_title( $page ) ) );
		$description = novidea_text_files_plain( (string) get_post_meta( $page->ID, '_novidea_seo_description', true ) );
		$line        = sprintf( '- [%1$s](%2$s)', $title, esc_url_raw( (string) get_permalink( $page ) ) );
		$lines[]     = '' !== $description ? $line . ': ' . $description : $line;
	}
	return implode( "\n", $lines ) . "\n";
}

add_action(
	'parse_request',
	static function ( WP $wp ): void {
		$files = array(
			'sitemap.txt' => 'novidea_sitemap_txt',
			'llms.txt'    => 'novidea_llms_txt',
		);
		if ( ! isset( $files[ $wp->request ] ) ) {
			return;
		}
		// One URL per file: "/llms.txt/" → 301 → "/llms.txt".
		$path = (string) wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? sanitize_url( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '', PHP_URL_PATH );
		if ( str_ends_with( $path, '/' ) ) {
			wp_safe_redirect( home_url( '/' . $wp->request ), 301, 'Novidea' );
			exit;
		}
		status_header( 200 );
		header( 'Content-Type: text/plain; charset=utf-8' );
		header( 'X-Content-Type-Options: nosniff' );
		if ( ! get_option( 'blog_public' ) ) {
			header( 'X-Robots-Tag: noindex' );
		}
		// Plain text, not HTML: URLs are esc_url_raw()'d and every other value has its tags stripped.
		echo call_user_func( $files[ $wp->request ] ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- text/plain body, see above.
		exit;
	}
);
