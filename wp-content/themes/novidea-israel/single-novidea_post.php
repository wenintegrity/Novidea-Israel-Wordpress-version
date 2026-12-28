<?php
/**
 * A blog post (/blog/<slug>), top to bottom (classic SEO: title, description, links; owner, 24/12/2026):
 *   breadcrumbs · category · H1 (the post title) · published / updated date · author
 *   the post picture
 *   the post content (written in the editor)
 *   about the author · sources
 *   more from the blog · the shared lead banner (the one call to action)
 * The author and sources show only when their fields are filled in (plugin, includes/aeo.php).
 *
 * @package novidea-israel
 */

defined( 'ABSPATH' ) || exit;

get_header();

while ( have_posts() ) :
	the_post();
	$novidea_id        = get_the_ID();
	$novidea_aeo       = novidea_aeo_data( $novidea_id );
	$novidea_content   = novidea_aeo_content( $novidea_id );
	$novidea_category  = novidea_blog_primary_category( $novidea_id );
	$novidea_published = (int) get_post_time( 'U', true );
	$novidea_reviewed  = novidea_aeo_reviewed_time( $novidea_id );
	$novidea_author    = $novidea_aeo['author'];
	$novidea_related   = novidea_blog_related( $novidea_id );
	?>
	<article class="blog-post" aria-labelledby="page-title">
		<header class="blog-hero">
			<div class="container">
				<?php novidea_breadcrumbs( novidea_blog_breadcrumbs() ); ?>
				<div class="blog-hero__text">
					<?php if ( $novidea_category ) : ?>
						<p class="blog-hero__category"><a href="<?php echo esc_url( get_term_link( $novidea_category ) ); ?>"><?php echo esc_html( $novidea_category->name ); ?></a></p>
					<?php endif; ?>
					<h1 id="page-title"><?php the_title(); ?></h1>
					<p class="blog-meta text-secondary-nv">
						<span>
							<?php
							/* translators: %s: publish date. */
							printf( esc_html__( 'Published %s', 'novidea-israel' ), novidea_time( $novidea_published ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in novidea_time().
							?>
						</span>
						<?php if ( $novidea_reviewed ) : ?>
							<span>
								<?php
								/* translators: %s: date the content was last reviewed. */
								printf( esc_html__( 'Updated %s', 'novidea-israel' ), novidea_time( $novidea_reviewed ) ); // phpcs:ignore WordPress.Security.EscapeOutput
								?>
							</span>
						<?php endif; ?>
						<?php if ( '' !== $novidea_author['name'] ) : ?>
							<span>
								<?php
								$novidea_byline = '' !== $novidea_author['role']
									/* translators: 1: author name, 2: author role. */
									? sprintf( __( 'By %1$s, %2$s', 'novidea-israel' ), $novidea_author['name'], $novidea_author['role'] )
									/* translators: %s: author name. */
									: sprintf( __( 'By %s', 'novidea-israel' ), $novidea_author['name'] );
								echo esc_html( $novidea_byline );
								?>
							</span>
						<?php endif; ?>
					</p>
				</div>
			</div>
		</header>

		<?php if ( has_post_thumbnail() ) : ?>
			<div class="container">
				<figure class="blog-post__picture">
					<?php
					// Likely the LCP element: loaded eagerly, high priority. Its alt text comes from the media library.
					the_post_thumbnail(
						'large',
						array(
							'sizes'         => '(min-width: 1400px) 1296px, 100vw',
							'loading'       => 'eager',
							'fetchpriority' => 'high',
						)
					);
					?>
				</figure>
			</div>
		<?php endif; ?>

		<div class="container">
			<div class="blog-layout">
				<div class="blog-content">
					<?php echo $novidea_content['html']; // phpcs:ignore WordPress.Security.EscapeOutput -- the_content output, filtered by WordPress. ?>
				</div>

				<?php if ( ( '' !== $novidea_author['name'] && '' !== $novidea_author['bio'] ) || $novidea_aeo['sources'] ) : ?>
					<div class="blog-layout__end">
						<?php if ( '' !== $novidea_author['name'] && '' !== $novidea_author['bio'] ) : ?>
							<section class="blog-author" aria-labelledby="blog-author-title">
								<h2 id="blog-author-title" class="h4"><?php esc_html_e( 'About the author', 'novidea-israel' ); ?></h2>
								<p class="blog-author__name mb-1">
									<?php if ( '' !== $novidea_author['url'] ) : ?>
										<a href="<?php echo esc_url( $novidea_author['url'] ); ?>" rel="author noopener" target="_blank"><?php echo esc_html( $novidea_author['name'] ); ?><span class="visually-hidden"> <?php esc_html_e( '(opens in a new tab)', 'novidea-israel' ); ?></span></a>
									<?php else : ?>
										<?php echo esc_html( $novidea_author['name'] ); ?>
									<?php endif; ?>
									<?php if ( '' !== $novidea_author['role'] ) : ?>
										<span class="text-secondary-nv"><?php echo esc_html_x( ',', 'between the author name and role', 'novidea-israel' ); ?> <?php echo esc_html( $novidea_author['role'] ); ?></span>
									<?php endif; ?>
								</p>
								<p class="mb-0"><?php echo esc_html( $novidea_author['bio'] ); ?></p>
							</section>
						<?php endif; ?>

						<?php if ( $novidea_aeo['sources'] ) : ?>
							<section class="blog-sources" aria-labelledby="blog-sources-title">
								<h2 id="blog-sources-title" class="h4"><?php esc_html_e( 'Sources', 'novidea-israel' ); ?></h2>
								<ol class="text-sm-nv">
									<?php foreach ( $novidea_aeo['sources'] as list( $novidea_source_title, $novidea_source_url ) ) : ?>
										<li><a href="<?php echo esc_url( $novidea_source_url ); ?>" rel="noopener" target="_blank"><?php echo esc_html( $novidea_source_title ); ?><span class="visually-hidden"> <?php esc_html_e( '(opens in a new tab)', 'novidea-israel' ); ?></span></a></li>
									<?php endforeach; ?>
								</ol>
							</section>
						<?php endif; ?>
					</div>
				<?php endif; ?>
			</div>
		</div>
	</article>

	<?php if ( $novidea_related ) : ?>
		<section class="section surface-subtle blog-related" aria-labelledby="blog-related-title">
			<div class="container">
				<h2 id="blog-related-title" class="section-header"><?php esc_html_e( 'More from the blog', 'novidea-israel' ); ?></h2>
				<ul class="blog-grid">
					<?php foreach ( $novidea_related as $novidea_post ) : ?>
						<li><?php novidea_blog_card( $novidea_post, 'h3' ); ?></li>
					<?php endforeach; ?>
				</ul>
			</div>
		</section>
	<?php endif; ?>
	<?php
endwhile;

novidea_lead_cta();

get_footer();
