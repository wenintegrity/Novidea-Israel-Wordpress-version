<?php
/**
 * Process steps on scroll (designer's sketch for /solution, 30/12/2026): a title, a short intro and
 * numbered steps on the start side; a product window on the end side shows one built-in mockup per
 * step (scene). Editors write the step names and pick each step's scene; the mockups are fixed markup.
 *
 * Without JavaScript every window is shown, one under the other. assets/js/journey.js then shows one
 * window at a time: on desktop (and without reduced motion) the steps and the window stay pinned under
 * the header while the visitor scrolls through the section, and each part of the scroll shows the next
 * step; on smaller screens, or with reduced motion, the step buttons switch the window.
 *
 * @var array $attributes
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'novidea_journey_scenes' ) ) {
	/** Scene ids the editor can choose, in the order of the sketch. */
	function novidea_journey_scenes(): array {
		return array( 'meeting', 'data', 'simulator', 'quotes', 'issued', 'ai-data', 'ai-ask', 'ai-read', 'ai-answer' );
	}

	/**
	 * One mockup's inner markup. All text is illustration, translated through the plugin's text domain.
	 *
	 * Each scene is built in its final state; style.css animates it from the start whenever its window
	 * becomes the current one (.journey__window.is-active), so it replays on every visit. Under reduced
	 * motion, or without the script, the final state is all there is. Intermediate states (a status
	 * before "received", a loading bar before a price) are aria-hidden, so screen readers read the result.
	 */
	function novidea_journey_scene( string $scene ): string {
		$check = novidea_ui_icon( 'check', 'jscene__tick' );
		ob_start();
		switch ( $scene ) {
			case 'meeting':
				// A month view of next month (so it never goes stale): Sunday to Thursday are free (grey),
				// the second Tuesday is picked (indigo). Israeli week: the first column is Sunday.
				$heads = array(
					__( 'Sun', 'novidea-blocks' ),
					__( 'Mon', 'novidea-blocks' ),
					__( 'Tue', 'novidea-blocks' ),
					__( 'Wed', 'novidea-blocks' ),
					__( 'Thu', 'novidea-blocks' ),
					__( 'Fri', 'novidea-blocks' ),
					__( 'Sat', 'novidea-blocks' ),
				);
				$tz     = wp_timezone();
				$first  = new DateTimeImmutable( 'first day of next month', $tz );
				$first  = $first->setTime( 12, 0 );
				$lead   = (int) $first->format( 'w' ); // 0 = Sunday.
				$length = (int) $first->format( 't' );
				$picked = 1 + ( ( 2 - $lead + 7 ) % 7 ) + 7; // The second Tuesday.
				$hours  = array( '09:00', '10:00', '11:30', '14:00' );
				$when   = $first->setDate( (int) $first->format( 'Y' ), (int) $first->format( 'n' ), $picked );
				?>
				<div class="jscene__book" aria-hidden="true">
					<div class="jscene__cal">
						<div class="jscene__month"><span><?php echo esc_html( wp_date( 'F Y', $first->getTimestamp() ) ); ?></span><span class="jscene__nav">‹ ›</span></div>
						<div class="jscene__grid">
							<?php foreach ( $heads as $head ) : ?>
								<span class="jscene__head"><?php echo esc_html( $head ); ?></span>
							<?php endforeach; ?>
							<?php for ( $i = 0; $i < $lead; $i++ ) : ?>
								<span></span>
							<?php endfor; ?>
							<?php
							for ( $day = 1; $day <= $length; $day++ ) :
								$weekday = ( $lead + $day - 1 ) % 7;
								$class   = $day === $picked ? 'is-on' : ( $weekday <= 4 ? 'is-free' : '' );
								?>
								<span class="jscene__day<?php echo $class ? ' ' . esc_attr( $class ) : ''; ?>"><?php echo esc_html( number_format_i18n( $day ) ); ?></span>
							<?php endfor; ?>
						</div>
					</div>
					<div class="jscene__hours">
						<?php foreach ( $hours as $i => $hour ) : ?>
							<span<?php echo 1 === $i ? ' class="is-on"' : ''; ?>><?php echo esc_html( $hour ); ?></span>
						<?php endforeach; ?>
					</div>
				</div>
				<p class="jscene__result jscene__confirm"><?php echo $check; // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'Meeting booked', 'novidea-blocks' ); ?> <bdi class="jscene__when"><?php echo esc_html( $when->format( 'd/m' ) . ' · ' . $hours[1] ); ?></bdi></p>
				<?php
				break;

			case 'data':
				$sources = array(
					__( 'Har HaBituach', 'novidea-blocks' ),
					__( 'Pension clearing house', 'novidea-blocks' ),
					__( 'Personal data interfaces', 'novidea-blocks' ),
				);
				?>
				<ul class="jscene__notes list-unstyled">
					<?php foreach ( $sources as $i => $source ) : ?>
						<li class="jscene__note" style="--i: <?php echo (int) $i; ?>">
							<span class="jscene__chip"><?php echo novidea_ui_icon( 'file' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
							<span class="jscene__name"><?php echo esc_html( $source ); ?></span>
							<span class="jscene__status">
								<span class="jscene__st jscene__st--wait" aria-hidden="true"><?php esc_html_e( 'Waiting', 'novidea-blocks' ); ?></span>
								<span class="jscene__st jscene__st--sent" aria-hidden="true"><?php esc_html_e( 'Request sent', 'novidea-blocks' ); ?></span>
								<span class="jscene__st jscene__st--ok"><?php echo novidea_ui_icon( 'check' ); // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'Received', 'novidea-blocks' ); ?></span>
							</span>
						</li>
					<?php endforeach; ?>
				</ul>
				<p class="jscene__result jscene__ready"><?php echo $check; // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'The client record is ready for the advice meeting', 'novidea-blocks' ); ?></p>
				<?php
				break;

			case 'simulator':
				$fields = array(
					array( __( 'Selected products', 'novidea-blocks' ), __( 'Products updated', 'novidea-blocks' ) ),
					array( __( 'Coverages', 'novidea-blocks' ), __( 'Coverages updated', 'novidea-blocks' ) ),
					array( __( 'Insurer', 'novidea-blocks' ), __( 'Insurer updated', 'novidea-blocks' ) ),
					array( __( 'Terms', 'novidea-blocks' ), __( 'Terms updated', 'novidea-blocks' ) ),
				);
				?>
				<div class="jscene__pair">
					<div class="jscene__plate">
						<p class="jscene__node-head"><span class="jscene__chip"><?php echo novidea_ui_icon( 'file' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span><?php esc_html_e( 'Simulator results', 'novidea-blocks' ); ?></p>
						<ul class="jscene__surface jscene__list list-unstyled">
							<?php foreach ( $fields as $field ) : ?>
								<li><?php echo esc_html( $field[0] ); ?></li>
							<?php endforeach; ?>
						</ul>
					</div>
					<span class="jscene__arrow" aria-hidden="true"><?php echo novidea_ui_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
					<div class="jscene__plate">
						<p class="jscene__node-head"><span class="jscene__chip"><?php echo novidea_ui_icon( 'user' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span><?php esc_html_e( 'Client record', 'novidea-blocks' ); ?></p>
						<ul class="jscene__surface jscene__list jscene__list--done list-unstyled">
							<?php foreach ( $fields as $i => $field ) : ?>
								<li style="--i: <?php echo (int) $i; ?>"><span class="jscene__done" aria-hidden="true"><?php echo novidea_ui_icon( 'check' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span><?php echo esc_html( $field[1] ); ?></li>
							<?php endforeach; ?>
						</ul>
					</div>
				</div>
				<p class="jscene__status jscene__status--line">
					<span class="jscene__st jscene__thinking" aria-hidden="true"><span class="jscene__dots"><i></i><i></i><i></i></span><?php esc_html_e( 'Analysing the simulator results', 'novidea-blocks' ); ?></span>
					<span class="jscene__st jscene__st--ok jscene__result"><?php echo $check; // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'Client record updated', 'novidea-blocks' ); ?></span>
				</p>
				<?php
				break;

			case 'quotes':
				$quotes = array(
					array( __( 'Insurer A', 'novidea-blocks' ), 'Best Plus', 8359 ),
					array( __( 'Insurer B', 'novidea-blocks' ), 'Basic', 8912 ),
					array( __( 'Insurer C', 'novidea-blocks' ), 'Top Price', 9261 ),
				);
				?>
				<ul class="jscene__rows jscene__rows--quotes list-unstyled">
					<?php foreach ( $quotes as $i => $quote ) : ?>
						<li class="jscene__row<?php echo 0 === $i ? ' is-best' : ''; ?>" style="--i: <?php echo (int) $i; ?>">
							<span>
								<?php echo esc_html( $quote[0] ); ?> · <bdi><?php echo esc_html( $quote[1] ); ?></bdi>
								<?php if ( 0 === $i ) : ?>
									<span class="jscene__pill jscene__flag"><?php esc_html_e( 'Best value', 'novidea-blocks' ); ?></span>
								<?php endif; ?>
							</span>
							<span class="jscene__status">
								<span class="jscene__st jscene__skeleton" aria-hidden="true"></span>
								<?php /* translators: %s: an annual premium, already formatted (8,359). */ ?>
								<span class="jscene__st jscene__price"><?php echo esc_html( sprintf( __( '%s ₪', 'novidea-blocks' ), number_format_i18n( $quote[2] ) ) ); ?></span>
							</span>
						</li>
					<?php endforeach; ?>
				</ul>
				<?php
				break;

			case 'issued':
				// Issuing as a workflow, top to bottom (owner, 30/12/2026; Cal.com "workflows" pattern): the policy
				// is generated, signed, then sent to the policyholder. Each node opens in turn and gets a tick; the
				// line between nodes draws itself. The node titles and the "sent" line are the text screen readers get.
				$done = '<span class="jscene__done" aria-hidden="true">' . novidea_ui_icon( 'check' ) . '</span>';
				?>
				<ol class="jscene__flow">
					<li class="jscene__node" style="--i: 0">
						<p class="jscene__node-head"><span class="jscene__chip"><?php echo novidea_ui_icon( 'file' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span><?php esc_html_e( 'Issue the policy', 'novidea-blocks' ); ?><?php echo $done; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
						<div class="jscene__node-body jscene__doc" aria-hidden="true">
							<span class="jscene__doc-title"><?php esc_html_e( 'Insurance policy', 'novidea-blocks' ); ?></span>
							<span class="jscene__doc-line" style="--w: 88%"></span>
							<span class="jscene__doc-line" style="--w: 62%"></span>
						</div>
					</li>
					<li class="jscene__node" style="--i: 1">
						<p class="jscene__node-head"><span class="jscene__chip"><?php echo novidea_ui_icon( 'pen' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span><?php esc_html_e( 'Digital signature', 'novidea-blocks' ); ?><?php echo $done; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
						<div class="jscene__node-body jscene__signed" aria-hidden="true">
							<svg class="jscene__sign" viewBox="0 0 120 36" width="80" height="24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path pathLength="1" d="M6 26c8-18 16-20 14-8s-8 13-4 4 13-12 14-4 5 7 10 0 9-6 10 2 8 5 14-2 14-6 20 0 18 5 32-4"/></svg>
							<span class="jscene__muted"><?php esc_html_e( 'Signed', 'novidea-blocks' ); ?> · <bdi>10:42</bdi></span>
						</div>
					</li>
					<li class="jscene__node" style="--i: 2">
						<p class="jscene__node-head"><span class="jscene__chip"><?php echo novidea_ui_icon( 'mail' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span><?php esc_html_e( 'Send to the policyholder', 'novidea-blocks' ); ?><?php echo $done; // phpcs:ignore WordPress.Security.EscapeOutput ?></p>
						<div class="jscene__node-body jscene__email">
							<span class="jscene__email-row" aria-hidden="true">
								<span class="jscene__subject"><?php esc_html_e( 'Your policy is ready', 'novidea-blocks' ); ?></span>
								<bdi class="jscene__attach" dir="ltr">policy.pdf</bdi>
							</span>
							<span class="jscene__result jscene__sent"><?php echo $check; // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'Sent to the policyholder', 'novidea-blocks' ); ?></span>
						</div>
					</li>
				</ol>
				<?php
				break;

			case 'ai-data':
				// AI on /ai, step 1: the client record with the records it connects to (owner, 31/12/2026). Same client
				// and portfolio as the Novi Assistant demo below it (Noa Barak, 5 policies, 3 pension products).
				$links = array(
					array( 'file', __( 'Insurance policies (5)', 'novidea-blocks' ), __( 'Car, home, health, life', 'novidea-blocks' ) ),
					array( 'link', __( 'Pension and savings (3)', 'novidea-blocks' ), __( 'Pension, study fund, provident fund', 'novidea-blocks' ) ),
					array( 'user', __( 'Family', 'novidea-blocks' ), __( 'Spouse, 2 children', 'novidea-blocks' ) ),
					array( 'calendar', __( 'Recent activity', 'novidea-blocks' ), __( 'Service call, last week', 'novidea-blocks' ) ),
					array( 'filter', __( 'Similar clients', 'novidea-blocks' ), __( 'Same profile and cover', 'novidea-blocks' ) ),
				);
				?>
				<div class="jscene__plate">
					<p class="jscene__node-head"><span class="jscene__chip"><?php echo novidea_ui_icon( 'user' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span><?php esc_html_e( 'Client record: Noa Barak', 'novidea-blocks' ); ?></p>
					<div class="jscene__surface">
						<ul class="jscene__links list-unstyled">
							<?php foreach ( $links as $i => $link ) : ?>
								<li style="--i: <?php echo (int) $i; ?>">
									<span class="jscene__chip"><?php echo novidea_ui_icon( $link[0] ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
									<span class="jscene__name"><?php echo esc_html( $link[1] ); ?> <span class="jscene__muted"><?php echo esc_html( $link[2] ); ?></span></span>
									<span class="jscene__done" aria-hidden="true"><?php echo novidea_ui_icon( 'check' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
								</li>
							<?php endforeach; ?>
						</ul>
						<p class="jscene__sources"><?php esc_html_e( 'Sources: client record, Har HaBituach, the pension clearing house', 'novidea-blocks' ); ?></p>
					</div>
				</div>
				<p class="jscene__result jscene__ai-ready"><?php echo $check; // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'The full picture of the client', 'novidea-blocks' ); ?></p>
				<?php
				break;

			case 'ai-ask':
				// Step 2: the demo's question is typed and sent, then Novi reads the profile, one part after another
				// (owner, 31/12/2026: asking and reading are one step).
				$question = __( 'What do you recommend for Noa\'s portfolio?', 'novidea-blocks' );
				$parts    = array(
					__( 'Profile', 'novidea-blocks' ),
					__( 'Policies', 'novidea-blocks' ),
					__( 'Pension', 'novidea-blocks' ),
					__( 'Family', 'novidea-blocks' ),
					__( 'Activity', 'novidea-blocks' ),
				);
				?>
				<div class="jscene__plate jscene__chat">
					<p class="jscene__node-head"><span class="jscene__chip"><?php echo novidea_ui_icon( 'spark' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span><bdi>Novi Assistant</bdi></p>
					<div class="jscene__surface jscene__thread">
						<p class="jscene__bubble jscene__bubble--me"><?php echo esc_html( $question ); ?></p>
						<div class="jscene__reader">
							<p class="jscene__status jscene__status--read">
								<span class="jscene__st jscene__thinking" aria-hidden="true"><span class="jscene__dots"><i></i><i></i><i></i></span><?php esc_html_e( 'Novi is reading the profile', 'novidea-blocks' ); ?></span>
								<span class="jscene__st jscene__read-done"><?php echo $check; // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'Novi read the profile', 'novidea-blocks' ); ?></span>
							</p>
							<ul class="jscene__tags list-unstyled" aria-hidden="true">
								<?php foreach ( $parts as $i => $part ) : ?>
									<li style="--i: <?php echo (int) $i; ?>"><span class="jscene__done"><?php echo novidea_ui_icon( 'check' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span><?php echo esc_html( $part ); ?></li>
								<?php endforeach; ?>
							</ul>
						</div>
					</div>
					<p class="jscene__input" aria-hidden="true">
						<span class="jscene__field">
							<span class="jscene__placeholder"><?php esc_html_e( 'Ask Novi…', 'novidea-blocks' ); ?></span>
							<span class="jscene__typed"><?php echo esc_html( $question ); ?></span>
						</span>
						<span class="jscene__send"><?php echo novidea_ui_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
					</p>
				</div>
				<?php
				break;

			case 'ai-read':
				// Step 3: Novi reads the insurance objects one by one (the same objects as the copy on /ai).
				$objects = array(
					array( 'user', __( 'Client record', 'novidea-blocks' ) ),
					array( 'file', __( 'Policy', 'novidea-blocks' ) ),
					array( 'mail', __( 'Contact', 'novidea-blocks' ) ),
					array( 'link', __( 'Producer', 'novidea-blocks' ) ),
					array( 'user', __( 'Employer', 'novidea-blocks' ) ),
				);
				?>
				<ul class="jscene__objects list-unstyled">
					<?php foreach ( $objects as $i => $object ) : ?>
						<li class="jscene__obj" style="--i: <?php echo (int) $i; ?>">
							<span class="jscene__chip"><?php echo novidea_ui_icon( $object[0] ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
							<?php echo esc_html( $object[1] ); ?>
							<span class="jscene__done" aria-hidden="true"><?php echo novidea_ui_icon( 'check' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span>
						</li>
					<?php endforeach; ?>
				</ul>
				<p class="jscene__status jscene__status--line">
					<span class="jscene__st jscene__thinking" aria-hidden="true"><span class="jscene__dots"><i></i><i></i><i></i></span><?php esc_html_e( 'Novi is reading the client record', 'novidea-blocks' ); ?></span>
					<span class="jscene__st jscene__st--ok jscene__result"><?php echo $check; // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'The full insurance context', 'novidea-blocks' ); ?></span>
				</p>
				<?php
				break;

			case 'ai-answer':
				// Step 3: the answer as points to check, from the demo (owner, 31/12/2026), each with its next action,
				// then a free-text insight that helps the agent sell. The question is in step 2, so it isn't repeated.
				$points = array(
					array( __( 'Double cover for surgery', 'novidea-blocks' ), __( 'Surgery in Israel is covered by two health policies', 'novidea-blocks' ), __( 'Check cancelling', 'novidea-blocks' ) ),
					array( __( 'No long-term care insurance', 'novidea-blocks' ), __( 'Worth offering the client private long-term care cover', 'novidea-blocks' ), __( 'Offer insurance', 'novidea-blocks' ) ),
				);
				?>
				<div class="jscene__plate jscene__chat">
					<p class="jscene__node-head"><span class="jscene__chip"><?php echo novidea_ui_icon( 'spark' ); // phpcs:ignore WordPress.Security.EscapeOutput ?></span><bdi>Novi Assistant</bdi></p>
					<div class="jscene__surface jscene__thread">
						<div class="jscene__bubble jscene__bubble--ai">
							<p><?php esc_html_e( 'I found 4 points to check', 'novidea-blocks' ); ?></p>
							<ul class="jscene__points list-unstyled">
								<?php foreach ( $points as $i => $point ) : ?>
									<li style="--i: <?php echo (int) $i; ?>">
										<span class="jscene__point-title"><?php echo esc_html( $point[0] ); ?></span>
										<span class="jscene__pill jscene__action"><?php echo esc_html( $point[2] ); ?></span>
										<span class="jscene__point-text"><?php echo esc_html( $point[1] ); ?></span>
									</li>
								<?php endforeach; ?>
							</ul>
							<div class="jscene__insight">
								<p class="jscene__insight-head"><?php echo novidea_ui_icon( 'spark' ); // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'Insights for the agent', 'novidea-blocks' ); ?></p>
								<p class="jscene__tip" style="--i: 0"><?php esc_html_e( 'Noa\'s home insurance renews soon: a good moment to raise both points in one call.', 'novidea-blocks' ); ?></p>
							</div>
						</div>
					</div>
				</div>
				<p class="jscene__result jscene__ai-done"><?php echo $check; // phpcs:ignore WordPress.Security.EscapeOutput ?><?php esc_html_e( 'The answer is based on the data in the system', 'novidea-blocks' ); ?></p>
				<?php
				break;
		}
		return (string) ob_get_clean();
	}
}

$anchor     = novidea_anchor( $attributes['anchor'] ?? '' );
$title      = trim( (string) ( $attributes['title'] ?? '' ) );
$subtitle   = trim( (string) ( $attributes['subtitle'] ?? '' ) );
$intro      = trim( (string) ( $attributes['intro'] ?? '' ) );
$heading_id = $anchor ? "{$anchor}-title" : null;
$sub_tag    = $title ? 'h3' : 'h2';
$uid        = wp_unique_id( 'nv-journey-' );
$scenes     = novidea_journey_scenes();
$steps      = array();
foreach ( is_array( $attributes['steps'] ?? null ) ? $attributes['steps'] : array() as $i => $step ) {
	$label = is_array( $step ) ? trim( (string) ( $step['label'] ?? '' ) ) : '';
	if ( '' === $label ) {
		continue;
	}
	$scene   = (string) ( $step['scene'] ?? '' );
	$steps[] = array(
		'label' => $label,
		// A step without a valid scene gets the sketch's scene for its position.
		'scene' => in_array( $scene, $scenes, true ) ? $scene : $scenes[ min( count( $steps ), count( $scenes ) - 1 ) ],
	);
}
if ( ! $steps ) {
	return;
}

wp_enqueue_script( 'novidea-journey' );

printf(
	'<section%s>',
	novidea_attrs( // phpcs:ignore WordPress.Security.EscapeOutput -- escaped by novidea_attrs().
		array(
			'id'              => $anchor ? $anchor : null,
			'tabindex'        => $anchor ? '-1' : null,
			'class'           => 'section nv-journey surface-' . novidea_surface( $attributes['surface'] ?? '' ),
			'aria-labelledby' => $title ? $heading_id : null,
		)
	)
);
?>
	<div class="container">
		<div class="journey" data-nv-journey style="--journey-steps: <?php echo (int) count( $steps ); ?>">
			<div class="journey__pin">
				<?php // The title is inside the pinned part, so it stays in view while the steps change. ?>
				<?php if ( $title ) : ?>
					<h2<?php echo $heading_id ? ' id="' . esc_attr( $heading_id ) . '"' : ''; ?> class="title-accent nv-journey__title"><?php echo esc_html( $title ); ?></h2>
				<?php endif; ?>
				<div class="journey__text">
					<?php if ( $subtitle ) : ?>
						<<?php echo $sub_tag; // phpcs:ignore WordPress.Security.EscapeOutput -- h2 or h3. ?> class="h4 journey__subtitle"><?php echo esc_html( $subtitle ); ?></<?php echo $sub_tag; // phpcs:ignore WordPress.Security.EscapeOutput ?>>
					<?php endif; ?>
					<?php if ( $intro ) : ?>
						<p class="journey__intro"><?php echo esc_html( $intro ); ?></p>
					<?php endif; ?>
					<ol class="journey__steps list-unstyled" aria-label="<?php esc_attr_e( 'Process steps', 'novidea-blocks' ); ?>">
						<?php foreach ( $steps as $i => $step ) : ?>
							<li>
								<button type="button" class="journey__step" data-step="<?php echo (int) $i; ?>" aria-controls="<?php echo esc_attr( "{$uid}-{$i}" ); ?>"<?php echo 0 === $i ? ' aria-current="step"' : ''; ?>>
									<span class="journey__num" aria-hidden="true"><?php echo esc_html( number_format_i18n( $i + 1 ) ); ?></span>
									<span><?php echo esc_html( $step['label'] ); ?></span>
								</button>
							</li>
						<?php endforeach; ?>
					</ol>
				</div>
				<div class="journey__stage">
					<?php foreach ( $steps as $i => $step ) : ?>
						<div class="journey__window<?php echo 0 === $i ? ' is-active' : ''; ?>" id="<?php echo esc_attr( "{$uid}-{$i}" ); ?>" role="group" aria-label="<?php echo esc_attr( $step['label'] ); ?>" data-window="<?php echo (int) $i; ?>">
							<div class="journey__bar">
								<span><?php echo esc_html( $step['label'] ); ?></span>
								<span class="journey__dots" aria-hidden="true"><span></span><span></span><span></span></span>
							</div>
							<div class="journey__scene jscene jscene--<?php echo esc_attr( $step['scene'] ); ?>">
								<?php echo novidea_journey_scene( $step['scene'] ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped inside. ?>
							</div>
						</div>
					<?php endforeach; ?>
				</div>
			</div>
			<div class="journey__track" aria-hidden="true"></div>
		</div>
	</div>
</section>
