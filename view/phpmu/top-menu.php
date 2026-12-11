<?php
$tanggalHariIni = desa_hari_indo() . ', ' . desa_tgl_indo(date('Y-m-d'));
$socials = desa_parse_socials(isset($identitas['facebook']) ? $identitas['facebook'] : '');
$qTopMenu = mysql_query("SELECT * FROM menu WHERE position='Top' AND aktif='Ya' ORDER BY urutan ASC");
?>
<div class="desa-topbar">
  <div class="container">
    <div class="desa-topbar-inner">
      <div class="desa-topbar-left">
        <span class="desa-topbar-date">
          <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
          <span><?php echo desa_e($tanggalHariIni); ?></span>
        </span>
        <?php if ($qTopMenu && mysql_num_rows($qTopMenu) > 0) : ?>
          <nav class="desa-topbar-nav" aria-label="Navigasi atas">
            <ul>
              <?php while ($tm = mysql_fetch_array($qTopMenu)) : ?>
                <li>
                  <a href="<?php echo desa_e($tm['link']); ?>">
                    <?php echo desa_e($tm['nama_menu']); ?>
                  </a>
                </li>
              <?php endwhile; ?>
            </ul>
          </nav>
        <?php endif; ?>
      </div>

      <?php if (!empty($socials)) : ?>
        <div class="desa-topbar-social" aria-label="Media sosial desa">
          <?php foreach ($socials as $soc) : ?>
            <a href="<?php echo desa_e($soc['url']); ?>"
               target="_blank"
               rel="noopener noreferrer"
               aria-label="<?php echo desa_e($soc['label']); ?>"
               title="<?php echo desa_e($soc['label']); ?>">
              <svg class="desa-ico" aria-hidden="true"><use href="#<?php echo desa_e($soc['icon']); ?>"></use></svg>
            </a>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </div>
  </div>
</div>
