<?php
/**
 * Animated dog mascot (a Border Collie): a decorative figure that peeks out of the hero's yellow panel
 * and sits next to the video of a text section (assets/js/mascot.js, assets/css/mascot.css). Desktop only.
 * Loaded only on pages with a hero or a text section. Switched on or off in
 * Appearance → Customize → "Novidea: animated dog".
 *
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

/**
 * Whether the animated mascot is switched on (Customizer; filterable).
 */
function novidea_mascot_enabled(): bool {
	/**
	 * Filters whether the animated mascot is shown.
	 *
	 * @param bool $enabled The Customizer setting.
	 */
	return (bool) apply_filters( 'novidea_mascot_enabled', (bool) get_option( 'novidea_mascot', true ) );
}

add_action(
	'wp_enqueue_scripts',
	static function (): void {
		if ( ! is_singular() || ! novidea_mascot_enabled() ) {
			return;
		}
		if ( ! has_block( 'novidea/hero' ) && ! has_block( 'novidea/text' ) ) {
			return;
		}

		wp_enqueue_style(
			'novidea-mascot',
			NOVIDEA_BLOCKS_URL . 'assets/css/mascot.css',
			array(),
			novidea_blocks_version( 'assets/css/mascot.css' ),
			'(min-width: 992px)'
		);
		wp_enqueue_script(
			'novidea-mascot',
			NOVIDEA_BLOCKS_URL . 'assets/js/mascot.js',
			array(),
			novidea_blocks_version( 'assets/js/mascot.js' ),
			array(
				'strategy'  => 'defer',
				'in_footer' => true,
			)
		);
	}
);

add_action(
	'customize_register',
	static function ( WP_Customize_Manager $wp_customize ): void {
		$wp_customize->add_section(
			'novidea_mascot',
			array(
				'title'    => __( 'Novidea: animated dog', 'novidea-blocks' ),
				'priority' => 160,
			)
		);
		$wp_customize->add_setting(
			'novidea_mascot',
			array(
				'type'              => 'option',
				'default'           => true,
				'capability'        => 'edit_theme_options',
				'sanitize_callback' => 'rest_sanitize_boolean',
			)
		);
		$wp_customize->add_control(
			'novidea_mascot',
			array(
				'type'        => 'checkbox',
				'section'     => 'novidea_mascot',
				'label'       => __( 'Show the animated dog', 'novidea-blocks' ),
				'description' => __( 'Desktop screens only. The dog peeks out from behind the yellow panel at the top of the page, then runs in behind the video of a text section and sits next to it, watching along while it plays. Visitors who turn off animations see it sitting still beside the video.', 'novidea-blocks' ),
			)
		);
	}
);
