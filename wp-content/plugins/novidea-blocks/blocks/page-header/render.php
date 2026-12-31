<?php
/**
 * Internal page header (design-system.md §10.19): a smaller version of the home hero. The h1 and intro
 * sit on the page background. With a picture, desktop (≥ lg): text on 6 columns at the inline-start
 * (the right in Hebrew), picture on 6 columns at the inline-end on a soft yellow glow; below lg the
 * text comes first. Without a picture: the text alone.
 *
 * @var array $attributes
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

$picture     = $attributes['picture'] ?? array();
$artwork     = novidea_hero_artwork( (string) get_post_field( 'post_name', get_the_ID() ) );
$has_picture = '' !== $artwork || novidea_has_picture( $picture );
?>
<section class="page-header nv-hero-light<?php echo $has_picture ? ' page-header--picture' : ''; ?>" aria-labelledby="page-title">
	<div class="container">
		<div class="page-header__grid">
			<div class="page-header__text">
				<?php if ( ! empty( $attributes['eyebrow'] ) ) : ?>
					<p class="eyebrow page-header__eyebrow"><?php echo esc_html( $attributes['eyebrow'] ); ?></p>
				<?php endif; ?>
				<h1 id="page-title"><?php echo esc_html( $attributes['title'] ?? '' ); ?></h1>
				<?php foreach ( novidea_strings( $attributes['intro'] ?? array() ) as $paragraph ) : ?>
					<p class="lead-nv"><?php echo esc_html( $paragraph ); ?></p>
				<?php endforeach; ?>
			</div>

			<?php if ( '' !== $artwork ) : ?>
				<div class="page-header__media page-header__media--art"><?php // No 3D tilt on the HTML artwork: it blurred the text (owner, 23/12/2026). ?>
					<?php
					echo novidea_hero_orbits( (string) get_post_field( 'post_name', get_the_ID() ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- fixed SVG.
					// HTML artwork (assets/heroes/<slug>.html) takes the picture's place: design-system.md §10.19.
					echo $artwork; // phpcs:ignore WordPress.Security.EscapeOutput -- trusted plugin file, see novidea_hero_artwork().
					?>
				</div>
			<?php elseif ( $has_picture ) : ?>
				<?php // No tilt on hover: hero pictures stay in one position (owner, 30/12/2026). ?>
				<div class="page-header__media">
					<?php
					echo novidea_hero_orbits( (string) get_post_field( 'post_name', get_the_ID() ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- fixed SVG.
					// Likely LCP element: load eagerly, high priority.
					echo novidea_desktop_only_picture( novidea_picture( // phpcs:ignore WordPress.Security.EscapeOutput
						$picture,
						array(
							'class' => 'page-header__picture',
							'sizes' => '(min-width: 992px) 50vw, 100vw',
							'eager' => true,
						)
					) );
					?>
				</div>
			<?php endif; ?>
		</div>
	</div>
</section>
