<?php
/**
 * Customer quotes carousel (design-system.md §10.25). Bootstrap 5 carousel (data API, JS from the
 * theme's CDN bundle), cross-fade, no autoplay: visitors move between quotes with the arrow buttons,
 * the dots or the keyboard arrows. All slides share one grid cell, so the carousel is as tall as the
 * longest quote and doesn't jump. Quotation marks come from CSS `quotes`, not the content.
 *
 * @var array $attributes
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

$anchor      = novidea_anchor( $attributes['anchor'] ?? '' );
$anchor      = $anchor ? $anchor : 'quotes';
$carousel_id = "{$anchor}-carousel";
$heading_id  = "{$anchor}-title";
$has_title   = '' !== trim( (string) ( $attributes['title'] ?? '' ) );
$card        = ! empty( $attributes['card'] );
// With a heading the section is named by it; without one (a single quote in a card), by a fixed label.
$named_by = $has_title ? 'aria-labelledby="' . esc_attr( $heading_id ) . '"' : 'aria-label="' . esc_attr__( 'Customer quotes', 'novidea-blocks' ) . '"';
$items       = array_values( array_filter( is_array( $attributes['items'] ?? null ) ? $attributes['items'] : array(), static fn ( $i ) => is_array( $i ) && ! empty( $i['quote'] ) ) );
$total       = count( $items );
/* translators: 1: number of this quote, 2: number of quotes. */
$position = static fn ( int $n ) => sprintf( __( 'Quote %1$d of %2$d', 'novidea-blocks' ), $n, $total );
?>
<section id="<?php echo esc_attr( $anchor ); ?>" tabindex="-1" class="section nv-quotes surface-<?php echo esc_attr( novidea_surface( $attributes['surface'] ?? '', 'navy' ) ); ?>" <?php echo $named_by; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above. ?>>
	<div class="container">
		<?php if ( $has_title ) : ?>
			<header class="section-header" data-animate="fade-up">
				<h2 id="<?php echo esc_attr( $heading_id ); ?>" class="title-accent"><?php echo esc_html( $attributes['title'] ); ?></h2>
			</header>
		<?php endif; ?>

		<?php echo $card ? '<div class="quotes-card" data-animate="fade-up">' : ''; ?>
		<div id="<?php echo esc_attr( $carousel_id ); ?>" class="carousel slide carousel-fade quotes" aria-roledescription="<?php esc_attr_e( 'carousel', 'novidea-blocks' ); ?>" <?php echo $named_by; // phpcs:ignore WordPress.Security.EscapeOutput ?><?php echo $card ? '' : ' data-animate="fade-up"'; ?>>
			<div class="carousel-inner" aria-live="polite">
				<?php foreach ( $items as $i => $item ) : ?>
					<div class="carousel-item<?php echo 0 === $i ? ' active' : ''; ?>" role="group" aria-roledescription="<?php esc_attr_e( 'quote', 'novidea-blocks' ); ?>" aria-label="<?php echo esc_attr( $position( $i + 1 ) ); ?>">
						<figure class="quote mb-0">
							<span class="quote__mark" aria-hidden="true"></span>
							<blockquote class="quote__text">
								<p><?php echo esc_html( $item['quote'] ); ?></p>
							</blockquote>
							<figcaption class="quote__by">
								<span class="quote__name"><?php echo esc_html( $item['name'] ?? '' ); ?></span>
								<?php
								// Role and company on one line (owner, 30/12/2026), each isolated so it reads right in its own language,
								// with a neutral dot between them (a comma lands on the wrong side of Latin text in RTL).
								$by = array_filter( array( (string) ( $item['role'] ?? '' ), (string) ( $item['company'] ?? '' ) ) );
								if ( $by ) {
									echo '<span class="quote__role">' . implode( '<span class="quote__sep" aria-hidden="true">·</span>', array_map( static fn ( $part ) => '<bdi>' . esc_html( $part ) . '</bdi>', $by ) ) . '</span>';
								}
								?>
							</figcaption>
						</figure>
					</div>
				<?php endforeach; ?>
			</div>

			<?php if ( $total > 1 ) : ?>
				<div class="quotes__controls">
					<button type="button" class="quotes__arrow" data-bs-target="#<?php echo esc_attr( $carousel_id ); ?>" data-bs-slide="prev">
						<span class="quotes__prev-icon"><?php echo novidea_ui_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
						<span class="visually-hidden"><?php esc_html_e( 'Previous quote', 'novidea-blocks' ); ?></span>
					</button>
					<div class="carousel-indicators quotes__dots">
						<?php foreach ( $items as $i => $item ) : ?>
							<button type="button" data-bs-target="#<?php echo esc_attr( $carousel_id ); ?>" data-bs-slide-to="<?php echo (int) $i; ?>"<?php echo 0 === $i ? ' class="active" aria-current="true"' : ''; ?> aria-label="<?php echo esc_attr( $position( $i + 1 ) . ': ' . ( $item['name'] ?? '' ) ); ?>"></button>
						<?php endforeach; ?>
					</div>
					<button type="button" class="quotes__arrow" data-bs-target="#<?php echo esc_attr( $carousel_id ); ?>" data-bs-slide="next">
						<?php echo novidea_ui_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
						<span class="visually-hidden"><?php esc_html_e( 'Next quote', 'novidea-blocks' ); ?></span>
					</button>
				</div>
			<?php endif; ?>
		</div>
		<?php echo $card ? '</div>' : ''; ?>
	</div>
</section>
