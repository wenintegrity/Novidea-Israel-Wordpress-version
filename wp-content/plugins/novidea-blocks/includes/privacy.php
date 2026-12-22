<?php
/**
 * Privacy policy: the site uses Novidea's global policy on novidea.com (owner's decision, 22/12/2026).
 *
 * - Every privacy link (footer, cookie banner) points straight to the global policy.
 * - The local privacy policy page (Settings → Privacy) redirects there permanently.
 * - That page is left out of the sitemap.
 *
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

/**
 * The global privacy policy URL. Filterable, in case it moves.
 */
function novidea_privacy_policy_url(): string {
	return (string) apply_filters( 'novidea_privacy_policy_url', 'https://novidea.com/privacy-policy/' );
}

add_filter(
	'privacy_policy_url',
	static function (): string {
		return novidea_privacy_policy_url();
	}
);

add_action(
	'template_redirect',
	static function (): void {
		$page_id = (int) get_option( 'wp_page_for_privacy_policy' );
		if ( $page_id && is_page( $page_id ) ) {
			// External on purpose, so wp_redirect() rather than wp_safe_redirect().
			wp_redirect( novidea_privacy_policy_url(), 301, 'Novidea' ); // phpcs:ignore WordPress.Security.SafeRedirect.wp_redirect_wp_redirect -- fixed external URL.
			exit;
		}
	}
);

add_filter(
	'wp_sitemaps_posts_query_args',
	static function ( array $args, string $post_type ): array {
		$page_id = (int) get_option( 'wp_page_for_privacy_policy' );
		if ( 'page' === $post_type && $page_id ) {
			$args['post__not_in'] = array_merge( $args['post__not_in'] ?? array(), array( $page_id ) ); // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_post__not_in -- one ID, sitemap only.
		}
		return $args;
	},
	10,
	2
);
