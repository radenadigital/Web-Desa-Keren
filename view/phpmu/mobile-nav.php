<?php
$qMobMenu = mysql_query("SELECT * FROM menu WHERE position='Bottom' AND id_parent='0' AND aktif='Ya' ORDER BY urutan ASC");
?>
<div id="desa-mobile-overlay" class="desa-mobile-overlay" hidden></div>
<aside id="desa-mobile-drawer"
       class="desa-mobile-drawer"
       aria-label="Menu navigasi ponsel"
       aria-hidden="true"
       hidden>
  <div class="desa-drawer-head">
    <span class="desa-drawer-title">Menu Navigasi</span>
    <button type="button"
            id="desa-mobile-close"
            class="desa-icon-btn"
            aria-label="Tutup menu navigasi">
      <svg class="desa-ico" aria-hidden="true"><use href="#i-close"></use></svg>
    </button>
  </div>

  <div class="desa-drawer-search">
    <form method="POST" action="hasil-pencarian.html" role="search" class="desa-drawer-search-form">
      <label for="desa-mobile-search" class="desa-sr-only">Cari berita desa</label>
      <input id="desa-mobile-search"
             type="search"
             name="kata"
             placeholder="Cari kabar desa..."
             required>
      <button type="submit" class="desa-icon-btn" aria-label="Jalankan pencarian">
        <svg class="desa-ico" aria-hidden="true"><use href="#i-search"></use></svg>
      </button>
    </form>
  </div>

  <nav class="desa-drawer-nav" aria-label="Daftar menu ponsel">
    <ul class="desa-drawer-list">
      <?php if ($qMobMenu) : ?>
        <?php while ($mm = mysql_fetch_array($qMobMenu)) : ?>
          <?php
          $idParent = (int) $mm['id_menu'];
          $qMobSub = mysql_query("SELECT * FROM menu WHERE id_parent='$idParent' AND aktif='Ya' ORDER BY urutan ASC");
          $hasMobSub = ($qMobSub && mysql_num_rows($qMobSub) > 0);
          $subId = 'desa-mob-sub-' . $idParent;
          ?>
          <li class="desa-drawer-item<?php echo desa_is_active_link($mm['link']) ? ' is-active' : ''; ?>">
            <?php if ($hasMobSub) : ?>
              <div class="desa-drawer-row">
                <a href="<?php echo desa_e($mm['link']); ?>" class="desa-drawer-link">
                  <?php echo desa_e($mm['nama_menu']); ?>
                </a>
                <button type="button"
                        class="desa-accordion-btn"
                        aria-expanded="false"
                        aria-controls="<?php echo desa_e($subId); ?>"
                        aria-label="Buka submenu <?php echo desa_e($mm['nama_menu']); ?>">
                  <svg class="desa-ico" aria-hidden="true"><use href="#i-chevron-down"></use></svg>
                </button>
              </div>
              <ul id="<?php echo desa_e($subId); ?>" class="desa-drawer-sub" hidden>
                <?php while ($ms = mysql_fetch_array($qMobSub)) : ?>
                  <li>
                    <a href="<?php echo desa_e($ms['link']); ?>">
                      <?php echo desa_e($ms['nama_menu']); ?>
                    </a>
                  </li>
                <?php endwhile; ?>
              </ul>
            <?php else : ?>
              <a href="<?php echo desa_e($mm['link']); ?>" class="desa-drawer-link">
                <?php echo desa_e($mm['nama_menu']); ?>
              </a>
            <?php endif; ?>
          </li>
        <?php endwhile; ?>
      <?php endif; ?>
    </ul>
  </nav>
</aside>
