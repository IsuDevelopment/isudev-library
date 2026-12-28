<?php
/**
 * Checks for the pure markup helper of the core-video-autoplay extension.
 *
 * @package IsuDevLibrary
 */

declare( strict_types = 1 );

require_once dirname( __DIR__, 2 ) . '/includes/utils/icon.php';
require_once dirname( __DIR__, 2 ) . '/extensions/core-video-autoplay/hooks.php';

use function IsuDevLibrary\Extensions\CoreVideoAutoplay\add_button;
use function IsuDevLibrary\Extensions\CoreVideoAutoplay\button;

Checks::is(
	'video autoplay: button after the wrapped caption text',
	add_button( '<figure class="wp-block-video"><video src="a.mp4"></video><figcaption class="wp-element-caption">A <strong>b</strong> $1</figcaption></figure>', '<button></button>' ),
	'<figure class="wp-block-video"><video src="a.mp4"></video><figcaption class="wp-element-caption"><span class="isudev-video__caption">A <strong>b</strong> $1</span><button></button></figcaption></figure>'
);
Checks::is(
	'video autoplay: own bar without a caption',
	add_button( '<figure class="wp-block-video"><video src="a.mp4"></video></figure>', '<button></button>' ),
	'<figure class="wp-block-video"><video src="a.mp4"></video><div class="isudev-video__bar"><button></button></div></figure>'
);
Checks::is( 'video autoplay: unknown markup untouched', add_button( '<p>x</p>', '<button></button>' ), '<p>x</p>' );

$isudev_video_button = button();

Checks::true( 'video autoplay: starts labelled Play', false !== strpos( $isudev_video_button, 'aria-label="Play video"' ) );
Checks::true( 'video autoplay: carries the Pause label', false !== strpos( $isudev_video_button, 'data-label-pause="Pause video"' ) );
Checks::true( 'video autoplay: shared button class', false !== strpos( $isudev_video_button, 'class="isudev-slider__button isudev-video__button"' ) );
Checks::is( 'video autoplay: both icons', substr_count( $isudev_video_button, '<svg' ), 2 );
