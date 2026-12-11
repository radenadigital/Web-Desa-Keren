<?php
$qAlbums = mysql_query("SELECT * FROM album WHERE aktif='Y' ORDER BY id_album DESC");
$totalAlbums = $qAlbums ? mysql_num_rows($qAlbums) : 0;
?>

<nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
  <ol>
    <li><a href="index.php">Beranda</a></li>
    <li aria-current="page">Galeri &amp; Proyek Desa</li>
  </ol>
</nav>

<header class="desa-inner-header">
  <h1 class="desa-page-title">Galeri &amp; proyek desa</h1>
  <div class="desa-meta-line">
    <span>
      <svg class="desa-ico" aria-hidden="true"><use href="#i-image"></use></svg>
      <?php echo (int) $totalAlbums; ?> album dokumentasi
    </span>
  </div>
</header>

<?php if ($qAlbums && $totalAlbums > 0) : ?>
  <div class="desa-mosaic-grid">
    <?php while ($alb = mysql_fetch_array($qAlbums)) : ?>
      <?php
      $idAlb = (int) $alb['id_album'];
      $albImg = desa_img_exists($alb['gbr_album'], array('img_album'));
      $qJml = mysql_query("SELECT COUNT(id_galeri) AS total FROM gallery WHERE id_album='$idAlb'");
      $jmlRow = $qJml ? mysql_fetch_array($qJml) : array('total' => 0);
      $totalFoto = isset($jmlRow['total']) ? (int) $jmlRow['total'] : 0;
      ?>
      <a href="album-<?php echo $idAlb; ?>-<?php echo desa_e($alb['album_seo']); ?>.html" class="desa-mosaic-card">
        <?php if ($albImg !== '') : ?>
          <img src="<?php echo desa_e($albImg); ?>" alt="<?php echo desa_e($alb['jdl_album']); ?>" loading="lazy">
        <?php else : ?>
          <div class="desa-noimg desa-noimg-card" aria-hidden="true"></div>
        <?php endif; ?>
        <div class="desa-mosaic-overlay">
          <span class="desa-mosaic-count">
            <svg class="desa-ico" aria-hidden="true"><use href="#i-image"></use></svg>
            <?php echo $totalFoto; ?> foto
          </span>
          <h2 class="desa-mosaic-title"><?php echo desa_e($alb['jdl_album']); ?></h2>
        </div>
      </a>
    <?php endwhile; ?>
  </div>
<?php else : ?>
  <div class="desa-empty-state">
    <p>Belum ada album dokumentasi yang dipublikasikan.</p>
  </div>
<?php endif; ?>
