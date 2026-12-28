<?php
/**
 * Interactive demo: a Novidea Asset Studio sketch (p5.js) in a sandboxed iframe, with an optional title.
 * Layout "split": title in 1/3 (inline-start, so on the right in Hebrew), demo in 2/3. Layout "full":
 * title above, demo at full width. Rules: docs/interactive-embeds.md.
 *
 * The iframe has no src until assets/js/interactive.js sees it near the viewport (lazy mount), and it
 * is paused off screen. A button under it pauses and resumes the motion (WCAG 2.2.2); with "reduce
 * motion" on, it starts paused. In the editor preview the frame loads at once.
 *
 * @var array $attributes
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

$assets     = novidea_interactive_assets();
$asset      = isset( $assets[ $attributes['asset'] ?? '' ] ) ? $attributes['asset'] : 'pension-portfolio';
$split      = 'full' !== ( $attributes['layout'] ?? '' );
$anchor     = novidea_anchor( $attributes['anchor'] ?? '' );
$title      = trim( (string) ( $attributes['title'] ?? '' ) );
$heading_id = $title ? ( $anchor ? "{$anchor}-title" : wp_unique_id( 'nv-interactive-title-' ) ) : null;
$frame_name = trim( (string) ( $attributes['frameTitle'] ?? '' ) );
$frame_name = $frame_name ? $frame_name : $assets[ $asset ]['title'];
// Backdrop panel: each page places its demo in a different corner, on a different gradient
// (owner, 28/12/2026; design-system.md §0.3). Known pages are fixed; any other page gets a stable pick.
$page_slug  = is_front_page() ? 'home' : (string) get_post_field( 'post_name', get_the_ID() );
$variants   = array(
	'home'         => 1,
	'platform'     => 2,
	'solution'     => 2,
	'capabilities' => 3,
	'ai'           => 4,
);
$backdrop   = $variants[ $page_slug ] ?? ( absint( crc32( $page_slug ) ) % 4 ) + 1;
$in_editor  = function_exists( 'wp_is_serving_rest_request' ) ? wp_is_serving_rest_request() : ( defined( 'REST_REQUEST' ) && REST_REQUEST );

$version = max(
	(int) novidea_blocks_version( 'assets/interactive/frame.js' ),
	(int) novidea_blocks_version( "assets/interactive/sketches/{$asset}.js" )
);
$src     = add_query_arg(
	array(
		'asset' => $asset,
		'v'     => $version,
	),
	NOVIDEA_BLOCKS_URL . 'assets/interactive/frame.html'
);

if ( ! $in_editor ) {
	wp_enqueue_script( 'novidea-interactive' );
}

printf(
	'<section%s>',
	novidea_attrs( // phpcs:ignore WordPress.Security.EscapeOutput -- escaped by novidea_attrs().
		array(
			'id'              => $anchor ? $anchor : null,
			'tabindex'        => $anchor ? '-1' : null,
			'class'           => 'section nv-interactive nv-interactive--' . ( $split ? 'split' : 'full' ) . ' surface-' . novidea_surface( $attributes['surface'] ?? '' ),
			'aria-labelledby' => $heading_id,
		)
	)
);
?>
	<div class="container">
		<div class="row gy-4 align-items-center<?php echo $split ? ' gx-lg-5' : ''; ?>">
			<?php if ( $title ) : ?>
				<div class="col-12<?php echo $split ? ' col-lg-4' : ''; ?> nv-interactive__body" data-animate="fade-up">
					<h2 id="<?php echo esc_attr( $heading_id ); ?>" class="title-accent"><?php echo esc_html( $title ); ?></h2>
				</div>
			<?php endif; ?>
			<div class="col-12<?php echo $split && $title ? ' col-lg-8' : ''; ?>">
				<div class="nv-backdrop nv-backdrop--<?php echo (int) $backdrop; ?> nv-interactive__backdrop">
					<div class="nv-interactive__frame nv-interactive__frame--<?php echo esc_attr( $asset ); ?>" data-nv-interactive>
						<?php
						printf(
							'<iframe%s></iframe>',
							novidea_attrs( // phpcs:ignore WordPress.Security.EscapeOutput -- escaped by novidea_attrs().
								array(
									'title'          => $frame_name,
									'sandbox'        => 'allow-scripts',
									'referrerpolicy' => 'no-referrer',
									'tabindex'       => '-1',
									'src'            => $in_editor ? $src : null,
									'data-src'       => $in_editor ? null : $src,
								)
							)
						);
						?>
					</div>
				</div>
				<?php if ( ! $in_editor ) : ?>
					<button type="button" class="nv-interactive__toggle is-pending" title="<?php esc_attr_e( 'Pause animation', 'novidea-blocks' ); ?>" data-nv-interactive-toggle data-label-pause="<?php esc_attr_e( 'Pause animation', 'novidea-blocks' ); ?>" data-label-play="<?php esc_attr_e( 'Play animation', 'novidea-blocks' ); ?>">
						<?php echo novidea_ui_icon( 'pause', 'nv-interactive__icon-pause' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
						<?php echo novidea_ui_icon( 'play', 'nv-interactive__icon-play' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
						<span class="visually-hidden" data-nv-interactive-label><?php esc_html_e( 'Pause animation', 'novidea-blocks' ); ?></span>
					</button>
				<?php endif; ?>
			</div>
		</div>
	</div>
</section>
