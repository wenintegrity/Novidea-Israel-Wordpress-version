<?php
/**
 * TEMPORARY (owner, 23/12/2026): preview of the "aurora" border options on the outline cards, so the
 * owner can compare them live. Only a visitor who opens a page with ?aurora=hover|one|all sees it; the
 * query string also bypasses the page cache. Remove this file, its require and the .nv-aurora-* rules in
 * blocks/features/style.css once an option is chosen.
 *
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

add_filter(
	'body_class',
	static function ( array $classes ): array {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only display switch, allow-listed.
		$option = isset( $_GET['aurora'] ) ? sanitize_key( wp_unslash( $_GET['aurora'] ) ) : '';
		if ( in_array( $option, array( 'hover', 'one', 'all' ), true ) ) {
			$classes[] = 'nv-aurora-' . $option;
		}
		return $classes;
	}
);
