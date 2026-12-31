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
$artwork   = novidea_hero_artwork( (string) get_post_field( 'post_name', get_the_ID() ) );
?>
<section class="hero nv-hero-light" aria-labelledby="hero-title">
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
							<a class="btn btn-accent" href="<?php echo esc_url( $primary['href'] ); ?>"><?php echo esc_html( $primary['label'] ); ?></a>
						<?php endif; ?>
						<?php if ( ! empty( $secondary['label'] ) && ! empty( $secondary['href'] ) ) : ?>
							<a class="btn btn-outline-primary" href="<?php echo esc_url( $secondary['href'] ); ?>"><?php echo esc_html( $secondary['label'] ); ?></a>
						<?php endif; ?>
					</div>
				<?php endif; ?>
			</div>

			<?php if ( '' !== $artwork ) : ?>
				<div class="hero__media hero__media--picture">
					<?php
					echo novidea_hero_orbits( (string) get_post_field( 'post_name', get_the_ID() ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- fixed SVG.
					// HTML artwork from assets/heroes/<slug>.html (home: home.html) replaces the picture, like the page headers.
					echo $artwork; // phpcs:ignore WordPress.Security.EscapeOutput -- trusted plugin file, see novidea_hero_artwork().
					?>
				</div>
			<?php elseif ( novidea_has_picture( $picture ) ) : ?>
				<div class="hero__media hero__media--picture"><?php // No hover tilt, like the inner pages (owner, 23/12/2026). ?>
					<?php echo novidea_hero_orbits( (string) get_post_field( 'post_name', get_the_ID() ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- fixed SVG. ?>
					<div class="hero__art"><?php // One box for the picture and the AI star, so the star always sits on the picture. ?>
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

					// The AI star (✦) in the home dashboard picture gets a soft "starshine" (owner, 23/12/2026):
					// an SVG laid exactly over the star drawn in that picture (2000×1361; box x 146–183, y 670–705),
					// with a white patch hiding the original. Only for that picture, so a new picture gets no stray star.
					if ( str_contains( (string) wp_get_attachment_url( (int) ( $picture['id'] ?? 0 ) ), 'home-hero-dashboard' ) ) :
						?>
						<span class="hero__sparkle" aria-hidden="true"><svg viewBox="146 670 37 35" focusable="false"><defs><radialGradient id="nv-sparkle-glow"><stop offset="0" stop-color="#fbd721" stop-opacity="0.75"/><stop offset="1" stop-color="#fbd721" stop-opacity="0"/></radialGradient></defs><rect x="146" y="670" width="37" height="35" fill="#fefefd"/><circle class="hero__sparkle-halo" cx="166.75" cy="688" r="15" fill="url(#nv-sparkle-glow)"/><path class="hero__sparkle-star" d="M166.75 674.3Q169.75 685 180.45 688Q169.75 691 166.75 701.7Q163.75 691 153.05 688Q163.75 685 166.75 674.3Z"/><path class="hero__sparkle-star hero__sparkle-glint" d="M153.5 670.5Q154.7 674.8 159 676Q154.7 677.2 153.5 681.5Q152.3 677.2 148 676Q152.3 674.8 153.5 670.5Z"/><path class="hero__sparkle-star hero__sparkle-glint hero__sparkle-glint--late" d="M179 697Q179.6 699.4 182 700Q179.6 700.6 179 703Q178.4 700.6 176 700Q178.4 699.4 179 697Z"/></svg></span>
						<?php
					endif;
					?>
					</div>
				</div>
			<?php else : ?>
				<div class="hero__media" aria-hidden="true"><?php echo novidea_stripe_motif( 'hero__stripes' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></div>
			<?php endif; ?>
		</div>
	</div>
</section>
