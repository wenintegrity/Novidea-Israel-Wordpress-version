<?php
/**
 * Blog list (/blog) and a blog category (/blog/category/<slug>): breadcrumbs, heading and intro, the
 * category links, the post cards and paging. The blog post type and its categories come from the Novidea
 * Blocks plugin (includes/blog.php); the page is noindex while it has no post (includes/seo.php).
 *
 * The category links are real links. assets/js/blog-filter.js turns them into an animated filter: it
 * loads the chosen page and swaps the cards in place (li[data-post-id] pairs the cards of both pages),
 * and the status line below reads out the result (data-announce).
 *
 * @package novidea-israel
 */

defined( 'ABSPATH' ) || exit;

$novidea_is_category = is_tax( NOVIDEA_BLOG_TAXONOMY );
$novidea_title       = $novidea_is_category ? single_term_title( '', false ) : novidea_blog_title();
$novidea_intro       = novidea_blog_archive_description();
$novidea_categories  = novidea_blog_categories();
$novidea_current     = $novidea_is_category ? get_queried_object_id() : 0;
$novidea_found       = (int) $GLOBALS['wp_query']->found_posts;
$novidea_announce    = sprintf(
	/* translators: 1: blog or category name, 2: number of posts. Read out by screen readers after a category is chosen. */
	_n( '%1$s: %2$s post', '%1$s: %2$s posts', $novidea_found, 'novidea-israel' ),
	$novidea_title,
	number_format_i18n( $novidea_found )
);
?>
<section class="blog-hero" aria-labelledby="page-title">
	<div class="container">
		<?php novidea_breadcrumbs( novidea_blog_breadcrumbs() ); ?>
		<h1 id="page-title"><?php echo esc_html( $novidea_title ); ?></h1>
		<?php if ( '' !== $novidea_intro ) : ?>
			<p class="lead-nv measure mb-0"><?php echo esc_html( $novidea_intro ); ?></p>
		<?php endif; ?>

		<?php if ( $novidea_categories ) : ?>
			<nav class="blog-categories" aria-label="<?php esc_attr_e( 'Blog categories', 'novidea-israel' ); ?>">
				<ul>
					<li><a href="<?php echo esc_url( get_post_type_archive_link( NOVIDEA_BLOG_POST_TYPE ) ); ?>"<?php echo novidea_aria_current( ! $novidea_is_category ); // phpcs:ignore WordPress.Security.EscapeOutput ?>><?php esc_html_e( 'All posts', 'novidea-israel' ); ?></a></li>
					<?php foreach ( $novidea_categories as $novidea_term ) : ?>
						<li><a href="<?php echo esc_url( get_term_link( $novidea_term ) ); ?>"<?php echo novidea_aria_current( $novidea_term->term_id === $novidea_current ); // phpcs:ignore WordPress.Security.EscapeOutput ?>><?php echo esc_html( $novidea_term->name ); ?></a></li>
					<?php endforeach; ?>
				</ul>
			</nav>
			<p class="visually-hidden" role="status" data-blog-status data-announce="<?php echo esc_attr( $novidea_announce ); ?>"></p>
		<?php endif; ?>
	</div>
</section>

<section class="section surface-light blog-list" aria-label="<?php esc_attr_e( 'Posts', 'novidea-israel' ); ?>">
	<div class="container">
		<?php if ( have_posts() ) : ?>
			<ul class="blog-grid">
				<?php
				while ( have_posts() ) :
					the_post();
					?>
					<li data-post-id="<?php the_ID(); ?>"><?php novidea_blog_card( get_post(), 'h2' ); ?></li>
				<?php endwhile; ?>
			</ul>
			<?php
			the_posts_pagination(
				array(
					'mid_size'           => 1,
					'prev_text'          => esc_html__( 'Newer posts', 'novidea-israel' ),
					'next_text'          => esc_html__( 'Older posts', 'novidea-israel' ),
					'screen_reader_text' => esc_html__( 'More posts', 'novidea-israel' ),
					'aria_label'         => esc_attr__( 'More posts', 'novidea-israel' ),
					'class'              => 'blog-pagination',
				)
			);
			?>
		<?php else : ?>
			<p class="blog-empty lead-nv"><?php esc_html_e( 'No posts here yet. Coming soon.', 'novidea-israel' ); ?></p>
		<?php endif; ?>
	</div>
</section>
