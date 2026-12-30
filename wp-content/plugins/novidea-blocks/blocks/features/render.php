<?php
/**
 * Feature cards (design-system.md §10.8): brand icon, title, body, and "coming soon" labels.
 * 1 column on mobile, 2 on tablet, 2 or 3 on desktop (a CSS grid in style.css). Rows of cards alternate between two background
 * colors, picked from the section surface. Item headings are h3 under a block title, h2 when the block
 * has none (keeps the heading order intact).
 *
 * Card style (`cardStyle`): "plain" (alternating row colors), "outline" (white cards with a gradient
 * border and a large gradient number in place of the icon) or "gradient" (cards filled with a soft
 * gradient, top to bottom), with two variants of the fill direction: "gradient-across" (start side to end
 * side) and "gradient-diagonal" (top-start corner to bottom-end corner), and "outline-plain" (the gradient
 * border without numbers: icons stay). All of them use the lilac and gold palette (design-system.md §10.8).
 *
 * "bento" (designer's sketch for /solution, 30/12/2026): framed white cards of different widths in a 12-column grid
 * (7 + 5, then 4 + 4 + 4, then one full row, repeating every six cards), each with an optional small
 * visual at its foot (`visual`: switches, bars, chips, signature or progress; labels in `visualItems`)
 * in place of the icon, shown in a grey framed panel at the top of the card (owner, 30/12/2026, after a
 * reference site). The visuals are decorative: their labels repeat what the card text says.
 *
 * Optional category filter: the block's `filters` ({id, label}) become toggle buttons above the cards,
 * and each card lists its category ids in `categories`. The buttons are hidden until the view script
 * (assets/js/features-filter.js) runs, so without JavaScript every card is shown. Categories without
 * cards get no button.
 *
 * @var array $attributes
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'novidea_feature_visual' ) ) {
	/** A bento card's small visual. Decorative (aria-hidden): the card text already says what it shows. */
	function novidea_feature_visual( string $type, array $labels ): string {
		$labels = array_slice( $labels, 0, in_array( $type, array( 'switches', 'chips', 'status' ), true ) ? 6 : 4 );
		if ( ! $labels ) {
			return '';
		}
		$out = '';
		switch ( $type ) {
			case 'switches':
				foreach ( $labels as $label ) {
					$out .= '<li>' . esc_html( $label ) . '<span class="fv-switch"></span></li>';
				}
				return '<ul class="fv fv--switches list-unstyled" aria-hidden="true">' . $out . '</ul>';
			case 'chips':
				foreach ( $labels as $label ) {
					$out .= '<li>' . esc_html( $label ) . '</li>';
				}
				return '<ul class="fv fv--chips list-unstyled" aria-hidden="true">' . $out . '</ul>';
			case 'bars':
				$heights = array( 100, 62, 81, 41 );
				foreach ( $labels as $i => $label ) {
					$out .= '<li><span class="fv-bar" style="--fv-h: ' . (int) $heights[ $i ] . '%"></span>' . esc_html( $label ) . '</li>';
				}
				return '<ul class="fv fv--bars list-unstyled" aria-hidden="true">' . $out . '</ul>';
			case 'progress':
				$widths = array( 82, 56, 68, 44 );
				foreach ( $labels as $i => $label ) {
					$out .= '<li>' . esc_html( $label ) . '<span class="fv-track"><span style="--fv-w: ' . (int) $widths[ $i ] . '%"></span></span></li>';
				}
				return '<ul class="fv fv--progress list-unstyled" aria-hidden="true">' . $out . '</ul>';
			case 'donut':
				// An illustrative ring chart: fixed shares (no real data), drawn in when it scrolls into view.
				$shares = array( array(), array( 100 ), array( 62, 38 ), array( 52, 39, 9 ), array( 39, 28, 20, 13 ) )[ count( $labels ) ];
				$rings  = '';
				$offset = 0;
				foreach ( $labels as $i => $label ) {
					$share  = $shares[ $i ];
					$rings .= sprintf( '<circle class="fv-seg" cx="21" cy="21" r="15.9155" style="--v: %1$d; --o: %2$d" stroke-dasharray="%3$s %4$s" stroke-dashoffset="%5$d" />', $share, $offset, $share - 1.5, 101.5 - $share, -$offset );
					$out   .= '<li><span class="fv-dot"></span><span class="fv-name">' . esc_html( $label ) . '</span><span class="fv-pct">' . esc_html( number_format_i18n( $share ) ) . '%</span></li>';
					$offset += $share;
				}
				wp_enqueue_script( 'novidea-inview' );
				return '<div class="fv fv--donut" data-nv-inview aria-hidden="true"><svg class="fv-ring" viewBox="0 0 42 42" focusable="false"><g transform="rotate(-90 21 21)">' . $rings . '</g></svg><ul class="fv-legend list-unstyled">' . $out . '</ul></div>';
			case 'status':
				$pill = '<span class="fv-pill">' . novidea_ui_icon( 'check' ) . esc_html__( 'Connected', 'novidea-blocks' ) . '</span>';
				foreach ( $labels as $label ) {
					$out .= '<li><span class="fv-tile">' . novidea_ui_icon( 'link' ) . '</span><span class="fv-name">' . esc_html( $label ) . '</span>' . $pill . '</li>';
				}
				return '<ul class="fv fv--status list-unstyled" aria-hidden="true">' . $out . '</ul>';
			case 'signature':
				return '<div class="fv fv--signature" aria-hidden="true"><svg viewBox="0 0 220 54" width="180" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" focusable="false"><path d="M8 38c18-34 34-36 30-14s-16 24-8 8 26-22 26-8 10 12 18 0 18-10 18 2 14 8 24-2 24-10 34 0 30 8 60-6"/></svg><span>' . esc_html( $labels[0] ) . '</span></div>';
		}
		return '';
	}
}

$anchor     = novidea_anchor( $attributes['anchor'] ?? '' );
$title      = trim( (string) ( $attributes['title'] ?? '' ) );
$intro      = trim( (string) ( $attributes['intro'] ?? '' ) );
$picture    = $attributes['picture'] ?? array();
$has_pic    = novidea_has_picture( $picture );
$surface    = novidea_surface( $attributes['surface'] ?? '' );
$three      = 2 !== (int) ( $attributes['columns'] ?? 3 );
$card_style = in_array( $attributes['cardStyle'] ?? '', array( 'outline', 'outline-plain', 'gradient', 'gradient-across', 'gradient-diagonal', 'bento' ), true ) ? $attributes['cardStyle'] : 'plain';
$number     = 0;
$heading_id = $anchor ? "{$anchor}-title" : null;
$item_tag   = $title ? 'h3' : 'h2';
$icon_var   = 'navy' === $surface ? 'dark' : 'light';
$items      = array_filter( is_array( $attributes['items'] ?? null ) ? $attributes['items'] : array(), static fn ( $i ) => is_array( $i ) && ( ! empty( $i['title'] ) || ! empty( $i['body'] ) ) );
$filters    = array();
foreach ( is_array( $attributes['filters'] ?? null ) ? $attributes['filters'] : array() as $filter ) {
	$filter_id    = is_array( $filter ) ? sanitize_key( (string) ( $filter['id'] ?? '' ) ) : '';
	$filter_label = is_array( $filter ) ? trim( (string) ( $filter['label'] ?? '' ) ) : '';
	if ( $filter_id && $filter_label && ! isset( $filters[ $filter_id ] ) ) {
		$filters[ $filter_id ] = array(
			'label' => $filter_label,
			'count' => 0,
		);
	}
}
$item_cats = array();
foreach ( $items as $key => $item ) {
	$cats              = is_array( $item['categories'] ?? null ) ? array_map( static fn ( $c ) => sanitize_key( (string) $c ), $item['categories'] ) : array();
	$item_cats[ $key ] = array_values( array_unique( array_filter( $cats, static fn ( $c ) => isset( $filters[ $c ] ) ) ) );
	foreach ( $item_cats[ $key ] as $cat ) {
		++$filters[ $cat ]['count'];
	}
}
$filters    = array_filter( $filters, static fn ( $f ) => $f['count'] > 0 );
$total      = count( $items );
$soon_badge = '<span class="badge-soon">' . novidea_ui_icon( 'rocket', 'badge-soon__icon' ) . esc_html__( 'Coming soon', 'novidea-blocks' ) . '</span>';

printf(
	'<section%s>',
	novidea_attrs( // phpcs:ignore WordPress.Security.EscapeOutput
		array(
			'id'              => $anchor ? $anchor : null,
			'tabindex'        => $anchor ? '-1' : null,
			'class'           => "section nv-features surface-{$surface}",
			'aria-labelledby' => $title ? $heading_id : null,
		)
	)
);
?>
	<div class="container">
		<?php if ( $title || $intro || $has_pic ) : ?>
			<div class="row gy-4 align-items-center section-header">
				<header class="col-12<?php echo $has_pic ? ' col-lg-6' : ''; ?>">
					<div class="measure" data-animate="fade-up">
						<?php if ( $title ) : ?>
							<h2<?php echo $heading_id ? ' id="' . esc_attr( $heading_id ) . '"' : ''; ?> class="title-accent"><?php echo esc_html( $title ); ?></h2>
						<?php endif; ?>
						<?php if ( $intro ) : ?>
							<p class="lead-nv text-secondary-nv mb-0"><?php echo esc_html( $intro ); ?></p>
						<?php endif; ?>
					</div>
				</header>
				<?php if ( $has_pic ) : ?>
					<div class="col-12 col-lg-5 offset-lg-1" data-animate="zoom-in" data-animate-delay="0.1">
						<?php
						echo novidea_picture( // phpcs:ignore WordPress.Security.EscapeOutput
							$picture,
							array(
								'class' => 'section-picture',
								'sizes' => '(min-width: 992px) 40vw, 100vw',
							)
						);
						?>
					</div>
				<?php endif; ?>
			</div>
		<?php endif; ?>
		<?php
		if ( $filters ) :
			wp_enqueue_script( 'novidea-features-filter' );
			/* translators: 1: category name (or "All"), 2: number of cards shown. Read out by screen readers after a filter is chosen. */
			$announce = static fn ( string $label, int $count ) => sprintf( _n( '%1$s: %2$d item shown', '%1$s: %2$d items shown', $count, 'novidea-blocks' ), $label, $count );
			$all      = __( 'All', 'novidea-blocks' );
			?>
			<div class="nv-filters" role="group" aria-label="<?php echo esc_attr( $title ? sprintf( /* translators: %s: section title. */ __( 'Filter: %s', 'novidea-blocks' ), $title ) : __( 'Filter by category', 'novidea-blocks' ) ); ?>" data-nv-filters hidden>
				<button type="button" class="btn btn-sm nv-filter" aria-pressed="true" data-filter="" data-announce="<?php echo esc_attr( $announce( $all, $total ) ); ?>"><?php echo esc_html( $all ); ?></button>
				<?php foreach ( $filters as $filter_id => $filter ) : ?>
					<button type="button" class="btn btn-sm nv-filter" aria-pressed="false" data-filter="<?php echo esc_attr( $filter_id ); ?>" data-announce="<?php echo esc_attr( $announce( $filter['label'], $filter['count'] ) ); ?>"><?php echo esc_html( $filter['label'] ); ?></button>
				<?php endforeach; ?>
			</div>
			<p class="visually-hidden" role="status" data-nv-filter-status></p>
		<?php endif; ?>
		<?php // A CSS grid (style.css), not Bootstrap's row/col: each li is exactly one card box, so the filter's view transition moves the card itself. ?>
		<ul class="features list-unstyled mb-0<?php echo $three ? ' features--3' : ''; ?> features--<?php echo esc_attr( $card_style ); ?><?php echo 0 === strpos( $card_style, 'gradient-' ) ? ' features--gradient' : ''; ?><?php echo 'outline-plain' === $card_style ? ' features--outline' : ''; ?>" data-animate-children="<?php echo 'outline' === $card_style ? 'soft' : 'fade-up'; ?>">
			<?php
			foreach ( $items as $key => $item ) :
				$visual = '';
				?>
				<li<?php echo $filters ? ' data-categories="' . esc_attr( implode( ' ', $item_cats[ $key ] ) ) . '"' : ''; ?>>
					<div class="feature-card">
						<?php
						++$number;
						if ( 'outline' === $card_style ) {
							// Decorative: the list order is already there for assistive technology.
							printf( '<span class="feature-card__number" aria-hidden="true">%s</span>', esc_html( sprintf( '%02d', $number ) ) );
						} elseif ( 'bento' === $card_style ) {
							$visual = novidea_feature_visual( (string) ( $item['visual'] ?? '' ), novidea_strings( $item['visualItems'] ?? array() ) );
							if ( ! $visual && ! empty( $item['icon'] ) ) {
								$visual = novidea_brand_icon( (string) $item['icon'], $icon_var, 'feature-icon' ); // The icon fills the panel instead.
							}
						} elseif ( ! empty( $item['icon'] ) ) {
							echo novidea_brand_icon( (string) $item['icon'], $icon_var, 'feature-icon' ); // phpcs:ignore WordPress.Security.EscapeOutput
						}
						if ( ! empty( $item['soon'] ) ) {
							echo $soon_badge; // phpcs:ignore WordPress.Security.EscapeOutput
						}
						?>
						<?php if ( ! empty( $item['title'] ) ) : ?>
							<<?php echo $item_tag; // phpcs:ignore WordPress.Security.EscapeOutput -- h2 or h3. ?> class="h4 feature__title"><?php echo esc_html( $item['title'] ); ?></<?php echo $item_tag; // phpcs:ignore WordPress.Security.EscapeOutput ?>>
						<?php endif; ?>
						<?php if ( ! empty( $item['body'] ) ) : ?>
							<p class="feature__body mb-0"><?php echo esc_html( $item['body'] ); ?></p>
						<?php endif; ?>
						<?php if ( ! empty( $item['soonNote'] ) ) : ?>
							<p class="feature__soon mb-0"><?php echo $soon_badge; // phpcs:ignore WordPress.Security.EscapeOutput ?> <?php echo esc_html( $item['soonNote'] ); ?></p>
						<?php endif; ?>
						<?php
						if ( 'bento' === $card_style && $visual ) {
							// Last in the markup (the text comes first for screen readers), shown on top by CSS (order).
							echo '<div class="feature-card__media">' . $visual . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in novidea_feature_visual() / novidea_brand_icon().
						}
						?>
					</div>
				</li>
			<?php endforeach; ?>
		</ul>
	</div>
</section>
