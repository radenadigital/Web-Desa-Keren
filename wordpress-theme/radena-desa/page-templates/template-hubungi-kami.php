<?php
/**
 * Template Name: Hubungi Kami (Aspirasi Warga)
 *
 * @package Radena_Desa
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$form_feedback = array();

if ( isset( $_POST['radena_contact_submit'] ) ) {
	$nonce = isset( $_POST['radena_contact_nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['radena_contact_nonce'] ) ) : '';
	if ( ! wp_verify_nonce( $nonce, 'radena_contact_action' ) ) {
		$form_feedback = array(
			'type' => 'error',
			'text' => __( 'Validasi keamanan gagal. Silakan muat ulang halaman dan coba lagi.', 'radena-desa' ),
		);
	} else {
		$nama   = isset( $_POST['nama'] ) ? sanitize_text_field( wp_unslash( $_POST['nama'] ) ) : '';
		$email  = isset( $_POST['emailr'] ) ? sanitize_email( wp_unslash( $_POST['emailr'] ) ) : '';
		$subjek = isset( $_POST['subjek'] ) ? sanitize_text_field( wp_unslash( $_POST['subjek'] ) ) : '';
		$pesan  = isset( $_POST['pesan'] ) ? sanitize_textarea_field( wp_unslash( $_POST['pesan'] ) ) : '';

		if ( '' === $nama || ! is_email( $email ) || '' === $subjek || '' === $pesan ) {
			$form_feedback = array(
				'type' => 'error',
				'text' => __( 'Mohon lengkapi nama, email yang valid, subjek, dan isi pesan.', 'radena-desa' ),
			);
		} else {
			$to      = sanitize_email( radena_opt( 'desa_email' ) ?: get_option( 'admin_email' ) );
			$subject = '[' . radena_opt( 'desa_nama' ) . '] ' . $subjek;
			$body    = "Nama: {$nama}\nEmail: {$email}\n\nPesan:\n{$pesan}";
			$headers = array( 'Reply-To: ' . $nama . ' <' . $email . '>' );

			wp_mail( $to, $subject, $body, $headers );

			$form_feedback = array(
				'type' => 'success',
				/* translators: %s: nama pengirim */
				'text' => sprintf( __( 'Terima kasih, %s. Pesan dan aspirasi Anda telah kami catat.', 'radena-desa' ), $nama ),
			);
		}
	}
}

get_header();
?>

<div class="desa-inner-wrap">
  <div class="desa-container">
    <div class="desa-two-col">
      <div style="min-width:0;">
        <nav class="desa-breadcrumb" aria-label="<?php esc_attr_e( 'Navigasi jejak halaman', 'radena-desa' ); ?>">
          <ol>
            <li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Beranda', 'radena-desa' ); ?></a></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page"><?php the_title(); ?></li>
          </ol>
        </nav>

        <header class="desa-inner-header">
          <h1 class="desa-page-title"><?php the_title(); ?></h1>
          <div class="desa-meta-line">
            <span><svg class="desa-ico" aria-hidden="true"><use href="#i-mail"></use></svg> <?php esc_html_e( 'Layanan aspirasi & informasi warga desa', 'radena-desa' ); ?></span>
          </div>
        </header>

        <div style="padding:18px;border-radius:var(--radius-md);background:var(--kabut);border:1px solid var(--line);margin-bottom:24px;">
          <p style="margin:0 0 8px;font-weight:600;"><?php echo esc_html( radena_opt( 'desa_alamat' ) ); ?></p>
          <div class="desa-meta-line">
            <span><svg class="desa-ico" aria-hidden="true"><use href="#i-phone"></use></svg> <?php echo esc_html( radena_opt( 'desa_telp' ) ); ?></span>
            <span><svg class="desa-ico" aria-hidden="true"><use href="#i-mail"></use></svg> <?php echo esc_html( radena_opt( 'desa_email' ) ); ?></span>
          </div>
        </div>

        <?php if ( ! empty( $form_feedback ) ) : ?>
          <div class="desa-alert <?php echo 'error' === $form_feedback['type'] ? 'is-error' : ''; ?>" role="status">
            <?php echo esc_html( $form_feedback['text'] ); ?>
          </div>
        <?php endif; ?>

        <form method="post" action="" style="max-width:720px;">
          <?php wp_nonce_field( 'radena_contact_action', 'radena_contact_nonce' ); ?>

          <div class="desa-form-grid">
            <div>
              <label for="wp-nama" class="desa-label"><?php esc_html_e( 'Nama lengkap *', 'radena-desa' ); ?></label>
              <input type="text" id="wp-nama" name="nama" class="desa-input" required>
            </div>
            <div>
              <label for="wp-email" class="desa-label"><?php esc_html_e( 'Alamat email *', 'radena-desa' ); ?></label>
              <input type="email" id="wp-email" name="emailr" class="desa-input" required>
            </div>
          </div>

          <div style="margin-bottom:14px;">
            <label for="wp-subjek" class="desa-label"><?php esc_html_e( 'Subjek pesan *', 'radena-desa' ); ?></label>
            <input type="text" id="wp-subjek" name="subjek" class="desa-input" required>
          </div>

          <div style="margin-bottom:18px;">
            <label for="wp-pesan" class="desa-label"><?php esc_html_e( 'Isi pesan / aspirasi *', 'radena-desa' ); ?></label>
            <textarea id="wp-pesan" name="pesan" rows="6" class="desa-textarea" required></textarea>
          </div>

          <button type="submit" name="radena_contact_submit" class="desa-btn desa-btn-primary">
            <svg class="desa-ico" aria-hidden="true"><use href="#i-send"></use></svg>
            <span><?php esc_html_e( 'Kirim pesan', 'radena-desa' ); ?></span>
          </button>
        </form>
      </div>

      <?php get_sidebar(); ?>
    </div>
  </div>
</div>

<?php get_footer(); ?>
