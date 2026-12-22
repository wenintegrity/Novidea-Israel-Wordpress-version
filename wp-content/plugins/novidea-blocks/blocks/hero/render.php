<?php
/**
 * Hero (design-system.md §10.6). Text (h1, lead, buttons) on the page background, then the picture.
 * Mobile/tablet: stacked, text first. Desktop (≥ lg): text on 6 columns at the inline-start (the right
 * in Hebrew), picture on 6 columns at the inline-end, on a soft yellow glow. Without a picture the
 * media is the stripe motif.
 *
 * The `redLine` attribute is kept for saved content but no longer drawn (there's no panel to underline).
 *
 * @var array $attributes
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

$picture   = $attributes['picture'] ?? array();
$primary   = $attributes['primaryCta'] ?? array();
$secondary = $attributes['secondaryCta'] ?? array();
?>
<section class="hero" aria-labelledby="hero-title">
	<div class="container">
		<div class="hero__grid">
			<div class="hero__text">
				<h1 id="hero-title" class="display-nv">
					<strong><?php echo esc_html( $attributes['titleStrong'] ?? '' ); ?></strong>
					<span class="headline-rest"><?php echo esc_html( $attributes['titleRest'] ?? '' ); ?></span>
				</h1>
				<?php if ( ! empty( $attributes['lead'] ) ) : ?>
					<p class="lead-nv"><?php echo esc_html( $attributes['lead'] ); ?></p>
				<?php endif; ?>
				<?php if ( ! empty( $primary['label'] ) || ! empty( $secondary['label'] ) ) : ?>
					<div class="d-flex flex-wrap gap-3">
						<?php if ( ! empty( $primary['label'] ) && ! empty( $primary['href'] ) ) : ?>
							<a class="btn btn-primary" href="<?php echo esc_url( $primary['href'] ); ?>"><?php echo esc_html( $primary['label'] ); ?></a>
						<?php endif; ?>
						<?php if ( ! empty( $secondary['label'] ) && ! empty( $secondary['href'] ) ) : ?>
							<a class="btn btn-outline-primary" href="<?php echo esc_url( $secondary['href'] ); ?>"><?php echo esc_html( $secondary['label'] ); ?></a>
						<?php endif; ?>
					</div>
				<?php endif; ?>
			</div>

			<?php if ( novidea_has_picture( $picture ) ) : ?>
				<?php wp_enqueue_script( 'novidea-tilt' ); ?>
				<div class="hero__media hero__media--picture nv-tilt">
					<?php
					// Likely LCP element: load eagerly, high priority.
					echo novidea_desktop_only_picture( novidea_picture( // phpcs:ignore WordPress.Security.EscapeOutput -- built from escaped parts.
						$picture,
						array(
							'class' => 'hero__picture',
							'sizes' => '(min-width: 992px) 58vw, 100vw',
							'eager' => true,
						)
					) );
					?>
				</div>
			<?php else : ?>
				<div class="hero__media" aria-hidden="true"><?php echo novidea_stripe_motif( 'hero__stripes' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
			<?php endif; ?>
		</div>
	</div>
</section>
