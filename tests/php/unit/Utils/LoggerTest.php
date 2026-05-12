<?php
/**
 * Tests for SureCookie\Inc\Utils\Logger
 *
 * Validates the log-read, log-save, and log-cleanup operations against the
 * WordPress option stubs provided by tests/php/bootstrap.php.
 *
 * Note: get_option() / update_option() / delete_option() are stubbed; the
 * tests verify correct behaviour (method completes without errors, returns
 * the expected type, etc.) rather than actual persistence.
 *
 * @package SureCookie\Tests\Unit\Utils
 * @since   0.0.1
 */

use PHPUnit\Framework\TestCase;
use SureCookie\Inc\Utils\Logger;

/**
 * LoggerTest
 */
class LoggerTest extends TestCase {

	/**
	 * Logger instance under test.
	 *
	 * @var Logger
	 */
	private Logger $logger;

	/**
	 * Obtain the singleton logger before each test.
	 */
	protected function setUp(): void {
		$this->logger = Logger::get_instance();
	}

	// -----------------------------------------------------------------------
	// Logger::get_log()
	// -----------------------------------------------------------------------

	/**
	 * get_log() always returns an array.
	 */
	public function test_get_log_returns_array(): void {
		$this->assertIsArray( $this->logger->get_log() );
	}

	/**
	 * get_log() returns an empty array when no logs are saved (stub default).
	 */
	public function test_get_log_returns_empty_array_by_default(): void {
		$logs = $this->logger->get_log();
		$this->assertEmpty( $logs );
	}

	// -----------------------------------------------------------------------
	// Logger::save_log()
	// -----------------------------------------------------------------------

	/**
	 * save_log() completes without throwing an exception.
	 */
	public function test_save_log_does_not_throw(): void {
		$this->expectNotToPerformAssertions();
		$this->logger->save_log( 'Test log message' );
	}

	/**
	 * save_log() accepts an empty string without error.
	 */
	public function test_save_log_accepts_empty_string(): void {
		$this->expectNotToPerformAssertions();
		$this->logger->save_log( '' );
	}

	/**
	 * save_log() returns void (no return value).
	 */
	public function test_save_log_returns_void(): void {
		$result = $this->logger->save_log( 'message' );
		$this->assertNull( $result );
	}

	// -----------------------------------------------------------------------
	// Logger::cleanup_logs()
	// -----------------------------------------------------------------------

	/**
	 * cleanup_logs() completes without throwing an exception.
	 */
	public function test_cleanup_logs_does_not_throw(): void {
		$this->expectNotToPerformAssertions();
		$this->logger->cleanup_logs();
	}

	/**
	 * cleanup_logs() returns void (no return value).
	 */
	public function test_cleanup_logs_returns_void(): void {
		$result = $this->logger->cleanup_logs();
		$this->assertNull( $result );
	}

	// -----------------------------------------------------------------------
	// Logger::log() — development mode is off in test env
	// -----------------------------------------------------------------------

	/**
	 * log() with type 'log' does not throw when development mode is off.
	 */
	public function test_log_does_not_throw_in_non_dev_mode(): void {
		$this->expectNotToPerformAssertions();
		$this->logger->log( 'A test message', 'log' );
	}

	/**
	 * log() with type 'error' does not throw when development mode is off.
	 */
	public function test_log_error_does_not_throw_in_non_dev_mode(): void {
		$this->expectNotToPerformAssertions();
		$this->logger->log( 'An error message', 'error' );
	}

	/**
	 * log() with type 'warning' does not throw when development mode is off.
	 */
	public function test_log_warning_does_not_throw_in_non_dev_mode(): void {
		$this->expectNotToPerformAssertions();
		$this->logger->log( 'A warning message', 'warning' );
	}

	/**
	 * log() returns void.
	 */
	public function test_log_returns_void(): void {
		$result = $this->logger->log( 'Hello', 'log' );
		$this->assertNull( $result );
	}

	// -----------------------------------------------------------------------
	// Singleton
	// -----------------------------------------------------------------------

	/**
	 * get_instance() always returns the same object.
	 */
	public function test_get_instance_returns_same_object(): void {
		$instance1 = Logger::get_instance();
		$instance2 = Logger::get_instance();
		$this->assertSame( $instance1, $instance2 );
	}

	/**
	 * get_instance() returns a Logger instance.
	 */
	public function test_get_instance_returns_logger_instance(): void {
		$this->assertInstanceOf( Logger::class, Logger::get_instance() );
	}
}
