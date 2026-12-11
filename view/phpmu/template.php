<?php
include_once $f['folder'] . '/helpers.php';
$identitas = desa_get_identitas();
$module = isset($_GET['module']) ? desa_clean_input($_GET['module']) : 'home';
if ($module === '') {
    $module = 'home';
}
$pageTitle = isset($identitas['nama_website']) && $identitas['nama_website'] !== ''
    ? $identitas['nama_website']
    : 'Portal Informasi Desa';
$metaDesc = isset($identitas['meta_deskripsi']) ? $identitas['meta_deskripsi'] : '';
$metaKey = isset($identitas['meta_keyword']) ? $identitas['meta_keyword'] : '';
$favicon = isset($identitas['favicon']) && $identitas['favicon'] !== '' ? $identitas['favicon'] : 'favicon.png';
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?php include 'dina_titel.php'; ?></title>
  <meta name="description" content="<?php echo desa_e($metaDesc); ?>">
  <meta name="keywords" content="<?php echo desa_e($metaKey); ?>">
  <meta name="robots" content="index, follow">
  <link rel="shortcut icon" href="<?php echo desa_e($favicon); ?>">

  <link rel="stylesheet" href="<?php echo desa_e($f['folder']); ?>/css/bootstrap.min.css">
  <?php if ($module === 'datapenduduk' || $module === 'detailkeluarga') : ?>
  <link rel="stylesheet" href="<?php echo desa_e($f['folder']); ?>/datatables/dataTables.bootstrap.css">
  <?php endif; ?>
  <link rel="stylesheet" href="<?php echo desa_e($f['folder']); ?>/css/desa.css">
</head>
<body class="desa-body desa-module-<?php echo desa_e($module); ?>">
<?php desa_svg_sprite(); ?>

<a class="desa-skip-link" href="#konten-utama">Lewati ke konten utama</a>

<div class="desa-site-shell">
  <header class="desa-site-header">
    <?php include $f['folder'] . '/top-menu.php'; ?>
    <?php include $f['folder'] . '/main-menu.php'; ?>
  </header>

  <?php include $f['folder'] . '/mobile-nav.php'; ?>

  <main id="konten-utama" class="desa-main" tabindex="-1">
    <?php if ($module === 'home') : ?>
      <?php include $f['folder'] . '/slide.php'; ?>
      <?php include $f['folder'] . '/home.php'; ?>
    <?php elseif ($module === 'datapenduduk' || $module === 'detailkeluarga') : ?>
      <div class="desa-inner-shell">
        <div class="container">
          <div class="desa-full-column">
            <?php include $f['folder'] . '/content.php'; ?>
          </div>
        </div>
      </div>
    <?php else : ?>
      <div class="desa-inner-shell">
        <div class="container">
          <div class="row desa-two-col-row">
            <div class="col-md-8 desa-col-content">
              <?php include $f['folder'] . '/content.php'; ?>
            </div>
            <aside class="col-md-4 desa-col-sidebar" aria-label="Bilah samping informasi desa">
              <?php include $f['folder'] . '/sidebar.php'; ?>
            </aside>
          </div>
        </div>
      </div>
    <?php endif; ?>
  </main>

  <?php include $f['folder'] . '/footer.php'; ?>
</div>

<button type="button" id="desa-back-top" class="desa-back-top" aria-label="Kembali ke atas">
  <svg class="desa-ico" aria-hidden="true"><use href="#i-arrow-up"></use></svg>
</button>

<script src="<?php echo desa_e($f['folder']); ?>/js/jquery.min.js"></script>
<script src="<?php echo desa_e($f['folder']); ?>/js/bootstrap.min.js"></script>
<?php if ($module === 'datapenduduk' || $module === 'detailkeluarga') : ?>
<script src="<?php echo desa_e($f['folder']); ?>/datatables/jquery.dataTables.min.js"></script>
<script src="<?php echo desa_e($f['folder']); ?>/datatables/dataTables.bootstrap.min.js"></script>
<?php endif; ?>
<script src="<?php echo desa_e($f['folder']); ?>/js/desa.js"></script>
</body>
</html>
