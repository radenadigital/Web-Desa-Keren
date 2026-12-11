<?php
$p = new Paging3;
$batas = 8;
$posisi = $p->cariPosisi($batas);

$qAll = mysql_query("
    SELECT b.*, k.nama_kategori, k.kategori_seo, u.nama_lengkap
    FROM berita b
    LEFT JOIN kategori k ON b.id_kategori = k.id_kategori
    LEFT JOIN users u ON b.username = u.username
    ORDER BY b.id_berita DESC
    LIMIT $posisi, $batas
");
$qCount = mysql_query("SELECT COUNT(id_berita) AS jml FROM berita");
$cntRow = $qCount ? mysql_fetch_array($qCount) : array('jml' => 0);
$jmldata = isset($cntRow['jml']) ? (int) $cntRow['jml'] : 0;
$jmlhalaman = $p->jumlahHalaman($jmldata, $batas);
$halAktif = isset($_GET['halkategori']) ? (int) $_GET['halkategori'] : (isset($_GET['halberita']) ? (int) $_GET['halberita'] : 1);
?>

<nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
  <ol>
    <li><a href="index.php">Beranda</a></li>
    <li aria-current="page">Semua Berita</li>
  </ol>
</nav>

<header class="desa-inner-header">
  <h1 class="desa-page-title">Semua berita desa</h1>
  <div class="desa-meta-line">
    <span>
      <svg class="desa-ico" aria-hidden="true"><use href="#i-newspaper"></use></svg>
      <?php echo $jmldata; ?> kabar desa
    </span>
  </div>
</header>

<?php if ($qAll && mysql_num_rows($qAll) > 0) : ?>
  <div class="desa-list-cards">
    <?php while ($r = mysql_fetch_array($qAll)) : ?>
      <?php
      $rImg = desa_img_exists($r['gambar'], array('foto_berita'));
      $rPenulis = !empty($r['nama_lengkap']) ? $r['nama_lengkap'] : $r['username'];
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
            <?php if (!empty($r['nama_kategori'])) : ?>
              <span>
                <svg class="desa-ico" aria-hidden="true"><use href="#i-folder"></use></svg>
                <a href="kategori-<?php echo (int) $r['id_kategori']; ?>-<?php echo desa_e($r['kategori_seo']); ?>.html">
                  <?php echo desa_e($r['nama_kategori']); ?>
                </a>
              </span>
            <?php endif; ?>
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
          </div>
          <p class="desa-list-card-excerpt"><?php echo desa_e(desa_excerpt($r['isi_berita'], 190)); ?></p>
          <a href="berita-<?php echo desa_e($r['judul_seo']); ?>.html" class="desa-readmore">
            <span>Baca selengkapnya</span>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
          </a>
        </div>
      </article>
    <?php endwhile; ?>
  </div>

  <?php if ($jmlhalaman > 1) : ?>
    <nav class="desa-pagination-wrap" aria-label="Navigasi halaman semua berita">
      <ul class="pagination desa-pagination">
        <?php for ($i = 1; $i <= $jmlhalaman; $i++) : ?>
          <li class="<?php echo $i === $halAktif ? 'active' : ''; ?>">
            <a href="index.php?module=semuaberita&amp;halberita=<?php echo $i; ?>"><?php echo $i; ?></a>
          </li>
        <?php endfor; ?>
      </ul>
    </nav>
  <?php endif; ?>
<?php else : ?>
  <div class="desa-empty-state">
    <p>Belum ada berita yang dipublikasikan.</p>
  </div>
<?php endif; ?>
