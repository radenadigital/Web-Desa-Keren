<?php
$socialsFooter = desa_parse_socials(isset($identitas['facebook']) ? $identitas['facebook'] : '');
$qFootMenu = mysql_query("SELECT * FROM menu WHERE position='Bottom' AND id_parent='0' AND aktif='Ya' ORDER BY urutan ASC LIMIT 8");
$namaWeb = isset($identitas['nama_website']) && $identitas['nama_website'] !== ''
    ? $identitas['nama_website']
    : 'Portal Informasi Desa';
$descWeb = isset($identitas['meta_deskripsi']) ? $identitas['meta_deskripsi'] : '';
?>
<footer class="desa-footer">
  <div class="desa-footer-wave" aria-hidden="true">
    <svg viewBox="0 0 1440 48" preserveAspectRatio="none">
      <path d="M0,24 C240,48 480,0 720,24 C960,48 1200,0 1440,24 L1440,48 L0,48 Z" fill="currentColor"></path>
    </svg>
  </div>

  <div class="container">
    <div class="desa-footer-grid">
      <div class="desa-footer-col">
        <h2 class="desa-footer-brand"><?php echo desa_e($namaWeb); ?></h2>
        <?php if ($descWeb !== '') : ?>
          <p class="desa-footer-desc"><?php echo desa_e($descWeb); ?></p>
        <?php endif; ?>
        <?php if (!empty($socialsFooter)) : ?>
          <div class="desa-footer-social" aria-label="Kanal resmi desa">
            <?php foreach ($socialsFooter as $sf) : ?>
              <a href="<?php echo desa_e($sf['url']); ?>"
                 target="_blank"
                 rel="noopener noreferrer"
                 aria-label="<?php echo desa_e($sf['label']); ?>"
                 title="<?php echo desa_e($sf['label']); ?>">
                <svg class="desa-ico" aria-hidden="true"><use href="#<?php echo desa_e($sf['icon']); ?>"></use></svg>
              </a>
            <?php endforeach; ?>
          </div>
        <?php endif; ?>
      </div>

      <div class="desa-footer-col">
        <h3 class="desa-footer-heading">Tautan menu</h3>
        <ul class="desa-footer-links">
          <?php if ($qFootMenu) : ?>
            <?php while ($fm = mysql_fetch_array($qFootMenu)) : ?>
              <li>
                <a href="<?php echo desa_e($fm['link']); ?>">
                  <?php echo desa_e($fm['nama_menu']); ?>
                </a>
              </li>
            <?php endwhile; ?>
          <?php endif; ?>
        </ul>
      </div>

      <div class="desa-footer-col">
        <h3 class="desa-footer-heading">Layanan aspirasi</h3>
        <p class="desa-footer-cta-text">
          Punya pertanyaan, usulan pembangunan, atau laporan warga? Sampaikan langsung kepada pemerintah desa.
        </p>
        <a href="hubungi-kami.html" class="desa-btn desa-btn-padi">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-send"></use></svg>
          <span>Hubungi Kami</span>
        </a>
      </div>
    </div>

    <div class="desa-footer-bottom">
      <p>&copy; <?php echo date('Y'); ?> <?php echo desa_e($namaWeb); ?>. Seluruh hak cipta dilindungi.</p>
      <p class="desa-footer-credit">Powered By : Radena Digital</p>
    </div>
  </div>
</footer>
