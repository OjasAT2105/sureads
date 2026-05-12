<?php
/**
 * Tests for SureCookie\Inc\Functions\Cache
 *
 * Uses PHP Reflection to access the private sanitize_filename() method directly,
 * avoiding the need for WordPress filesystem globals (wp_upload_dir, wp_mkdir_p, etc.).
 *
 * @package SureCookie\Tests\Unit\Functions
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Functions\Cache;

/**
 * CacheTest
 */
class CacheTest extends TestCase {

	/**
	 * Reflection method for Cache::sanitize_filename() (private static).
	 *
	 * @var \ReflectionMethod
	 */
	private static \ReflectionMethod $sanitize_filename;

	/**
	 * Set up reflection access once for all tests in this class.
	 */
	public static function setUpBeforeClass(): void {
		$ref                    = new ReflectionClass( Cache::class );
		self::$sanitize_filename = $ref->getMethod( 'sanitize_filename' );
		self::$sanitize_filename->setAccessible( true );
	}

	/**
	 * Invoke Cache::sanitize_filename() via reflection.
	 *
	 * @param string $filename Input filename.
	 * @return string          Sanitized filename.
	 */
	private function sanitize( string $filename ): string {
		return (string) self::$sanitize_filename->invoke( null, $filename );
	}

	// -----------------------------------------------------------------------
	// Directory traversal stripping
	// -----------------------------------------------------------------------

	/**
	 * Classic ../ traversal is removed.
	 */
	public function test_strips_relative_parent_directory(): void {
		$this->assertSame( 'etc/passwd', $this->sanitize( '../etc/passwd' ) );
	}

	/**
	 * Multiple ../  segments are all removed.
	 */
	public function test_strips_multiple_traversal_segments(): void {
		$this->assertSame( 'etc/passwd', $this->sanitize( '../../../etc/passwd' ) );
	}

	/**
	 * Windows-style ..\\ traversal is removed.
	 */
	public function test_strips_windows_backslash_traversal(): void {
		$this->assertSame( 'windows/system32', $this->sanitize( '..\\windows/system32' ) );
	}

	/**
	 * Bare .. segments are removed.
	 */
	public function test_strips_bare_double_dot(): void {
		$this->assertSame( '', $this->sanitize( '..' ) );
	}

	// -----------------------------------------------------------------------
	// Null-byte stripping
	// -----------------------------------------------------------------------

	/**
	 * Null bytes are removed from the filename.
	 */
	public function test_strips_null_bytes(): void {
		$this->assertSame( 'foobar.txt', $this->sanitize( "foo\0bar.txt" ) );
	}

	/**
	 * Multiple null bytes in different positions are all removed.
	 */
	public function test_strips_multiple_null_bytes(): void {
		$this->assertSame( 'abc.php', $this->sanitize( "\0a\0b\0c\0.php" ) );
	}

	// -----------------------------------------------------------------------
	// Leading slash trimming
	// -----------------------------------------------------------------------

	/**
	 * A leading slash is trimmed from the sanitized filename.
	 */
	public function test_trims_leading_slash(): void {
		$this->assertSame( 'folder/file.txt', $this->sanitize( '/folder/file.txt' ) );
	}

	/**
	 * Multiple leading slashes are all trimmed.
	 */
	public function test_trims_multiple_leading_slashes(): void {
		$this->assertSame( 'folder/file.txt', $this->sanitize( '///folder/file.txt' ) );
	}

	// -----------------------------------------------------------------------
	// Safe filenames pass through unchanged
	// -----------------------------------------------------------------------

	/**
	 * A plain safe filename is returned as-is.
	 */
	public function test_safe_filename_unchanged(): void {
		$this->assertSame( 'cache/data.json', $this->sanitize( 'cache/data.json' ) );
	}

	/**
	 * A filename with nested subdirectories is returned as-is.
	 */
	public function test_nested_safe_path_unchanged(): void {
		$this->assertSame( 'a/b/c/file.css', $this->sanitize( 'a/b/c/file.css' ) );
	}

	/**
	 * An empty string input returns an empty string.
	 */
	public function test_empty_string_returns_empty(): void {
		$this->assertSame( '', $this->sanitize( '' ) );
	}

	// -----------------------------------------------------------------------
	// Combined attacks
	// -----------------------------------------------------------------------

	/**
	 * Combined null-byte + directory traversal attack is neutralised.
	 */
	public function test_combined_null_byte_and_traversal(): void {
		$result = $this->sanitize( "\0../secret.php" );
		$this->assertStringNotContainsString( '..', $result );
		$this->assertStringNotContainsString( "\0", $result );
	}
}
