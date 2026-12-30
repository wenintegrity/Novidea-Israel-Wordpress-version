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
	/**
	 * A bento card's small visual. Decorative (aria-hidden): the card text already says what it shows.
	 * $in_scene: the visual fills the whole card (the Salesforce landscape), its chips go in the text layer.
	 */
	function novidea_feature_visual( string $type, array $labels, bool $in_scene = false ): string {
		$labels = array_slice( $labels, 0, in_array( $type, array( 'switches', 'chips', 'status' ), true ) ? 6 : 4 );
		// Visuals that move on hover (touch: once in view, assets/js/inview.js). Built in their final state.
		$play = in_array( $type, array( 'switches', 'dashboard', 'signature' ), true );
		$once = 'signature' === $type; // Plays once, then stays signed (owner, 30/12/2026). // The landscape stays still (owner, 30/12/2026).
		if ( $play ) {
			wp_enqueue_script( 'novidea-inview' );
		}
		$attr = $once ? ' data-nv-once aria-hidden="true"' : ( $play ? ' data-nv-play aria-hidden="true"' : ' aria-hidden="true"' );
		if ( ! $labels ) {
			return '';
		}
		$out = '';
		switch ( $type ) {
			case 'switches':
				// Every other switch is on; hovering turns the others on too (owner, 30/12/2026).
				foreach ( $labels as $i => $label ) {
					$out .= 0 === $i % 2
						? '<li class="is-on">' . esc_html( $label ) . '<span class="fv-switch"></span></li>'
						: '<li style="--k: ' . (int) floor( $i / 2 ) . '">' . esc_html( $label ) . '<span class="fv-switch"></span></li>';
				}
				return '<ul class="fv fv--switches list-unstyled"' . $attr . '>' . $out . '</ul>';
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
				// A sequence (owner, 30/12/2026): once in view, each row's bar fills from red to green, then
				// gets its tick, and the next row starts. Built complete (all green) for no script or no motion.
				wp_enqueue_script( 'novidea-inview' );
				foreach ( $labels as $i => $label ) {
					$out .= '<li style="--i: ' . (int) $i . '"><span class="fv-step">' . esc_html( $label ) . '<span class="fv-tick">' . novidea_ui_icon( 'check' ) . '</span></span><span class="fv-track"><span></span></span></li>';
				}
				return '<ul class="fv fv--progress list-unstyled" data-nv-inview aria-hidden="true">' . $out . '</ul>';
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
				// Once, when the card comes into view (no hover; owner, 30/12/2026): the last row of each of the
				// last two rows in the end column (with 6: "ביטוח נט" and "גמל נט") goes from "connecting" to
				// "connected"; the others show "connected" from the start. Final state without the script.
				wp_enqueue_script( 'novidea-inview' );
				$count = count( $labels );
				$late  = $count >= 5 ? array( $count - 3 => 0, $count - 1 => 1 ) : array( $count - 2 => 0, $count - 1 => 1 );
				$pill  = '<span class="fv-state"><span class="fv-pill fv-pill--wait">' . esc_html__( 'Connecting', 'novidea-blocks' ) . '…</span><span class="fv-pill fv-pill--ok">' . novidea_ui_icon( 'check' ) . esc_html__( 'Connected', 'novidea-blocks' ) . '</span></span>';
				foreach ( $labels as $i => $label ) {
					$out .= '<li' . ( isset( $late[ $i ] ) ? ' class="is-late" style="--k: ' . (int) $late[ $i ] . '"' : '' ) . '><span class="fv-tile">' . novidea_ui_icon( 'link' ) . '</span><span class="fv-name">' . esc_html( $label ) . '</span>' . $pill . '</li>';
				}
				return '<ul class="fv fv--status list-unstyled" data-nv-inview aria-hidden="true">' . $out . '</ul>';
			case 'signature':
				return '<div class="fv fv--signature"' . $attr . '><div class="fv-sheet"><svg viewBox="0 0 220 54" width="180" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" focusable="false"><path pathLength="1" d="M8 38c18-34 34-36 30-14s-16 24-8 8 26-22 26-8 10 12 18 0 18-10 18 2 14 8 24-2 24-10 34 0 30 8 60-6"/></svg><span class="fv-done">' . novidea_ui_icon( 'check' ) . esc_html( $labels[0] ) . '</span></div></div>';
			case 'dashboard':
				// An illustrative mini dashboard (owner, 30/12/2026, after a product "insights" screen): date
				// and filter chips, a strip of four figures with their change from the last period (no metric
				// titles), then a line chart with date and number axes whose lines draw in. Fixed demo values,
				// no real data. A chart: it never mirrors.
				$filters = '<div class="fv-filters"><span class="fv-filter">' . novidea_ui_icon( 'calendar' ) . esc_html__( 'Month to date', 'novidea-blocks' ) . '</span><span class="fv-filter">' . novidea_ui_icon( 'filter' ) . esc_html__( 'Filter', 'novidea-blocks' ) . '</span></div>';
				$stats   = '';
				foreach ( array( array( 4.4, 1, 0 ), array( 128, 0, 12 ), array( 10, 0, 7 ), array( 89.7, 1, -5 ) ) as $kpi ) {
					$trend  = $kpi[2] > 0 ? 'up' : ( $kpi[2] < 0 ? 'down' : 'flat' );
					$arrow  = array(
						'up'   => '↑ ',
						'down' => '↓ ',
						'flat' => '',
					);
					$stats .= sprintf(
						'<div class="fv-stat"><span class="fv-stat-num">%1$s</span><span class="fv-change is-%2$s"><bdi>%3$s%4$s%%</bdi></span><span class="fv-stat-note">%5$s</span></div>',
						esc_html( number_format_i18n( $kpi[0], $kpi[1] ) ),
						esc_attr( $trend ),
						esc_html( $arrow[ $trend ] ),
						esc_html( number_format_i18n( abs( $kpi[2] ) ) ),
						esc_html__( 'from last period', 'novidea-blocks' )
					);
				}
				// Axes: numbers on the gridlines (y = 30, 60, 90 of 120) and four dates of one month along the bottom.
				$y_axis = '';
				foreach ( array( 10, 7.5, 5 ) as $n => $value ) {
					$y_axis .= '<span style="--y: ' . ( 25 * ( $n + 1 ) ) . '%">' . esc_html( number_format_i18n( $value, floor( $value ) === (float) $value ? 0 : 1 ) ) . '</span>';
				}
				$x_axis = '';
				foreach ( array( 5, 11, 20, 28 ) as $day ) {
					$x_axis .= '<span style="--x: ' . round( ( $day - 1 ) / 29 * 100, 1 ) . '%">' . esc_html( wp_date( 'j M', gmmktime( 12, 0, 0, 11, $day, 2026 ), new DateTimeZone( 'UTC' ) ) ) . '</span>';
				}
				$paths = array(
					'M0 72C40 62 62 38 100 32S162 70 204 62 272 34 320 40',
					'M0 88C40 82 62 58 100 54S162 82 204 76 272 56 320 60',
					'M0 98C40 100 80 90 120 88S190 98 230 92 290 82 320 86',
					'M0 110C50 106 80 100 112 102S182 112 222 108 290 106 320 110',
				);
				$lines = '';
				foreach ( array_keys( $labels ) as $i ) {
					$lines .= '<path class="fv-line" style="--i: ' . (int) $i . '" pathLength="1" d="' . esc_attr( $paths[ $i ] ) . '"/>';
				}
				$area = '<path class="fv-area" style="--n: ' . count( $labels ) . '" d="' . esc_attr( $paths[0] ) . 'L320 120L0 120Z"/>';
				$grid = '<path class="fv-grid" d="M0 30H320M0 60H320M0 90H320"/>';
				return '<div class="fv fv--dashboard"' . $attr . '>' . $filters . '<div class="fv-stats">' . $stats . '</div><div class="fv-chart"><div class="fv-y">' . $y_axis . '</div><svg class="fv-lines" viewBox="0 0 320 120" focusable="false">' . $grid . $area . '<g class="fv-series">' . $lines . '</g></svg><div class="fv-x">' . $x_axis . '</div></div></div>';
			case 'landscape':
				// A flat illustrated landscape (owner, 30/12/2026): bright blue sky, mountains, hills, a lake and
				// pines, drawn here (no logo, no cloud). The layers drift apart on hover. Labels float as chips.
				$pine  = static function ( int $x, int $y, int $h ): string {
					$w = (int) round( $h * 0.32 );
					return sprintf( '<path d="M%1$d %2$dL%3$d %4$dH%5$dZM%1$d %6$dL%7$d %8$dH%9$dZ"/>', $x, $y - $h, $x - $w, $y, $x + $w, $y - (int) round( $h * 1.25 ), $x - (int) round( $w * 0.7 ), $y - (int) round( $h * 0.45 ), $x + (int) round( $w * 0.7 ) );
				};
				$trees = '';
				foreach ( array( array( 18, 214, 46 ), array( 40, 210, 34 ), array( 62, 216, 40 ), array( 338, 216, 42 ), array( 362, 210, 50 ), array( 388, 214, 36 ) ) as $t ) {
					$trees .= $pine( $t[0], $t[1], $t[2] );
				}
				// The chips: none in the bento Salesforce card, where the picture fills the card (owner, 30/12/2026).
				$chips = '';
				if ( ! $in_scene ) {
					foreach ( $labels as $label ) {
						$chips .= '<li>' . esc_html( $label ) . '</li>';
					}
					$chips = '<ul class="fv-tags list-unstyled">' . $chips . '</ul>';
				}
				return '<div class="fv fv--landscape"' . $attr . '><svg class="fv-scene" viewBox="-20 0 440 220" preserveAspectRatio="xMidYMax slice" focusable="false">'
					. '<path class="fv-l fv-l--far" d="M-20 132L40 92 78 114 122 66 162 104 204 56 248 98 292 70 336 106 372 82 440 104V220H-20Z"/>'
					. '<g class="fv-l fv-l--mid"><path class="fv-rock" d="M-20 152L56 104 92 130 150 78 206 136 252 94 302 140 352 100 440 138V220H-20Z"/><path class="fv-snow" d="M150 78L138 93 146 90 151 96 157 89 164 94ZM252 94L243 106 249 103 253 108 259 104ZM56 104L47 113 53 111 58 116 63 112Z"/></g>'
					. '<g class="fv-l fv-l--near"><path class="fv-hill" d="M-20 168C60 142 120 152 180 162S300 140 440 156V220H-20Z"/><path class="fv-lake" d="M70 180C150 170 262 171 342 180 262 189 150 190 70 180Z"/><path class="fv-hill-dark" d="M-20 196C80 178 160 188 220 198S330 182 440 190V220H-20Z"/><g class="fv-pines">' . $trees . '</g></g>'
					. '</svg>' . $chips . '</div>';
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
					<?php $scene = 'bento' === $card_style && 'landscape' === ( $item['visual'] ?? '' ); // The picture fills the card (owner, 30/12/2026). ?>
					<div class="feature-card<?php echo $scene ? ' feature-card--scene' : ''; ?>">
						<?php
						++$number;
						if ( 'outline' === $card_style ) {
							// Decorative: the list order is already there for assistive technology.
							printf( '<span class="feature-card__number" aria-hidden="true">%s</span>', esc_html( sprintf( '%02d', $number ) ) );
						} elseif ( 'bento' === $card_style ) {
							$visual = novidea_feature_visual( (string) ( $item['visual'] ?? '' ), novidea_strings( $item['visualItems'] ?? array() ), $scene );
							if ( ! $visual && ! empty( $item['icon'] ) ) {
								$visual = novidea_brand_icon( (string) $item['icon'], $icon_var, 'feature-icon' ); // The icon fills the panel instead.
							}
						} elseif ( ! empty( $item['icon'] ) ) {
							echo novidea_brand_icon( (string) $item['icon'], $icon_var, 'feature-icon' ); // phpcs:ignore WordPress.Security.EscapeOutput
						}
						if ( ! empty( $item['soon'] ) ) {
							echo $soon_badge; // phpcs:ignore WordPress.Security.EscapeOutput
						}
						if ( $scene ) {
							echo '<div class="feature-card__layer">';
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
						if ( $scene ) {
							// No chips in the full-card scene (owner, 30/12/2026): the title and text only.
							echo '</div>';
						}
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
