<?php
$idKat = isset($_GET['id']) ? (int) $_GET['id'] : 0;
$qKat = mysql_query("SELECT * FROM kategori WHERE id_kategori='$idKat' LIMIT 1");
$katRow = $qKat ? mysql_fetch_array($qKat) : array();
$namaKat = !empty($katRow['nama_kategori']) ? $katRow['nama_kategori'] : 'Kategori Berita';

$p = new Paging3;
$batas = 8;
$posisi = $p->cariPosisi($batas);

$qList = mysql_query("
    SELECT b.*, u.nama_lengkap
    FROM berita b
    LEFT JOIN users u ON b.username = u.username
    WHERE b.id_kategori = '$idKat'
    ORDER BY b.id_berita DESC
    LIMIT $posisi, $batas
");
$qCount = mysql_query("SELECT COUNT(id_berita) AS jml FROM berita WHERE id_kategori='$idKat'");
$cntRow = $qCount ? mysql_fetch_array($qCount) : array('jml' => 0);
$jmldata = isset($cntRow['jml']) ? (int) $cntRow['jml'] : 0;
$jmlhalaman = $p->jumlahHalaman($jmldata, $batas);
$halAktif = isset($_GET['halkategori']) ? (int) $_GET['halkategori'] : 1;
$linkHalaman = $p->navHalaman($halAktif, $jmlhalaman);
?>

<nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
  <ol>
    <li><a href="index.php">Beranda</a></li>
    <li aria-current="page"><?php echo desa_e($namaKat); ?></li>
  </ol>
</nav>

<header class="desa-inner-header">
  <h1 class="desa-page-title"><?php echo desa_e($namaKat); ?></h1>
  <div class="desa-meta-line">
    <span>
      <svg class="desa-ico" aria-hidden="true"><use href="#i-folder"></use></svg>
      <?php echo $jmldata; ?> artikel tersedia
    </span>
  </div>
</header>

<?php if ($qList && mysql_num_rows($qList) > 0) : ?>
  <div class="desa-list-cards">
    <?php while ($r = mysql_fetch_array($qList)) : ?>
      <?php
      $rImg = desa_img_exists($r['gambar'], array('foto_berita'));
      $rPenulis = !empty($r['nama_lengkap']) ? $r['nama_lengkap'] : $r['username'];
      $rTags = !empty($r['tag']) ? array_filter(array_map('trim', explode(',', (string) $r['tag']))) : array();
      ?>
      <article class="desa-list-card">
        <a href="berita-<?php echo desa_e($r['judul_seo']); ?>.html" class="desa-list-card-img">
          <?php if ($rImg !== '') : ?>
            <img src="<?php echo desa_e($rImg); ?>" alt="<?php echo desa_e($r['judul']); ?>" loading="lazy">
          <?php else : ?>
            <div class="desa-noimg desa-noimg-card" aria-hidden="true"></div>
          <?php endif; ?>
        </a>
        <div class="desa-list-card-body">
          <h2 class="desa-list-card-title">
            <a href="berita-<?php echo desa_e($r['judul_seo']); ?>.html">
              <?php echo desa_e($r['judul']); ?>
            </a>
          </h2>
          <div class="desa-meta-line">
            <?php if (!empty($rPenulis)) : ?>
              <span>
                <svg class="desa-ico" aria-hidden="true"><use href="#i-user"></use></svg>
                <?php echo desa_e($rPenulis); ?>
              </span>
            <?php endif; ?>
            <span>
              <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
              <?php echo desa_e(desa_tgl_indo($r['tanggal'])); ?>
            </span>
            <span>
              <svg class="desa-ico" aria-hidden="true"><use href="#i-eye"></use></svg>
              <?php echo (int) $r['dibaca']; ?> pembaca
            </span>
          </div>
          <p class="desa-list-card-excerpt"><?php echo desa_e(desa_excerpt($r['isi_berita'], 190)); ?></p>

          <?php if (!empty($rTags)) : ?>
            <div class="desa-list-tags">
              <?php foreach (array_slice($rTags, 0, 3) as $tg) : ?>
                <span class="desa-tag-chip"><?php echo desa_e($tg); ?></span>
              <?php endforeach; ?>
            </div>
          <?php endif; ?>

          <a href="berita-<?php echo desa_e($r['judul_seo']); ?>.html" class="desa-readmore">
            <span>Baca selengkapnya</span>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
          </a>
        </div>
      </article>
    <?php endwhile; ?>
  </div>

  <?php if ($jmlhalaman > 1) : ?>
    <nav class="desa-pagination-wrap" aria-label="Navigasi halaman kategori">
      <div class="desa-paging-native">
        <?php echo $linkHalaman; ?>
      </div>
    </nav>
  <?php endif; ?>
<?php else : ?>
  <div class="desa-empty-state">
    <p>Belum ada berita yang dipublikasikan pada kategori ini.</p>
    <a href="index.php" class="desa-btn desa-btn-primary">Kembali ke Beranda</a>
  </div>
<?php endif; ?>
