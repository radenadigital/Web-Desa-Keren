<?php
$judulSeo = isset($_GET['judul']) ? desa_clean_input($_GET['judul']) : '';
$idHal = isset($_GET['id']) ? (int) $_GET['id'] : 0;

if ($judulSeo !== '') {
    $qHal = mysql_query("SELECT * FROM halamanstatis WHERE judul_seo='$judulSeo' LIMIT 1");
} else {
    $qHal = mysql_query("SELECT * FROM halamanstatis WHERE id_halaman='$idHal' LIMIT 1");
}
$hal = $qHal ? mysql_fetch_array($qHal) : array();
?>

<?php if (!empty($hal)) : ?>
  <?php
  $judulBersih = trim(strip_tags(str_ireplace(array('<br />', '<br/>', '<br>'), ' — ', (string) $hal['judul'])));
  $halImg = desa_img_exists($hal['gambar'], array('foto_statis', 'foto_berita'));
  ?>
  <nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
    <ol>
      <li><a href="index.php">Beranda</a></li>
      <li aria-current="page"><?php echo desa_e($judulBersih); ?></li>
    </ol>
  </nav>

  <article class="desa-article">
    <header class="desa-article-header">
      <h1 class="desa-page-title"><?php echo desa_e($judulBersih); ?></h1>
      <div class="desa-meta-line">
        <?php if (!empty($hal['tgl_posting']) && $hal['tgl_posting'] !== '0000-00-00') : ?>
          <span>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
            Diperbarui <?php echo desa_e(desa_tgl_indo($hal['tgl_posting'])); ?>
          </span>
        <?php endif; ?>
        <?php if (!empty($hal['username'])) : ?>
          <span>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-user"></use></svg>
            <?php echo desa_e($hal['username']); ?>
          </span>
        <?php endif; ?>
      </div>
    </header>

    <?php if ($halImg !== '') : ?>
      <figure class="desa-article-figure">
        <img src="<?php echo desa_e($halImg); ?>" alt="<?php echo desa_e($judulBersih); ?>">
      </figure>
    <?php endif; ?>

    <div class="desa-prose">
      <?php echo $hal['isi_halaman']; ?>
    </div>
  </article>
<?php else : ?>
  <nav class="desa-breadcrumb" aria-label="Navigasi jejak halaman">
    <ol>
      <li><a href="index.php">Beranda</a></li>
      <li aria-current="page">Halaman tidak ditemukan</li>
    </ol>
  </nav>
  <div class="desa-empty-state">
    <h1 class="desa-page-title">Halaman tidak ditemukan</h1>
    <p>Informasi halaman yang Anda minta belum tersedia.</p>
    <a href="index.php" class="desa-btn desa-btn-primary">Kembali ke Beranda</a>
  </div>
<?php endif; ?>
