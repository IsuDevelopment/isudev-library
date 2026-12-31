<?php
/**
 * Where the library's blocks are used on this site, for the admin panel.
 *
 * Disabling a block empties every place that uses it, so the panel names those
 * places first. Counted on request, never stored: it can never be out of date.
 *
 * @package IsuDevLibrary
 */

declare( strict_types = 1 );

namespace IsuDevLibrary\Usage;

defined( 'ABSPATH' ) || exit;

/**
 * Names of this library's blocks present in block markup, each once. Pure.
 *
 * @param string $content Block markup.
 * @return string[] e.g. [ 'isudev/bento-grid' ].
 */
function block_names( string $content ): array {
	\preg_match_all( '#<!-- wp:(isudev/[a-z][a-z0-9-]*)[\s/]#', $content, $matches );

	return \array_values( \array_unique( $matches[1] ) );
}

/**
 * Group places by the blocks they use. Pure.
 *
 * @param array $places List of `content`, `title`, `type`, `url`.
 * @return array Block name => list of `title`, `type`, `url`.
 */
function group_by_block( array $places ): array {
	$usage = array();

	foreach ( $places as $place ) {
		foreach ( block_names( (string) $place['content'] ) as $name ) {
			$usage[ $name ][] = array(
				'title' => $place['title'],
				'type'  => $place['type'],
				'url'   => $place['url'],
			);
		}
	}

	return $usage;
}

/*
 * WordPress adapters. Everything below may call WordPress functions.
 */

/**
 * Hook registration.
 *
 * @return void
 */
function boot(): void {
	\add_action( 'rest_api_init', __NAMESPACE__ . '\\register_routes' );
}

/**
 * Register GET /usage.
 *
 * @return void
 */
function register_routes(): void {
	\register_rest_route(
		'isudev-library/v1',
		'/usage',
		array(
			'methods'             => \WP_REST_Server::READABLE,
			'callback'            => __NAMESPACE__ . '\\rest_get',
			'permission_callback' => '\\IsuDevLibrary\\REST\\permission_check',
		)
	);
}

/**
 * GET /usage
 *
 * @return \WP_REST_Response
 */
function rest_get(): \WP_REST_Response {
	return new \WP_REST_Response( array( 'usage' => (object) group_by_block( \array_merge( saved_places(), theme_places(), widget_places() ) ) ), 200 );
}

/**
 * Posts, pages, patterns, templates and any other saved content with a library block.
 *
 * @return array
 */
function saved_places(): array {
	global $wpdb;

	// phpcs:ignore WordPress.DB.DirectDatabaseQuery -- WP_Query cannot match block markup, and the answer must be current.
	$rows   = $wpdb->get_results(
		$wpdb->prepare(
			"SELECT ID, post_title, post_name, post_type, post_content FROM {$wpdb->posts}
			WHERE post_content LIKE %s AND post_type <> 'revision'
			AND post_status IN ( 'publish', 'future', 'draft', 'pending', 'private' )
			ORDER BY post_title",
			'%' . $wpdb->esc_like( '<!-- wp:isudev/' ) . '%'
		)
	);
	$places = array();

	foreach ( (array) $rows as $row ) {
		$type  = \get_post_type_object( $row->post_type );
		$title = '' !== $row->post_title ? $row->post_title : $row->post_name;

		$places[] = array(
			'content' => $row->post_content,
			'title'   => '' !== $title ? \wp_strip_all_tags( $title ) : '#' . $row->ID,
			'type'    => $type ? (string) $type->labels->singular_name : $row->post_type,
			'url'     => (string) \get_edit_post_link( (int) $row->ID, 'raw' ),
		);
	}

	return $places;
}

/**
 * Block-theme templates and parts that still come from the theme's files; edited ones are posts.
 *
 * @return array
 */
function theme_places(): array {
	$places = array();

	foreach ( array( 'wp_template', 'wp_template_part' ) as $type ) {
		foreach ( \get_block_templates( array(), $type ) as $template ) {
			if ( null !== $template->wp_id ) {
				continue;
			}

			$object   = \get_post_type_object( $type );
			$places[] = array(
				'content' => (string) $template->content,
				'title'   => \wp_strip_all_tags( (string) $template->title ),
				'type'    => $object ? (string) $object->labels->singular_name : $type,
				'url'     => \admin_url( 'site-editor.php?canvas=edit&postType=' . $type . '&postId=' . \rawurlencode( (string) $template->id ) ),
			);
		}
	}

	return $places;
}

/**
 * Block widgets, one place for all of them.
 *
 * @return array
 */
function widget_places(): array {
	$content = '';

	foreach ( (array) \get_option( 'widget_block', array() ) as $widget ) {
		$content .= \is_array( $widget ) && \is_string( $widget['content'] ?? null ) ? $widget['content'] : '';
	}

	if ( '' === $content ) {
		return array();
	}

	$widgets = \__( 'Widgets', 'isudev-library' );

	return array(
		array(
			'content' => $content,
			'title'   => $widgets,
			'type'    => $widgets,
			'url'     => \admin_url( 'widgets.php' ),
		),
	);
}
