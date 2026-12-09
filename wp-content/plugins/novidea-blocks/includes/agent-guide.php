<?php
/**
 * Animated agent: a decorative figure that peeks out of the hero's yellow panel and points at the
 * video of a text section (assets/js/agent-guide.js, assets/css/agent-guide.css). Desktop only.
 * Loaded only on pages with a hero or a text section. Switched on or off in
 * Appearance → Customize → "Novidea: animated agent".
 *
 * @package novidea-blocks
 */

defined( 'ABSPATH' ) || exit;

/**
 * Whether the animated agent is switched on (Customizer; filterable).
 */
function novidea_agent_guide_enabled(): bool {
	/**
	 * Filters whether the animated agent is shown.
	 *
	 * @param bool $enabled The Customizer setting.
	 */
	return (bool) apply_filters( 'novidea_agent_guide_enabled', (bool) get_option( 'novidea_agent_guide', true ) );
}

add_action(
	'wp_enqueue_scripts',
	static function (): void {
		if ( ! is_singular() || ! novidea_agent_guide_enabled() ) {
			return;
		}
		if ( ! has_block( 'novidea/hero' ) && ! has_block( 'novidea/text' ) ) {
			return;
		}

		wp_enqueue_style(
			'novidea-agent-guide',
			NOVIDEA_BLOCKS_URL . 'assets/css/agent-guide.css',
			array(),
			novidea_blocks_version( 'assets/css/agent-guide.css' ),
			'(min-width: 992px)'
		);
		wp_enqueue_script(
			'novidea-agent-guide',
			NOVIDEA_BLOCKS_URL . 'assets/js/agent-guide.js',
			array(),
			novidea_blocks_version( 'assets/js/agent-guide.js' ),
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
			'novidea_agent_guide',
			array(
				'title'    => __( 'Novidea: animated agent', 'novidea-blocks' ),
				'priority' => 160,
			)
		);
		$wp_customize->add_setting(
			'novidea_agent_guide',
			array(
				'type'              => 'option',
				'default'           => true,
				'capability'        => 'edit_theme_options',
				'sanitize_callback' => 'rest_sanitize_boolean',
			)
		);
		$wp_customize->add_control(
			'novidea_agent_guide',
			array(
				'type'        => 'checkbox',
				'section'     => 'novidea_agent_guide',
				'label'       => __( 'Show the animated agent', 'novidea-blocks' ),
				'description' => __( 'Desktop screens only. She peeks out from behind the yellow panel at the top of the page, and points at the video of a text section until it is played. Visitors who turn off animations see her standing still beside the video.', 'novidea-blocks' ),
			)
		);
	}
);
