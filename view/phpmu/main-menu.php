<?php
$qLogo = mysql_query("SELECT * FROM logo ORDER BY id_logo DESC LIMIT 1");
$logoRow = $qLogo ? mysql_fetch_array($qLogo) : array();
$logoPath = '';
if (!empty($logoRow['gambar'])) {
    $logoPath = desa_img_exists($logoRow['gambar'], array('logo', 'img_logo', 'images'));
}
$namaDesa = isset($identitas['nama_website']) && $identitas['nama_website'] !== ''
    ? $identitas['nama_website']
    : 'Portal Desa';

$qMainMenu = mysql_query("SELECT * FROM menu WHERE position='Bottom' AND id_parent='0' AND aktif='Ya' ORDER BY urutan ASC");
?>
<div class="desa-navbar-wrap" id="desa-sticky-header">
  <div class="container">
    <div class="desa-navbar">
      <a class="desa-brand" href="index.php" aria-label="Beranda <?php echo desa_e($namaDesa); ?>">
        <?php if ($logoPath !== '') : ?>
          <img src="<?php echo desa_e($logoPath); ?>" alt="<?php echo desa_e($namaDesa); ?>" class="desa-brand-img">
        <?php else : ?>
          <span class="desa-brand-text"><?php echo desa_e($namaDesa); ?></span>
        <?php endif; ?>
      </a>

      <nav class="desa-desktop-nav" aria-label="Menu utama">
        <ul class="desa-menu-list">
          <?php if ($qMainMenu) : ?>
            <?php while ($m = mysql_fetch_array($qMainMenu)) : ?>
              <?php
              $idMenu = (int) $m['id_menu'];
              $qSub = mysql_query("SELECT * FROM menu WHERE id_parent='$idMenu' AND aktif='Ya' ORDER BY urutan ASC");
              $hasSub = ($qSub && mysql_num_rows($qSub) > 0);
              $isActive = desa_is_active_link($m['link']);
              $subItems = array();
              if ($hasSub) {
                  while ($s = mysql_fetch_array($qSub)) {
                      if (desa_is_active_link($s['link'])) {
                          $isActive = true;
                      }
                      $subItems[] = $s;
                  }
              }
              ?>
              <li class="desa-menu-item<?php echo $hasSub ? ' has-sub' : ''; ?><?php echo $isActive ? ' is-active' : ''; ?>">
                <a href="<?php echo desa_e($m['link']); ?>"
                   class="desa-menu-link"
                   <?php if ($hasSub) : ?>aria-haspopup="true" aria-expanded="false"<?php endif; ?>>
                  <span><?php echo desa_e($m['nama_menu']); ?></span>
                  <?php if ($hasSub) : ?>
                    <svg class="desa-ico desa-ico-chevron" aria-hidden="true"><use href="#i-chevron-down"></use></svg>
                  <?php endif; ?>
                </a>
                <?php if ($hasSub) : ?>
                  <ul class="desa-submenu">
                    <?php foreach ($subItems as $sub) : ?>
                      <li>
                        <a href="<?php echo desa_e($sub['link']); ?>">
                          <?php echo desa_e($sub['nama_menu']); ?>
                        </a>
                      </li>
                    <?php endforeach; ?>
                  </ul>
                <?php endif; ?>
              </li>
            <?php endwhile; ?>
          <?php endif; ?>
        </ul>
      </nav>

      <div class="desa-nav-actions">
        <button type="button"
                id="desa-search-toggle"
                class="desa-icon-btn"
                aria-label="Buka pencarian berita"
                aria-expanded="false"
                aria-controls="desa-search-panel">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-search"></use></svg>
        </button>

        <button type="button"
                id="desa-mobile-open"
                class="desa-icon-btn desa-hamburger"
                aria-label="Buka menu navigasi"
                aria-expanded="false"
                aria-controls="desa-mobile-drawer">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-menu"></use></svg>
        </button>
      </div>
    </div>
  </div>

  <div id="desa-search-panel" class="desa-search-panel" hidden>
    <div class="container">
      <form class="desa-search-form" method="POST" action="hasil-pencarian.html" role="search">
        <label for="desa-search-input" class="desa-sr-only">Kata kunci pencarian berita</label>
        <input id="desa-search-input"
               type="search"
               name="kata"
               class="desa-search-input"
               placeholder="Cari kabar desa, pengumuman, atau agenda..."
               required>
        <button type="submit" class="desa-btn desa-btn-primary">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-search"></use></svg>
          <span>Cari</span>
        </button>
      </form>
    </div>
  </div>
</div>
