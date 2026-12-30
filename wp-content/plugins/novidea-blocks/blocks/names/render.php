<?php
/**
 * Customer logo strip (design-system.md §10.10). Each customer shows its logo when there is one,
 * otherwise its name as text. Logos are images of text, so the alt text is the customer's name.
 *
 * With "slider" on, assets/js/names-slider.js turns the grid into a row that scrolls slowly, with a
 * pause button (WCAG 2.2.2). Without the script, or with "reduce motion", it stays a still grid.
 *
 * @var array $attributes
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

$anchor     = novidea_anchor( $attributes['anchor'] ?? '' );
$heading_id = ( $anchor ? $anchor : 'names' ) . '-title';
$more       = trim( (string) ( $attributes['more'] ?? '' ) );
$slider     = ! empty( $attributes['slider'] ) && ! ( defined( 'REST_REQUEST' ) && REST_REQUEST );
$names      = array_filter( is_array( $attributes['names'] ?? null ) ? $attributes['names'] : array(), static fn ( $n ) => is_array( $n ) && ! empty( $n['name'] ) );

printf(
	'<section%s>',
	novidea_attrs( // phpcs:ignore WordPress.Security.EscapeOutput
		array(
			'id'              => $anchor ? $anchor : null,
			'tabindex'        => $anchor ? '-1' : null,
			'class'           => 'section nv-names surface-' . novidea_surface( $attributes['surface'] ?? '', 'subtle' ),
			'aria-labelledby' => $heading_id,
		)
	)
);
?>
	<div class="container">
		<header class="section-header" data-animate="fade-up">
			<h2 id="<?php echo esc_attr( $heading_id ); ?>" class="title-accent"><?php echo esc_html( $attributes['title'] ?? '' ); ?></h2>
		</header>
		<?php
		if ( $slider ) :
			wp_enqueue_script( 'novidea-names-slider' );
			?>
			<div class="names-slider" data-nv-names-slider data-animate="fade-up">
			<ul class="names list-unstyled mb-0">
		<?php else : ?>
		<ul class="names list-unstyled mb-0" data-animate-children="fade-in">
		<?php endif; ?>
			<?php foreach ( $names as $customer ) : ?>
				<?php
				$logo = is_array( $customer['logo'] ?? null ) ? $customer['logo'] : array();
				if ( novidea_has_picture( $logo ) ) :
					$logo['alt'] = $customer['name'];
					// Very wide, flat logos (4:1 or wider, e.g. WTW Willis, Howden) look small at the card width:
					// they get the card's full width (owner, 30/12/2026).
					$meta = ! empty( $logo['id'] ) ? wp_get_attachment_metadata( (int) $logo['id'] ) : array();
					$wide = ! empty( $meta['width'] ) && ! empty( $meta['height'] ) && $meta['width'] / $meta['height'] >= 4;
					?>
					<li class="name name--logo<?php echo $wide ? ' name--wide' : ''; ?>">
						<?php
						echo novidea_picture( // phpcs:ignore WordPress.Security.EscapeOutput
							$logo,
							array(
								'class' => 'name__logo',
								'size'  => 'medium_large',
								'sizes' => $slider ? '(min-width: 768px) 12rem, 9rem' : '(min-width: 768px) 16rem, 45vw',
							)
						);
						?>
					</li>
				<?php else : ?>
					<li class="name"><?php echo esc_html( $customer['name'] ); ?></li>
				<?php endif; ?>
			<?php endforeach; ?>
			<?php if ( $more ) : ?>
				<li class="name name--more"><?php echo esc_html( $more ); ?></li>
			<?php endif; ?>
		</ul>
		<?php if ( $slider ) : ?>
			</div>
			<button type="button" class="names-slider__toggle" hidden title="<?php esc_attr_e( 'Pause animation', 'novidea-blocks' ); ?>" data-nv-names-toggle data-label-pause="<?php esc_attr_e( 'Pause animation', 'novidea-blocks' ); ?>" data-label-play="<?php esc_attr_e( 'Play animation', 'novidea-blocks' ); ?>">
				<?php echo novidea_ui_icon( 'pause', 'names-slider__icon-pause' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
				<?php echo novidea_ui_icon( 'play', 'names-slider__icon-play' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
				<span class="visually-hidden" data-nv-names-label><?php esc_html_e( 'Pause animation', 'novidea-blocks' ); ?></span>
			</button>
		<?php endif; ?>
	</div>
</section>
