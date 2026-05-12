<?php
/**
 * Multilingual Integration - Translation Filter
 *
 * Applies translations to frontend localized data
 * before it reaches the React consent banner.
 *
 * Supports both Polylang (pll__) and WPML
 * (wpml_translate_single_string). This covers default
 * string values that may not be saved in the database
 * and therefore would be missed by WPML's admin-text
 * get_option() interception alone.
 *
 * @package SureCookie\Inc\Integrations\Multilingual
 * @since 0.0.1-beta.1
 */

namespace SureCookie\Inc\Integrations\Multilingual;

use SureCookie\Inc\Traits\GetInstance;

if ( ! defined( 'ABSPATH' ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Translation_Filter class.
 *
 * @since 0.0.1-beta.1
 */
class Translation_Filter {
	use GetInstance;

	/**
	 * WPML/Polylang string context — must match String_Registration.
	 */
	private const STRING_CONTEXT = 'SureCookie';

	/**
	 * Constructor.
	 *
	 * @since 0.0.1-beta.1
	 */
	private function __construct() {
		add_filter( 'surecookie_frontend_localize_data', [ $this, 'translate_frontend_data' ] );
	}

	/**
	 * Apply translations to frontend localized data.
	 *
	 * @param array<string, mixed> $data Frontend localized data.
	 * @return array<string, mixed> Translated data.
	 * @since 0.0.1-beta.1
	 */
	public function translate_frontend_data( array $data ): array {
		if ( ! Init::is_polylang_active() && ! Init::is_wpml_active() ) {
			return $data;
		}

		$data = $this->translate_settings( $data );
		return $this->translate_categories( $data );
	}

	/**
	 * Translate setting string values.
	 *
	 * @param array<string, mixed> $data Frontend data.
	 * @return array<string, mixed>
	 * @since 0.0.1-beta.1
	 */
	private function translate_settings( array $data ): array {
		foreach ( Init::TRANSLATABLE_KEYS as $key ) {
			if ( empty( $data[ $key ] ) || ! is_string( $data[ $key ] ) ) {
				continue;
			}

			$is_multiline = $key === 'message_description';
			$data[ $key ] = $this->translate_string( $data[ $key ], 'surecookie_' . $key, $is_multiline );
		}

		return $data;
	}

	/**
	 * Translate cookie category names and descriptions.
	 *
	 * @param array<string, mixed> $data Frontend data.
	 * @return array<string, mixed>
	 * @since 0.0.1-beta.1
	 */
	private function translate_categories( array $data ): array {
		if ( empty( $data['cookie_categories'] ) || ! is_array( $data['cookie_categories'] ) ) {
			return $data;
		}

		foreach ( $data['cookie_categories'] as $key => $category ) {
			if ( ! is_array( $category ) ) {
				continue;
			}

			$cat_id = sanitize_key( $category['id'] ?? $key );

			if ( ! empty( $category['name'] ) && is_string( $category['name'] ) ) {
				$data['cookie_categories'][ $key ]['name'] = $this->translate_string(
					$category['name'],
					'surecookie_cat_' . $cat_id . '_name'
				);
			}

			if ( ! empty( $category['description'] ) && is_string( $category['description'] ) ) {
				$data['cookie_categories'][ $key ]['description'] = $this->translate_string(
					$category['description'],
					'surecookie_cat_' . $cat_id . '_description',
					true
				);
			}
		}

		return $data;
	}

	/**
	 * Translate a single string using whichever plugin is active.
	 *
	 * Polylang uses pll__() keyed by the original string value.
	 * WPML uses the wpml_translate_single_string filter keyed by context + name.
	 *
	 * @param string $value       Original string value.
	 * @param string $name        String name used during registration (surecookie_*).
	 * @param bool   $is_multiline Whether the string may contain HTML.
	 * @return string Translated string, sanitized appropriately.
	 * @since 1.0.0
	 */
	private function translate_string( string $value, string $name, bool $is_multiline = false ): string {
		$translated = $value;

		if ( Init::is_polylang_active() ) {
			$translated = pll__( $value );
		} elseif ( Init::is_wpml_active() ) {
			$translated = (string) apply_filters( 'wpml_translate_single_string', $value, self::STRING_CONTEXT, $name );
		}

		return $is_multiline
			? wp_kses_post( $translated )
			: sanitize_text_field( $translated );
	}
}
