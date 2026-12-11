<?php
$qSlide = mysql_query("
    SELECT b.*, k.nama_kategori, k.kategori_seo, u.nama_lengkap
    FROM berita b
    LEFT JOIN kategori k ON b.id_kategori = k.id_kategori
    LEFT JOIN users u ON b.username = u.username
    WHERE b.headline = 'Y'
    ORDER BY b.id_berita DESC
    LIMIT 5
");
$slides = array();
if ($qSlide) {
    while ($row = mysql_fetch_array($qSlide)) {
        $slides[] = $row;
    }
}

$qLatestHero = mysql_query("
    SELECT b.id_berita, b.judul, b.judul_seo, b.tanggal, b.gambar
    FROM berita b
    ORDER BY b.id_berita DESC
    LIMIT 4
");
?>
<section class="desa-hero" aria-label="Sorotan dan kabar terbaru desa">
  <div class="container">
    <div class="desa-hero-grid">
      <div class="desa-hero-slider" id="desa-hero-slider" data-interval="6500">
        <?php if (!empty($slides)) : ?>
          <div class="desa-slides-track" role="region" aria-roledescription="carousel" aria-label="Berita utama desa">
            <?php foreach ($slides as $idx => $s) : ?>
              <?php
              $imgPath = desa_img_exists($s['gambar'], array('foto_berita'));
              $penulis = !empty($s['nama_lengkap']) ? $s['nama_lengkap'] : $s['username'];
              $isFirst = ($idx === 0);
              ?>
              <article class="desa-slide<?php echo $isFirst ? ' is-active' : ''; ?>"
                       aria-hidden="<?php echo $isFirst ? 'false' : 'true'; ?>">
                <div class="desa-slide-media">
                  <?php if ($imgPath !== '') : ?>
                    <img src="<?php echo desa_e($imgPath); ?>"
                         alt="<?php echo desa_e($s['judul']); ?>"
                         loading="<?php echo $isFirst ? 'eager' : 'lazy'; ?>">
                  <?php else : ?>
                    <div class="desa-noimg desa-noimg-hero" aria-hidden="true"></div>
                  <?php endif; ?>
                  <div class="desa-slide-scrim" aria-hidden="true"></div>
                </div>

                <div class="desa-slide-body">
                  <?php if (!empty($s['nama_kategori'])) : ?>
                    <a class="desa-badge-genteng"
                       href="kategori-<?php echo (int) $s['id_kategori']; ?>-<?php echo desa_e($s['kategori_seo']); ?>.html">
                      <?php echo desa_e($s['nama_kategori']); ?>
                    </a>
                  <?php endif; ?>

                  <h1 class="desa-slide-title">
                    <a href="berita-<?php echo desa_e($s['judul_seo']); ?>.html">
                      <?php echo desa_e($s['judul']); ?>
                    </a>
                  </h1>

                  <div class="desa-slide-meta">
                    <?php if (!empty($penulis)) : ?>
                      <span>
                        <svg class="desa-ico" aria-hidden="true"><use href="#i-user"></use></svg>
                        <?php echo desa_e($penulis); ?>
                      </span>
                    <?php endif; ?>
                    <?php if (!empty($s['tanggal'])) : ?>
                      <span>
                        <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
                        <?php echo desa_e(desa_tgl_indo($s['tanggal'])); ?>
                      </span>
                    <?php endif; ?>
                  </div>
                </div>
              </article>
            <?php endforeach; ?>
          </div>

          <?php if (count($slides) > 1) : ?>
            <div class="desa-slider-controls">
              <button type="button" class="desa-slider-arrow desa-slider-prev" aria-label="Slide sebelumnya">
                <svg class="desa-ico" aria-hidden="true"><use href="#i-chevron-left"></use></svg>
              </button>
              <button type="button" class="desa-slider-arrow desa-slider-next" aria-label="Slide berikutnya">
                <svg class="desa-ico" aria-hidden="true"><use href="#i-chevron-right"></use></svg>
              </button>
            </div>
            <div class="desa-slider-dots" role="tablist" aria-label="Pilih slide berita utama">
              <?php foreach ($slides as $idx => $s) : ?>
                <button type="button"
                        class="desa-slider-dot<?php echo $idx === 0 ? ' is-active' : ''; ?>"
                        data-slide-index="<?php echo (int) $idx; ?>"
                        aria-label="Tampilkan slide <?php echo (int) ($idx + 1); ?>"
                        aria-pressed="<?php echo $idx === 0 ? 'true' : 'false'; ?>"></button>
              <?php endforeach; ?>
            </div>
          <?php endif; ?>
        <?php else : ?>
          <div class="desa-slide is-active">
            <div class="desa-slide-media">
              <div class="desa-noimg desa-noimg-hero" aria-hidden="true"></div>
              <div class="desa-slide-scrim" aria-hidden="true"></div>
            </div>
            <div class="desa-slide-body">
              <h1 class="desa-slide-title">
                <?php echo desa_e(isset($identitas['nama_website']) ? $identitas['nama_website'] : 'Portal Informasi Desa'); ?>
              </h1>
            </div>
          </div>
        <?php endif; ?>
      </div>

      <aside class="desa-hero-latest" aria-label="Kabar terbaru">
        <div class="desa-hero-latest-head">
          <h2>Kabar terbaru</h2>
        </div>
        <ul class="desa-latest-list">
          <?php if ($qLatestHero) : ?>
            <?php while ($lh = mysql_fetch_array($qLatestHero)) : ?>
              <?php $thumbPath = desa_img_exists($lh['gambar'], array('foto_berita')); ?>
              <li class="desa-latest-item">
                <a href="berita-<?php echo desa_e($lh['judul_seo']); ?>.html" class="desa-latest-link">
                  <span class="desa-latest-thumb">
                    <?php if ($thumbPath !== '') : ?>
                      <img src="<?php echo desa_e($thumbPath); ?>" alt="" loading="lazy">
                    <?php else : ?>
                      <span class="desa-noimg desa-noimg-thumb" aria-hidden="true"></span>
                    <?php endif; ?>
                  </span>
                  <span class="desa-latest-info">
                    <span class="desa-latest-title"><?php echo desa_e($lh['judul']); ?></span>
                    <span class="desa-latest-date">
                      <svg class="desa-ico" aria-hidden="true"><use href="#i-calendar"></use></svg>
                      <?php echo desa_e(desa_tgl_indo($lh['tanggal'])); ?>
                    </span>
                  </span>
                </a>
              </li>
            <?php endwhile; ?>
          <?php endif; ?>
        </ul>
        <div class="desa-hero-latest-foot">
          <a href="index.php?module=semuaberita" class="desa-link-all">
            <span>Semua berita</span>
            <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-right"></use></svg>
          </a>
        </div>
      </aside>
    </div>
  </div>
</section>
