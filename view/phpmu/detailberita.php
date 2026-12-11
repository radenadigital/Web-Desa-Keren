<?php
$judulSeo = isset($_GET['judul']) ? desa_clean_input($_GET['judul']) : '';
$idParam = isset($_GET['id']) ? (int) $_GET['id'] : 0;

if ($judulSeo !== '') {
    $qBerita = mysql_query("
        SELECT b.*, k.nama_kategori, k.kategori_seo, u.nama_lengkap
        FROM berita b
        LEFT JOIN kategori k ON b.id_kategori = k.id_kategori
        LEFT JOIN users u ON b.username = u.username
        WHERE b.judul_seo = '$judulSeo'
        LIMIT 1
    ");
} else {
    $qBerita = mysql_query("
        SELECT b.*, k.nama_kategori, k.kategori_seo, u.nama_lengkap
        FROM berita b
        LEFT JOIN kategori k ON b.id_kategori = k.id_kategori
        LEFT JOIN users u ON b.username = u.username
        WHERE b.id_berita = '$idParam'
        LIMIT 1
    ");
}

$d = $qBerita ? mysql_fetch_array($qBerita) : array();
?>

<?php if (!empty($d)) : ?>
  <?php
  $idBerita = (int) $d['id_berita'];
  mysql_query("UPDATE berita SET dibaca = dibaca + 1 WHERE id_berita = '$idBerita'");

  $penulis = !empty($d['nama_lengkap']) ? $d['nama_lengkap'] : $d['username'];
  $imgPath = desa_img_exists($d['gambar'], array('foto_berita'));
  $socialsDetail = desa_parse_socials(isset($identitas['facebook']) ? $identitas['facebook'] : '');

  $qPrev = mysql_query("SELECT judul, judul_seo FROM berita WHERE id_berita < '$idBerita' ORDER BY id_berita DESC LIMIT 1");
  $prevRow = $qPrev ? mysql_fetch_array($qPrev) : array();

  $qNext = mysql_query("SELECT judul, judul_seo FROM berita WHERE id_berita > '$idBerita' ORDER BY id_berita ASC LIMIT 1");
  $nextRow = $qNext ? mysql_fetch_array($qNext) : array();
  ?>

  <nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
    <ol>
      <li><a href="index.php">Beranda</a></li>
      <?php if (!empty($d['nama_kategori'])) : ?>
        <li>
          <a href="kategori-<?php echo (int) $d['id_kategori']; ?>-<?php echo desa_e($d['kategori_seo']); ?>.html">
            <?php echo desa_e($d['nama_kategori']); ?>
          </a>
        </li>
      <?php endif; ?>
      <li aria-current="page"><?php echo desa_e($d['judul']); ?></li>
    </ol>
  </nav>

  <article class="desa-article">
    <header class="desa-article-header">
      <h1 class="desa-page-title"><?php echo desa_e($d['judul']); ?></h1>

      <div class="desa-meta-line desa-meta-detail">
        <?php if (!empty($penulis)) : ?>
          <span>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-user"></use></svg>
            <?php echo desa_e($penulis); ?>
          </span>
        <?php endif; ?>
        <?php if (!empty($d['nama_kategori'])) : ?>
          <span>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-folder"></use></svg>
            <a href="kategori-<?php echo (int) $d['id_kategori']; ?>-<?php echo desa_e($d['kategori_seo']); ?>.html">
              <?php echo desa_e($d['nama_kategori']); ?>
            </a>
          </span>
        <?php endif; ?>
        <?php if (!empty($d['tanggal'])) : ?>
          <span>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
            <?php
            $tglStr = (!empty($d['hari']) ? $d['hari'] . ', ' : '') . desa_tgl_indo($d['tanggal']);
            if (!empty($d['jam'])) {
                $tglStr .= ' - ' . $d['jam'] . ' WIB';
            }
            echo desa_e($tglStr);
            ?>
          </span>
        <?php endif; ?>
        <span>
          <svg class="desa-ico" aria-hidden="true"><use href="#i-eye"></use></svg>
          Dibaca <?php echo ((int) $d['dibaca']) + 1; ?> kali
        </span>
      </div>
    </header>

    <figure class="desa-article-figure">
      <?php if ($imgPath !== '') : ?>
        <img src="<?php echo desa_e($imgPath); ?>" alt="<?php echo desa_e($d['judul']); ?>">
      <?php else : ?>
        <div class="desa-noimg desa-noimg-feature" aria-hidden="true"></div>
      <?php endif; ?>
      <?php if (!empty($d['keterangan_gambar'])) : ?>
        <figcaption><?php echo desa_e($d['keterangan_gambar']); ?></figcaption>
      <?php endif; ?>
    </figure>

    <div class="desa-prose">
      <?php echo $d['isi_berita']; ?>
    </div>

    <?php if (!empty($d['tag'])) : ?>
      <?php $tags = array_filter(array_map('trim', explode(',', (string) $d['tag']))); ?>
      <?php if (!empty($tags)) : ?>
        <div class="desa-article-tags">
          <span class="desa-tags-label">
            <svg class="desa-ico" aria-hidden="true"><use href="#i-tag"></use></svg>
            Topik:
          </span>
          <?php foreach ($tags as $tg) : ?>
            <span class="desa-tag-chip"><?php echo desa_e($tg); ?></span>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    <?php endif; ?>

    <?php if (!empty($socialsDetail)) : ?>
      <div class="desa-follow-box">
        <div>
          <strong>Ikuti kabar resmi pemerintah desa</strong>
          <p>Dapatkan pembaruan pengumuman, agenda, dan kegiatan warga melalui kanal resmi kami.</p>
        </div>
        <div class="desa-follow-links">
          <?php foreach ($socialsDetail as $sd) : ?>
            <a href="<?php echo desa_e($sd['url']); ?>"
               target="_blank"
               rel="noopener noreferrer"
               aria-label="<?php echo desa_e($sd['label']); ?>"
               class="desa-follow-btn">
              <svg class="desa-ico" aria-hidden="true"><use href="#<?php echo desa_e($sd['icon']); ?>"></use></svg>
              <span><?php echo desa_e($sd['label']); ?></span>
            </a>
          <?php endforeach; ?>
        </div>
      </div>
    <?php endif; ?>

    <?php if (!empty($prevRow) || !empty($nextRow)) : ?>
      <nav class="desa-post-nav" aria-label="Navigasi berita lainnya">
        <div class="desa-post-nav-item is-prev">
          <?php if (!empty($prevRow)) : ?>
            <a href="berita-<?php echo desa_e($prevRow['judul_seo']); ?>.html">
              <span class="desa-post-nav-dir">
                <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-left"></use></svg>
                Berita sebelumnya
              </span>
              <span class="desa-post-nav-title"><?php echo desa_e($prevRow['judul']); ?></span>
            </a>
          <?php endif; ?>
        </div>
        <div class="desa-post-nav-item is-next">
          <?php if (!empty($nextRow)) : ?>
            <a href="berita-<?php echo desa_e($nextRow['judul_seo']); ?>.html">
              <span class="desa-post-nav-dir">
                Berita berikutnya
                <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
              </span>
              <span class="desa-post-nav-title"><?php echo desa_e($nextRow['judul']); ?></span>
            </a>
          <?php endif; ?>
        </div>
      </nav>
    <?php endif; ?>
  </article>

<?php else : ?>
  <nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
    <ol>
      <li><a href="index.php">Beranda</a></li>
      <li aria-current="page">Berita tidak ditemukan</li>
    </ol>
  </nav>
  <div class="desa-empty-state">
    <h1 class="desa-page-title">Berita tidak ditemukan</h1>
    <p>Maaf, berita yang Anda cari tidak tersedia atau telah dipindahkan.</p>
    <a href="index.php" class="desa-btn desa-btn-primary">Kembali ke Beranda</a>
  </div>
<?php endif; ?>
