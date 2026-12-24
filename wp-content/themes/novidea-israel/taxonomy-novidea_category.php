<?php
/**
 * A blog category (/blog/category/<slug>): template-parts/blog-list.php, then the shared lead banner.
 *
 * @package novidea-israel
 */

defined( 'ABSPATH' ) || exit;

get_header();
get_template_part( 'template-parts/blog-list' );
novidea_lead_cta();
get_footer();
