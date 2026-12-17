<?php
/**
 * Plugin Name: Te Ngutu Kura Version 4
 * Description: Spell checking in New Zealand English with te reo Māori. Finds missing macrons, US spellings and typos in the block editor and the Classic editor, and scans the whole site. Settings → Te Ngutu Kura holds the site dictionary.
 * Version:     1.0.0
 * Requires at least: 6.0
 * Requires PHP: 7.4
 * Author:      Karaitiana Taiuru
 * Author URI:  https://www.taiuru.co.nz/
 * License:     GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: te-ngutu-kura-version-4
 *
 * The English dictionary is the en_AU Hunspell dictionary (SCOWL, MIT and BSD licences),
 * which uses the same spellings as New Zealand English. Te reo Māori and NZ words are added on top.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class Taiuru_NZ_Spellcheck {

	const VERSION = '1.0.0';
	const OPTION  = 'nzsc_site_words';

	public static function init() {
		add_action( 'add_meta_boxes', array( __CLASS__, 'add_meta_box' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'assets' ) );
		add_action( 'admin_menu', array( __CLASS__, 'menus' ) );
		add_action( 'admin_init', array( __CLASS__, 'register_settings' ) );
		add_action( 'wp_ajax_nzsc_add_word', array( __CLASS__, 'ajax_add_word' ) );
		add_filter( 'tiny_mce_before_init', array( __CLASS__, 'tinymce' ) );
		add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), array( __CLASS__, 'action_links' ) );
	}

	/* ---------- Site dictionary ---------- */

	public static function words() {
		$w = get_option( self::OPTION, array() );
		return is_array( $w ) ? array_values( $w ) : array();
	}

	private static function clean_word( $w ) {
		$w = trim( wp_strip_all_tags( (string) $w ) );
		if ( '' === $w || mb_strlen( $w ) > 60 || ! preg_match( "/^[\p{L}\p{M}][\p{L}\p{M}'’-]*$/u", $w ) ) {
			return '';
		}
		return $w;
	}

	public static function sanitize_words( $in ) {
		$lines = is_array( $in ) ? $in : preg_split( '/[\r\n,]+/', (string) $in );
		$out   = array();
		foreach ( $lines as $l ) {
			$w = self::clean_word( $l );
			if ( $w ) {
				$out[ $w ] = $w;
			}
		}
		$out = array_values( $out );
		natcasesort( $out );
		return array_values( $out );
	}

	public static function register_settings() {
		register_setting( 'nzsc', self::OPTION, array( 'sanitize_callback' => array( __CLASS__, 'sanitize_words' ) ) );
	}

	public static function ajax_add_word() {
		check_ajax_referer( 'nzsc', 'nonce' );
		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( 'You don’t have permission to change the dictionary.', 403 );
		}
		$w = self::clean_word( isset( $_POST['word'] ) ? sanitize_text_field( wp_unslash( $_POST['word'] ) ) : '' );
		if ( ! $w ) {
			wp_send_json_error( 'That word can’t be added.' );
		}
		$words   = self::words();
		$words[] = $w;
		update_option( self::OPTION, self::sanitize_words( $words ), false );
		wp_send_json_success( $w );
	}

	/* ---------- Admin screens ---------- */

	public static function menus() {
		add_options_page( 'Te Ngutu Kura', 'Te Ngutu Kura', 'manage_options', 'nzsc-settings', array( __CLASS__, 'settings_page' ) );
		add_management_page( 'Spell check site', 'Spell check site', 'edit_posts', 'nzsc-scan', array( __CLASS__, 'scan_page' ) );
	}

	public static function action_links( $links ) {
		array_unshift(
			$links,
			'<a href="' . esc_url( admin_url( 'options-general.php?page=nzsc-settings' ) ) . '">Dictionary</a>',
			'<a href="' . esc_url( admin_url( 'tools.php?page=nzsc-scan' ) ) . '">Scan site</a>'
		);
		return $links;
	}

	public static function settings_page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		?>
		<div class="wrap">
			<h1>Te Ngutu Kura Version 4</h1>
			<p>Words in the site dictionary are never flagged. Use it for names, organisations, places and te reo Māori words the checker doesn’t know. One word per line. Words added with “Add to dictionary” appear here too.</p>
			<form method="post" action="options.php">
				<?php settings_fields( 'nzsc' ); ?>
				<textarea name="<?php echo esc_attr( self::OPTION ); ?>" rows="20" class="large-text code" spellcheck="false"><?php echo esc_textarea( implode( "\n", self::words() ) ); ?></textarea>
				<?php submit_button( 'Save dictionary' ); ?>
			</form>
			<p><a href="<?php echo esc_url( admin_url( 'tools.php?page=nzsc-scan' ) ); ?>">Scan the whole site</a></p>
		</div>
		<?php
	}

	public static function scan_page() {
		?>
		<div class="wrap nzsc-site">
			<h1>Spell check site</h1>
			<p>Checks every published post and page for missing macrons, US spellings and possible typos. Nothing is changed: open a page from the list to fix it with the “Spell check” box in the editor.</p>
			<p><button type="button" class="button button-primary nzsc-scan">Scan site</button> <span class="nzsc-status" aria-live="polite"></span></p>
			<div class="nzsc-results"></div>
		</div>
		<?php
	}

	public static function add_meta_box() {
		foreach ( array( 'post', 'page' ) as $pt ) {
			add_meta_box( 'nzsc', 'Te Ngutu Kura spell check', array( __CLASS__, 'render_meta_box' ), $pt, 'side', 'high', array( '__block_editor_compatible_meta_box' => true ) );
		}
	}

	public static function render_meta_box() {
		echo '<div class="nzsc-box"><p><button type="button" class="button nzsc-run">Check spelling</button></p><div class="nzsc-out" aria-live="polite"></div></div>';
	}

	/** Let the browser's own spell checker underline words in the visual editor too. */
	public static function tinymce( $init ) {
		$init['browser_spellcheck'] = true;
		return $init;
	}

	public static function assets( $hook ) {
		$screen  = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		$editing = in_array( $hook, array( 'post.php', 'post-new.php' ), true ) && $screen && in_array( $screen->post_type, array( 'post', 'page' ), true );
		$scan    = ( 'tools_page_nzsc-scan' === $hook );
		if ( ! $editing && ! $scan ) {
			return;
		}
		$url = plugin_dir_url( __FILE__ );
		wp_enqueue_script( 'nzsc', $url . 'assets/nzsc.js', array(), self::VERSION, true );
		wp_add_inline_script(
			'nzsc',
			'window.NZSC=' . wp_json_encode(
				array(
					'dictUrl'   => $url . 'dict/',
					'siteWords' => self::words(),
					'ajaxUrl'   => admin_url( 'admin-ajax.php' ),
					'nonce'     => wp_create_nonce( 'nzsc' ),
					'restUrl'   => esc_url_raw( rest_url() ),
					'restNonce' => wp_create_nonce( 'wp_rest' ),
					'adminUrl'  => admin_url(),
				)
			) . ';',
			'before'
		);
		wp_enqueue_style( 'nzsc', $url . 'assets/nzsc.css', array(), self::VERSION );
	}
}

Taiuru_NZ_Spellcheck::init();
