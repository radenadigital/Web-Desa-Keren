<?php
$rawKata = isset($_POST['kata']) ? $_POST['kata'] : (isset($_GET['kata']) ? $_GET['kata'] : '');
$kata = desa_clean_input(trim((string) $rawKata));
$pisahKata = preg_split('/\s+/', $kata);
$kondisi = array();
foreach ($pisahKata as $kWord) {
    $kWord = trim($kWord);
    if ($kWord !== '') {
        $kondisi[] = "(b.judul LIKE '%$kWord%' OR b.isi_berita LIKE '%$kWord%')";
    }
}
$whereSql = !empty($kondisi) ? implode(' AND ', $kondisi) : '1=0';

$p = new Paging3;
$batas = 10;
$posisi = $p->cariPosisi($batas);

$qCari = mysql_query("
    SELECT b.*, k.nama_kategori, k.kategori_seo, u.nama_lengkap
    FROM berita b
    LEFT JOIN kategori k ON b.id_kategori = k.id_kategori
    LEFT JOIN users u ON b.username = u.username
    WHERE $whereSql
    ORDER BY b.id_berita DESC
    LIMIT $posisi, $batas
");
$qCount = mysql_query("SELECT COUNT(b.id_berita) AS jml FROM berita b WHERE $whereSql");
$cntRow = $qCount ? mysql_fetch_array($qCount) : array('jml' => 0);
$jmldata = isset($cntRow['jml']) ? (int) $cntRow['jml'] : 0;
$jmlhalaman = $p->jumlahHalaman($jmldata, $batas);
$halAktif = isset($_GET['halkategori']) ? (int) $_GET['halkategori'] : 1;
$linkHalaman = $p->navHalaman($halAktif, $jmlhalaman);
?>

<nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
  <ol>
    <li><a href="index.php">Beranda</a></li>
    <li aria-current="page">Hasil Pencarian</li>
  </ol>
</nav>

<header class="desa-inner-header">
  <h1 class="desa-page-title">Hasil pencarian</h1>
  <div class="desa-meta-line">
    <span>
      <svg class="desa-ico" aria-hidden="true"><use href="#i-search"></use></svg>
      Kata kunci: <strong>&ldquo;<?php echo desa_e($kata); ?>&rdquo;</strong> &mdash; ditemukan <?php echo $jmldata; ?> berita
    </span>
  </div>
</header>

<?php if ($kata !== '' && $qCari && mysql_num_rows($qCari) > 0) : ?>
  <div class="desa-list-cards">
    <?php while ($r = mysql_fetch_array($qCari)) : ?>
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
    <nav class="desa-pagination-wrap" aria-label="Navigasi halaman hasil pencarian">
      <div class="desa-paging-native">
        <?php echo $linkHalaman; ?>
      </div>
    </nav>
  <?php endif; ?>
<?php else : ?>
  <div class="desa-empty-state">
    <p>Tidak ditemukan berita yang sesuai dengan kata kunci tersebut. Coba gunakan kata kunci lain yang lebih singkat.</p>
    <a href="index.php" class="desa-btn desa-btn-primary">Kembali ke Beranda</a>
  </div>
<?php endif; ?>
