<?php
$idAlbum = isset($_GET['id']) ? (int) $_GET['id'] : 0;
$qAlb = mysql_query("SELECT * FROM album WHERE id_album='$idAlbum' LIMIT 1");
$alb = $qAlb ? mysql_fetch_array($qAlb) : array();

$p = new Paging13;
$batas = 1;
$posisi = $p->cariPosisi($batas);

$qGal = mysql_query("SELECT * FROM gallery WHERE id_album='$idAlbum' ORDER BY id_galeri ASC LIMIT $posisi, $batas");
$qCount = mysql_query("SELECT COUNT(id_galeri) AS jml FROM gallery WHERE id_album='$idAlbum'");
$cntRow = $qCount ? mysql_fetch_array($qCount) : array('jml' => 0);
$jmldata = isset($cntRow['jml']) ? (int) $cntRow['jml'] : 0;
$jmlhalaman = $p->jumlahHalaman($jmldata, $batas);
$halAktif = isset($_GET['halgaleri']) ? (int) $_GET['halgaleri'] : 1;
if ($halAktif < 1) {
    $halAktif = 1;
}
$linkHalaman = $p->navHalaman($halAktif, $jmlhalaman);
?>

<nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
  <ol>
    <li><a href="index.php">Beranda</a></li>
    <li><a href="semua-album.html">Galeri &amp; Proyek Desa</a></li>
    <li aria-current="page"><?php echo !empty($alb['jdl_album']) ? desa_e($alb['jdl_album']) : 'Detail Album'; ?></li>
  </ol>
</nav>

<?php if (!empty($alb)) : ?>
  <?php mysql_query("UPDATE album SET hits_album = hits_album + 1 WHERE id_album = '$idAlbum'"); ?>

  <header class="desa-inner-header">
    <h1 class="desa-page-title"><?php echo desa_e($alb['jdl_album']); ?></h1>
    <div class="desa-meta-line">
      <span>
        <svg class="desa-ico" aria-hidden="true"><use href="#i-image"></use></svg>
        Foto <?php echo $jmldata > 0 ? $halAktif : 0; ?> dari <?php echo $jmldata; ?>
      </span>
      <?php if (!empty($alb['tgl_posting']) && $alb['tgl_posting'] !== '0000-00-00') : ?>
        <span>
          <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
          <?php echo desa_e(desa_tgl_indo($alb['tgl_posting'])); ?>
        </span>
      <?php endif; ?>
      <span>
        <svg class="desa-ico" aria-hidden="true"><use href="#i-eye"></use></svg>
        Dilihat <?php echo ((int) $alb['hits_album']) + 1; ?> kali
      </span>
    </div>
  </header>

  <?php if (!empty($alb['keterangan'])) : ?>
    <div class="desa-prose desa-album-desc">
      <?php echo $alb['keterangan']; ?>
    </div>
  <?php endif; ?>

  <?php if ($qGal && mysql_num_rows($qGal) > 0) : ?>
    <?php $g = mysql_fetch_array($qGal); ?>
    <?php $gImg = desa_img_exists($g['gbr_gallery'], array('img_galeri')); ?>
    <figure class="desa-gallery-stage">
      <div class="desa-gallery-frame">
        <?php if ($gImg !== '') : ?>
          <img src="<?php echo desa_e($gImg); ?>" alt="<?php echo desa_e($g['jdl_gallery']); ?>">
        <?php else : ?>
          <div class="desa-noimg desa-noimg-feature" aria-hidden="true"></div>
        <?php endif; ?>
      </div>
      <figcaption class="desa-gallery-caption">
        <?php if (!empty($g['jdl_gallery'])) : ?>
          <h2><?php echo desa_e($g['jdl_gallery']); ?></h2>
        <?php endif; ?>
        <?php if (!empty($g['keterangan'])) : ?>
          <p><?php echo desa_e(strip_tags($g['keterangan'])); ?></p>
        <?php endif; ?>
      </figcaption>
    </figure>

    <?php if ($jmlhalaman > 1) : ?>
      <nav class="desa-pagination-wrap" aria-label="Navigasi foto album">
        <div class="desa-paging-native">
          <?php echo $linkHalaman; ?>
        </div>
      </nav>
    <?php endif; ?>
  <?php else : ?>
    <div class="desa-empty-state">
      <p>Belum ada foto di dalam album ini.</p>
    </div>
  <?php endif; ?>
<?php else : ?>
  <div class="desa-empty-state">
    <h1 class="desa-page-title">Album tidak ditemukan</h1>
    <p>Maaf, album dokumentasi yang Anda cari tidak tersedia.</p>
    <a href="semua-album.html" class="desa-btn desa-btn-primary">Lihat Semua Album</a>
  </div>
<?php endif; ?>
