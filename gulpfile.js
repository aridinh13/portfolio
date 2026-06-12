const gulp = require('gulp');
const cleanCSS = require('gulp-clean-css');
const uglify = require('gulp-uglify');
const rename = require('gulp-rename');
const concat = require('gulp-concat');
const autoprefixer = require('gulp-autoprefixer');
const imagemin = require('gulp-imagemin');
const notify = require('gulp-notify');
const plumber = require('gulp-plumber');
const sourcemaps = require('gulp-sourcemaps');
const del = require('del');

// ========================================
// CONFIGURATION
// ========================================
const paths = {
  styles: {
    src: 'style.css',
    dest: 'dist/css'
  },
  scripts: {
    src: 'script.js',
    dest: 'dist/js'
  },
  images: {
    src: 'images/**/*',
    dest: 'dist/images'
  },
  html: {
    src: '*.html',
    dest: 'dist'
  },
  data: {
    src: 'data/**/*',
    dest: 'dist/data'
  }
};

// ========================================
// ERROR HANDLER
// ========================================
const errorHandler = (error) => {
  console.error('Error:', error.message);
  notify.onError({
    title: 'Gulp Error',
    message: error.message
  })(error);
};

// ========================================
// CSS TASKS
// ========================================
gulp.task('styles', function() {
  return gulp.src(paths.styles.src)
    .pipe(plumber({ errorHandler: errorHandler }))
    .pipe(sourcemaps.init())
    .pipe(autoprefixer({
      cascade: false,
      overrideBrowserslist: ['last 2 versions', 'ie >= 11']
    }))
    .pipe(cleanCSS({ compatibility: 'ie11' }))
    .pipe(rename({ suffix: '.min' }))
    .pipe(sourcemaps.write('.'))
    .pipe(gulp.dest(paths.styles.dest))
    .pipe(notify({ message: 'CSS minified successfully!' }));
});

// ========================================
// JAVASCRIPT TASKS
// ========================================
gulp.task('scripts', function() {
  return gulp.src(paths.scripts.src)
    .pipe(plumber({ errorHandler: errorHandler }))
    .pipe(sourcemaps.init())
    .pipe(uglify({
      compress: {
        drop_console: false
      }
    }))
    .pipe(rename({ suffix: '.min' }))
    .pipe(sourcemaps.write('.'))
    .pipe(gulp.dest(paths.scripts.dest))
    .pipe(notify({ message: 'JS minified successfully!' }));
});

// ========================================
// IMAGE OPTIMIZATION
// ========================================
gulp.task('images', function() {
  return gulp.src(paths.images.src, { allowEmpty: true })
    .pipe(plumber({ errorHandler: errorHandler }))
    .pipe(imagemin([
      imagemin.gifsicle({ interlaced: true }),
      imagemin.mozjpeg({ quality: 75, progressive: true }),
      imagemin.optipng({ optimizationLevel: 5 }),
      imagemin.svgo({
        plugins: [
          { removeViewBox: false },
          { cleanupIDs: false }
        ]
      })
    ]))
    .pipe(gulp.dest(paths.images.dest))
    .pipe(notify({ message: 'Images optimized!' }));
});

// ========================================
// HTML & DATA COPY TASKS
// ========================================
gulp.task('copy-html', function() {
  return gulp.src(paths.html.src)
    .pipe(gulp.dest(paths.html.dest))
    .pipe(notify({ message: 'HTML files copied!' }));
});

gulp.task('copy-data', function() {
  return gulp.src(paths.data.src, { allowEmpty: true })
    .pipe(gulp.dest(paths.data.dest))
    .pipe(notify({ message: 'Data files copied!' }));
});

// ========================================
// CLEAN TASK
// ========================================
gulp.task('clean', function() {
  return del(['dist/']);
});

// ========================================
// WATCH TASK
// ========================================
gulp.task('watch', function() {
  gulp.watch(paths.styles.src, gulp.series('styles'));
  gulp.watch(paths.scripts.src, gulp.series('scripts'));
  gulp.watch(paths.images.src, gulp.series('images'));
  gulp.watch(paths.html.src, gulp.series('copy-html'));
  gulp.watch(paths.data.src, gulp.series('copy-data'));
  console.log('👀 Watching files for changes...');
});

// ========================================
// BUILD TASK
// ========================================
gulp.task('build', gulp.series(
  'clean',
  gulp.parallel('styles', 'scripts', 'images', 'copy-html', 'copy-data'),
  function(done) {
    console.log('✅ Build complete!');
    done();
  }
));

// ========================================
// DEFAULT TASK
// ========================================
gulp.task('default', gulp.series('build', 'watch', function(done) {
  console.log('🚀 Development mode started. Watching for changes...');
  done();
}));

// ========================================
// PRODUCTION BUILD TASK
// ========================================
gulp.task('prod', gulp.series('build', function(done) {
  console.log('✨ Production build complete in ./dist/');
  done();
}));
