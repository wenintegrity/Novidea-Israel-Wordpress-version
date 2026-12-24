<?php
/**
 * The blog (docs/sitemap.md "Blog", docs/content-model.md "Blog posts"): its own post type and categories,
 * so the addresses live in code, not in a setting:
 *   /blog                          all posts (newest first)
 *   /blog/<post-slug>              a post
 *   /blog/category/<category-slug> a category
 * Core "Posts" stay unused and hidden from the admin menu. The blog is not in a menu yet; the list and
 * category pages are noindex while they have no published posts (includes/seo.php).
 * The AEO fields of a post are in includes/aeo.php.
 *
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

const NOVIDEA_BLOG_POST_TYPE = 'novidea_post';
const NOVIDEA_BLOG_TAXONOMY  = 'novidea_category';

/**
 * Bump when the categories below or the blog addresses change: the next request then adds missing
 * categories and rebuilds the address rules once (a write to the WordPress database, on deploy).
 */
const NOVIDEA_BLOG_SETUP_VERSION = '2';

/**
 * The starting categories, in display order: slug => English source name (Hebrew from the translation
 * file). Created once if missing; after that they are edited in wp-admin (Blog → Categories) and
 * never overwritten. Owner's choice, 24/12/2026.
 */
function novidea_blog_default_categories(): array {
	return array(
		'success-stories' => __( 'Success stories', 'novidea-blocks' ),
		'news'            => __( 'Announcements and news', 'novidea-blocks' ),
		'product-updates' => __( 'Product updates', 'novidea-blocks' ),
		'guides'          => __( 'Guides and articles', 'novidea-blocks' ),
	);
}

add_action(
	'init',
	static function (): void {
		// Categories first: their rules (blog/category/<slug>) must come before the post type's own
		// blog/<x>/<y> rules, or a category address is read as a post attachment and gives 404.
		register_taxonomy(
			NOVIDEA_BLOG_TAXONOMY,
			NOVIDEA_BLOG_POST_TYPE,
			array(
				'labels'            => array(
					'name'          => __( 'Categories', 'novidea-blocks' ),
					'singular_name' => __( 'Category', 'novidea-blocks' ),
					'all_items'     => __( 'All categories', 'novidea-blocks' ),
					'edit_item'     => __( 'Edit category', 'novidea-blocks' ),
					'view_item'     => __( 'View category', 'novidea-blocks' ),
					'add_new_item'  => __( 'Add category', 'novidea-blocks' ),
					'new_item_name' => __( 'New category name', 'novidea-blocks' ),
					'search_items'  => __( 'Search categories', 'novidea-blocks' ),
					'not_found'     => __( 'No categories found.', 'novidea-blocks' ),
					'back_to_items' => __( '← Back to categories', 'novidea-blocks' ),
				),
				'public'            => true,
				'hierarchical'      => true, // Checkboxes in the editor, like core categories.
				'show_in_rest'      => true,
				'show_admin_column' => true,
				'rewrite'           => array(
					'slug'       => 'blog/category',
					'with_front' => false,
				),
			)
		);

		register_post_type(
			NOVIDEA_BLOG_POST_TYPE,
			array(
				'labels'        => array(
					'name'                  => __( 'Blog', 'novidea-blocks' ),
					'singular_name'         => __( 'Blog post', 'novidea-blocks' ),
					'menu_name'             => __( 'Blog', 'novidea-blocks' ),
					'all_items'             => __( 'All posts', 'novidea-blocks' ),
					'add_new'               => __( 'Add post', 'novidea-blocks' ),
					'add_new_item'          => __( 'Add blog post', 'novidea-blocks' ),
					'edit_item'             => __( 'Edit blog post', 'novidea-blocks' ),
					'new_item'              => __( 'New blog post', 'novidea-blocks' ),
					'view_item'             => __( 'View post', 'novidea-blocks' ),
					'view_items'            => __( 'View blog', 'novidea-blocks' ),
					'search_items'          => __( 'Search posts', 'novidea-blocks' ),
					'not_found'             => __( 'No posts found.', 'novidea-blocks' ),
					'not_found_in_trash'    => __( 'No posts found in Trash.', 'novidea-blocks' ),
					'archives'              => __( 'Blog', 'novidea-blocks' ),
					'featured_image'        => __( 'Post picture', 'novidea-blocks' ),
					'set_featured_image'    => __( 'Set post picture', 'novidea-blocks' ),
					'remove_featured_image' => __( 'Remove post picture', 'novidea-blocks' ),
					'item_published'        => __( 'Post published.', 'novidea-blocks' ),
					'item_updated'          => __( 'Post updated.', 'novidea-blocks' ),
				),
				'public'        => true,
				'show_in_rest'  => true,
				'menu_position' => 5,
				'menu_icon'     => 'dashicons-welcome-write-blog',
				'has_archive'   => 'blog',
				'rewrite'       => array(
					'slug'       => 'blog',
					'with_front' => false,
					'feeds'      => true,
					'pages'      => true,
				),
				// custom-fields: the AEO and SEO post meta in the editor (show_in_rest).
				'supports'      => array( 'title', 'editor', 'excerpt', 'thumbnail', 'revisions', 'author', 'custom-fields' ),
				'taxonomies'    => array( NOVIDEA_BLOG_TAXONOMY ),
			)
		);
	}
);

// Once per NOVIDEA_BLOG_SETUP_VERSION: add the missing starting categories, then rebuild the address rules.
add_action(
	'init',
	static function (): void {
		if ( get_option( 'novidea_blog_setup' ) === NOVIDEA_BLOG_SETUP_VERSION ) {
			return;
		}
		foreach ( novidea_blog_default_categories() as $slug => $name ) {
			if ( ! term_exists( $slug, NOVIDEA_BLOG_TAXONOMY ) ) {
				wp_insert_term( $name, NOVIDEA_BLOG_TAXONOMY, array( 'slug' => $slug ) );
			}
		}
		flush_rewrite_rules( false );
		update_option( 'novidea_blog_setup', NOVIDEA_BLOG_SETUP_VERSION, true );
	},
	20
);

// Core posts are not used: the blog is its own post type. Hide them so nobody writes in the wrong place.
add_action( 'admin_menu', static fn () => remove_menu_page( 'edit.php' ) );

// The blog list and category pages: newest first by publication date (owner, 24/12/2026). WordPress
// does this by default; set explicitly so a plugin or setting can't change it. Republished posts keep
// the original publication date, so they sit where they first appeared.
add_action(
	'pre_get_posts',
	static function ( WP_Query $query ): void {
		if ( is_admin() || ! $query->is_main_query() ) {
			return;
		}
		if ( $query->is_post_type_archive( NOVIDEA_BLOG_POST_TYPE ) || $query->is_tax( NOVIDEA_BLOG_TAXONOMY ) ) {
			$query->set( 'orderby', array( 'date' => 'DESC', 'ID' => 'DESC' ) );
		}
	}
);

// No default category: a post without one simply has none, and the editor panel warns (src/aeo-panel.js).

/** True on the blog list, a blog category or a blog post. */
function novidea_is_blog(): bool {
	return is_post_type_archive( NOVIDEA_BLOG_POST_TYPE ) || is_tax( NOVIDEA_BLOG_TAXONOMY ) || is_singular( NOVIDEA_BLOG_POST_TYPE );
}

/**
 * Blog categories that have published posts, in the starting order, then any others by name. Used for
 * the category links on the blog list.
 *
 * @return WP_Term[]
 */
function novidea_blog_categories(): array {
	$terms = get_terms(
		array(
			'taxonomy'   => NOVIDEA_BLOG_TAXONOMY,
			'hide_empty' => true,
		)
	);
	if ( ! is_array( $terms ) ) {
		return array();
	}
	$order = array_flip( array_keys( novidea_blog_default_categories() ) );
	usort(
		$terms,
		static function ( WP_Term $a, WP_Term $b ) use ( $order ): int {
			$pa = $order[ $a->slug ] ?? PHP_INT_MAX;
			$pb = $order[ $b->slug ] ?? PHP_INT_MAX;
			return $pa === $pb ? strcmp( $a->name, $b->name ) : $pa <=> $pb;
		}
	);
	return $terms;
}

/** A post's main category: the first one in the starting order (null when it has none). */
function novidea_blog_primary_category( int $post_id ): ?WP_Term {
	$terms = get_the_terms( $post_id, NOVIDEA_BLOG_TAXONOMY );
	if ( ! is_array( $terms ) || ! $terms ) {
		return null;
	}
	$order = array_flip( array_keys( novidea_blog_default_categories() ) );
	usort( $terms, static fn ( WP_Term $a, WP_Term $b ) => ( $order[ $a->slug ] ?? PHP_INT_MAX ) <=> ( $order[ $b->slug ] ?? PHP_INT_MAX ) );
	return $terms[0];
}

/** Title of the blog list (Appearance → Customize → Novidea: blog), else "Blog". */
function novidea_blog_title(): string {
	$title = trim( (string) get_option( 'novidea_blog_title', '' ) );
	return '' !== $title ? $title : __( 'Blog', 'novidea-blocks' );
}

/** Intro of the blog list (Customizer), '' when not set. */
function novidea_blog_intro(): string {
	return trim( (string) get_option( 'novidea_blog_intro', '' ) );
}

/**
 * Breadcrumb trail for blog views, as [name, url] pairs from the home page to the current view (the
 * last one is the current page). Shared by the visible breadcrumbs and the BreadcrumbList schema.
 */
function novidea_blog_breadcrumbs(): array {
	$front_id = (int) get_option( 'page_on_front' );
	$trail    = array( array( $front_id ? get_the_title( $front_id ) : get_bloginfo( 'name' ), home_url( '/' ) ) );
	$blog_url = (string) get_post_type_archive_link( NOVIDEA_BLOG_POST_TYPE );
	$trail[]  = array( novidea_blog_title(), $blog_url );

	if ( is_tax( NOVIDEA_BLOG_TAXONOMY ) ) {
		$term    = get_queried_object();
		$trail[] = array( $term->name, (string) get_term_link( $term ) );
	} elseif ( is_singular( NOVIDEA_BLOG_POST_TYPE ) ) {
		$post_id  = (int) get_queried_object_id();
		$category = novidea_blog_primary_category( $post_id );
		if ( $category ) {
			$trail[] = array( $category->name, (string) get_term_link( $category ) );
		}
		$trail[] = array( get_the_title( $post_id ), (string) get_permalink( $post_id ) );
	}
	return $trail;
}

/**
 * Up to $count other published posts for "More from the blog": the same main category first, then the
 * newest others.
 *
 * @return WP_Post[]
 */
function novidea_blog_related( int $post_id, int $count = 3 ): array {
	$related  = array();
	$category = novidea_blog_primary_category( $post_id );
	$base     = array(
		'post_type'           => NOVIDEA_BLOG_POST_TYPE,
		'post_status'         => 'publish',
		'posts_per_page'      => $count,
		'ignore_sticky_posts' => true,
		'no_found_rows'       => true,
		'post__not_in'        => array( $post_id ),
		'orderby'             => array( 'date' => 'DESC', 'ID' => 'DESC' ),
	);
	if ( $category ) {
		$related = get_posts(
			$base + array(
				'tax_query' => array( // phpcs:ignore WordPress.DB.SlowDBQuery -- small site.
					array(
						'taxonomy' => NOVIDEA_BLOG_TAXONOMY,
						'terms'    => $category->term_id,
					),
				),
			)
		);
	}
	if ( count( $related ) < $count ) {
		$exclude = array_merge( array( $post_id ), wp_list_pluck( $related, 'ID' ) );
		$more    = get_posts(
			array_merge(
				$base,
				array(
					'posts_per_page' => $count - count( $related ),
					'post__not_in'   => $exclude,
				)
			)
		);
		$related = array_merge( $related, $more );
	}
	return $related;
}
