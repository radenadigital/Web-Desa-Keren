<?php
/**
 * Footer global & pop-up WhatsApp tema WordPress Radena Desa.
 *
 * @package Radena_Desa
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$nama_desa = radena_opt( 'desa_nama' );
$desc_desa = radena_opt( 'desa_deskripsi' );
$socials   = radena_get_socials();
$wa_num    = preg_replace( '/[^0-9]/', '', (string) radena_opt( 'ticker_wa_number' ) );
if ( '' === $wa_num ) {
	$wa_num = '6285811391953';
}
$wa_display = radena_opt( 'ticker_hp_label' );
?>
</main>

<footer class="desa-footer">
  <div class="desa-footer-wave" aria-hidden="true">
    <svg viewBox="0 0 1440 48" preserveAspectRatio="none">
      <path d="M0,24 C240,48 480,0 720,24 C960,48 1200,0 1440,24 L1440,48 L0,48 Z" fill="currentColor"></path>
    </svg>
  </div>

  <div class="desa-container">
    <div class="desa-footer-grid">
      <div>
        <h2 class="desa-footer-brand"><?php echo esc_html( $nama_desa ); ?></h2>
        <?php if ( '' !== $desc_desa ) : ?>
          <p class="desa-footer-desc"><?php echo esc_html( $desc_desa ); ?></p>
        <?php endif; ?>
        <?php if ( ! empty( $socials ) ) : ?>
          <div class="desa-social-row" aria-label="<?php esc_attr_e( 'Kanal resmi desa', 'radena-desa' ); ?>">
            <?php foreach ( $socials as $sf ) : ?>
              <a href="<?php echo esc_url( $sf['url'] ); ?>"
                 target="_blank"
                 rel="noopener noreferrer"
                 class="desa-social-btn"
                 aria-label="<?php echo esc_attr( $sf['label'] ); ?>">
                <svg class="desa-ico" aria-hidden="true"><use href="#<?php echo esc_attr( $sf['icon'] ); ?>"></use></svg>
              </a>
            <?php endforeach; ?>
          </div>
        <?php endif; ?>
      </div>

      <div>
        <h3 class="desa-footer-heading"><?php esc_html_e( 'Tautan menu', 'radena-desa' ); ?></h3>
        <?php if ( has_nav_menu( 'footer-menu' ) ) : ?>
          <?php
          wp_nav_menu(
              array(
                  'theme_location' => 'footer-menu',
                  'container'      => false,
                  'menu_class'     => 'desa-footer-links',
                  'depth'          => 1,
              )
          );
          ?>
        <?php else : ?>
          <ul class="desa-footer-links">
            <li><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Beranda', 'radena-desa' ); ?></a></li>
            <li><a href="<?php echo esc_url( get_post_type_archive_link( 'galeri_desa' ) ); ?>"><?php esc_html_e( 'Proyek Desa', 'radena-desa' ); ?></a></li>
            <li><a href="<?php echo esc_url( get_post_type_archive_link( 'agenda_desa' ) ); ?>"><?php esc_html_e( 'Agenda Warga', 'radena-desa' ); ?></a></li>
          </ul>
        <?php endif; ?>
      </div>

      <div>
        <h3 class="desa-footer-heading"><?php esc_html_e( 'Layanan aspirasi', 'radena-desa' ); ?></h3>
        <p class="desa-footer-desc">
          <?php esc_html_e( 'Punya pertanyaan, usulan pembangunan, atau laporan warga? Sampaikan langsung kepada pemerintah desa.', 'radena-desa' ); ?>
        </p>
        <a href="mailto:<?php echo esc_attr( radena_opt( 'desa_email' ) ); ?>" class="desa-btn desa-btn-padi">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-send"></use></svg>
          <span><?php esc_html_e( 'Hubungi Kami', 'radena-desa' ); ?></span>
        </a>
      </div>
    </div>

    <div class="desa-footer-bottom">
      <p>&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php echo esc_html( $nama_desa ); ?>. <?php esc_html_e( 'Seluruh hak cipta dilindungi.', 'radena-desa' ); ?></p>
      <p>Powered By : Radena Digital</p>
    </div>
  </div>
</footer>

<button type="button" id="desa-backtop" class="desa-backtop" aria-label="<?php esc_attr_e( 'Kembali ke atas', 'radena-desa' ); ?>">
  <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-up"></use></svg>
</button>

<!-- Pop-up Menu WhatsApp Radena Digital -->
<div id="desa-wa-modal"
     class="desa-modal-backdrop"
     data-wa-number="<?php echo esc_attr( $wa_num ); ?>"
     role="dialog"
     aria-modal="true"
     aria-labelledby="desa-wa-title"
     hidden>
  <div class="desa-modal">
    <div class="desa-modal-head">
      <div class="desa-modal-brand">
        <span class="desa-wa-circle" aria-hidden="true">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-whatsapp"></use></svg>
        </span>
        <div>
          <h2 id="desa-wa-title" style="margin:0;font-family:var(--font-serif);font-size:1.18rem;font-weight:400;color:#fff;">
            <?php esc_html_e( 'Hubungi Radena Digital', 'radena-desa' ); ?>
          </h2>
          <p style="margin:0;font-size:0.82rem;color:var(--padi-soft);">
            WhatsApp Resmi: <?php echo esc_html( $wa_display ); ?>
          </p>
        </div>
      </div>
      <button type="button" id="desa-wa-close" class="desa-icon-btn" style="background:rgba(15,47,36,0.5);border-color:rgba(255,255,255,0.25);color:#fff;" aria-label="<?php esc_attr_e( 'Tutup jendela WhatsApp', 'radena-desa' ); ?>">
        <svg class="desa-ico" aria-hidden="true"><use href="#i-close"></use></svg>
      </button>
    </div>

    <div class="desa-modal-body">
      <div class="desa-form-grid">
        <div>
          <label for="desa-wa-nama" class="desa-label"><?php esc_html_e( 'Nama Anda (opsional)', 'radena-desa' ); ?></label>
          <input type="text" id="desa-wa-nama" class="desa-input" placeholder="<?php esc_attr_e( 'Misal: Bpk. Cecep', 'radena-desa' ); ?>">
        </div>
        <div>
          <label for="desa-wa-desa" class="desa-label"><?php esc_html_e( 'Asal Desa / Instansi (opsional)', 'radena-desa' ); ?></label>
          <input type="text" id="desa-wa-desa" class="desa-input" placeholder="<?php esc_attr_e( 'Misal: Desa Caringin', 'radena-desa' ); ?>">
        </div>
      </div>

      <span class="desa-label"><?php esc_html_e( 'Pilih topik kebutuhan:', 'radena-desa' ); ?></span>
      <div class="desa-topic-grid">
        <?php
        $topics = array(
            'Konsultasi Desain Website Desa',
            'Pesan Tema Website Desa Keren',
            'Pembuatan Website Baru',
            'Penyesuaian Fitur & Konten',
        );
        foreach ( $topics as $idx => $topik ) :
            ?>
          <button type="button"
                  class="desa-topic-btn <?php echo 0 === $idx ? 'is-active' : ''; ?>"
                  data-topic="<?php echo esc_attr( $topik ); ?>"
                  aria-pressed="<?php echo 0 === $idx ? 'true' : 'false'; ?>">
            <?php echo esc_html( $topik ); ?>
          </button>
        <?php endforeach; ?>
      </div>

      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <label for="desa-wa-pesan" class="desa-label" style="margin:0;"><?php esc_html_e( 'Format pesan WhatsApp:', 'radena-desa' ); ?></label>
          <button type="button" id="desa-wa-reset" style="background:none;border:0;color:var(--sawah);font-size:0.78rem;font-weight:700;cursor:pointer;padding:0;" hidden>
            <?php esc_html_e( 'Reset format bawaan', 'radena-desa' ); ?>
          </button>
        </div>
        <textarea id="desa-wa-pesan" rows="5" class="desa-textarea" style="background:var(--kabut);"></textarea>
      </div>

      <div class="desa-modal-actions">
        <a id="desa-wa-send" href="https://wa.me/<?php echo esc_attr( $wa_num ); ?>" target="_blank" rel="noopener noreferrer" class="desa-btn desa-btn-wa">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-whatsapp"></use></svg>
          <span><?php esc_html_e( 'Kirim Pesan via WhatsApp', 'radena-desa' ); ?></span>
        </a>
        <button type="button" id="desa-wa-copy" data-phone="085811391953" class="desa-btn desa-btn-outline">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-copy"></use></svg>
          <span><?php esc_html_e( 'Salin Nomor', 'radena-desa' ); ?></span>
        </button>
      </div>
    </div>
  </div>
</div>

<?php wp_footer(); ?>
</body>
</html>
