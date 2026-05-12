<?php
/**
 * Polylang function stubs for PHPStan.
 *
 * These functions are provided by the Polylang plugin and are only
 * available at runtime when Polylang is active. Our code guards all
 * calls behind function_exists() checks.
 *
 * @package SureCookie
 */

if ( ! function_exists( 'pll_register_string' ) ) {
	/**
	 * Register a string for translation in Polylang.
	 *
	 * @param string $name      A unique name for the string.
	 * @param string $string    The string to register.
	 * @param string $group     Optional. The group the string belongs to. Default 'polylang'.
	 * @param bool   $multiline Optional. Whether the string is multiline. Default false.
	 * @return void
	 */
	function pll_register_string( string $name, string $string, string $group = 'polylang', bool $multiline = false ): void {}
}

if ( ! function_exists( 'pll__' ) ) {
	/**
	 * Translate a string previously registered with pll_register_string.
	 *
	 * @param string $string The string to translate.
	 * @return string The translated string.
	 */
	function pll__( string $string ): string {
		return $string;
	}
}
