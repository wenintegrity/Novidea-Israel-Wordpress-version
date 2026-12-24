<?php
/**
 * Purge the page cache of the blog when a blog post or blog category changes.
 *
 * On Cloudways, Varnish is driven by the Breeze plugin. Breeze purges on an
 * ordinary update, but not when a post is created straight as published, and it
 * reads the post's categories before the block editor (REST) has saved them. So
 * the blog list and category pages could keep serving an old copy, or a cached
 * 404 for a category that had no posts yet.
 *
 * Fix: after a blog post is saved (wp_after_insert_post runs once terms and meta
 * are saved) or a blog category changes, ask Breeze to purge everything under
 * /blog once, at the end of the request. Breeze turns a URL ending in "?breeze"
 * into a wildcard PURGE of "<path>.*", so one URL covers the list, its pages,
 * every post, every category page and the feed.
 *
 * Without Breeze (local Playground, another host) this does nothing.
 *
 * @package Novidea_Blocks
 */

defined( 'ABSPATH' ) || exit;

/**
 * Mark the blog for purging at the end of this request.
 *
 * @return void
 */
function novidea_cache_queue_blog_purge() {
	static $queued = false;
	if ( $queued ) {
		return;
	}
	$queued = true;
	add_action( 'shutdown', 'novidea_cache_purge_blog' );
}

/**
 * Purge everything under the blog archive through Breeze, if it is active.
 *
 * @return void
 */
function novidea_cache_purge_blog() {
	$archive = get_post_type_archive_link( NOVIDEA_BLOG_POST_TYPE );
	if ( ! $archive ) {
		return;
	}
	// No trailing slash, so the wildcard also matches /blog itself.
	$url = untrailingslashit( $archive ) . '?breeze';

	if ( class_exists( 'Breeze_PurgeCache' ) && method_exists( 'Breeze_PurgeCache', 'purge_varnish_urls' ) ) {
		// Queued off-request by Breeze when Action Scheduler is available.
		Breeze_PurgeCache::purge_varnish_urls( array( $url ) );
	} elseif ( class_exists( 'Breeze_PurgeVarnish' ) && method_exists( 'Breeze_PurgeVarnish', 'purge_cache' ) ) {
		( new Breeze_PurgeVarnish() )->purge_cache( $url );
	}

	/**
	 * Fires after the blog purge was requested, for other cache layers.
	 *
	 * @param string $url The purge URL.
	 */
	do_action( 'novidea_blog_cache_purged', $url );
}

/**
 * A blog post was saved: purge when it is, or was, public.
 *
 * @param int          $post_id     Post ID.
 * @param WP_Post      $post        Post object.
 * @param bool         $update      Whether this is an update.
 * @param WP_Post|null $post_before The post before the update, or null.
 * @return void
 */
function novidea_cache_on_blog_post_save( $post_id, $post, $update, $post_before ) {
	if ( NOVIDEA_BLOG_POST_TYPE !== $post->post_type || wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
		return;
	}
	$was_public = $post_before instanceof WP_Post && 'publish' === $post_before->post_status;
	if ( 'publish' === $post->post_status || $was_public ) {
		novidea_cache_queue_blog_purge();
	}
}
add_action( 'wp_after_insert_post', 'novidea_cache_on_blog_post_save', 10, 4 );

/**
 * A published blog post was trashed or deleted.
 *
 * @param int $post_id Post ID.
 * @return void
 */
function novidea_cache_on_blog_post_remove( $post_id ) {
	$post = get_post( $post_id );
	if ( $post && NOVIDEA_BLOG_POST_TYPE === $post->post_type && 'publish' === $post->post_status ) {
		novidea_cache_queue_blog_purge();
	}
}
add_action( 'wp_trash_post', 'novidea_cache_on_blog_post_remove' );
add_action( 'before_delete_post', 'novidea_cache_on_blog_post_remove' );

/**
 * A blog category was created, renamed or deleted.
 *
 * @param int    $term_id  Term ID.
 * @param int    $tt_id    Term taxonomy ID.
 * @param string $taxonomy Taxonomy slug.
 * @return void
 */
function novidea_cache_on_blog_term_change( $term_id, $tt_id, $taxonomy ) {
	if ( NOVIDEA_BLOG_TAXONOMY === $taxonomy ) {
		novidea_cache_queue_blog_purge();
	}
}
add_action( 'created_term', 'novidea_cache_on_blog_term_change', 10, 3 );
add_action( 'edited_term', 'novidea_cache_on_blog_term_change', 10, 3 );
add_action( 'delete_term', 'novidea_cache_on_blog_term_change', 10, 3 );
