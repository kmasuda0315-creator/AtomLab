/**
 * 原子Lab — script.js
 * JavaScript インタラクション
 * 初心者でも読みやすいよう、丁寧にコメントを記載しています
 */

/* ============================================================
   DOMContentLoaded — ページ読み込み後に実行
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {

  // 各機能を初期化
  initNavScroll();       // スクロール時のナビスタイル変更
  initHamburger();       // モバイルメニュー開閉
  initScrollReveal();    // スクロールアニメーション
  initProgressBars();    // 進捗バーアニメーション
  initLogFilter();       // 研究ログフィルター
  initSmoothScroll();    // スムーズスクロール
  initBackToTop();       // ページトップへ戻る

});

/* ============================================================
   1. ナビゲーション — スクロールでスタイル変更
   ============================================================ */
function initNavScroll() {
  const header = document.getElementById('site-header');

  // スクロール量に応じてクラスを切り替える
  window.addEventListener('scroll', function () {
    if (window.scrollY > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }, { passive: true }); // passive:true でスクロールパフォーマンス向上
}

/* ============================================================
   2. ハンバーガーメニュー（モバイル用）
   ============================================================ */
function initHamburger() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  if (!hamburger || !mobileMenu) return;

  // ハンバーガーボタンをクリック
  hamburger.addEventListener('click', function () {
    const isOpen = hamburger.classList.toggle('is-open');

    if (isOpen) {
      // メニューを開く
      mobileMenu.classList.add('is-open');
      mobileMenu.setAttribute('aria-hidden', 'false');
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label', 'メニューを閉じる');
    } else {
      closeMenu();
    }
  });

  // メニュー内リンクをクリックしたら閉じる
  mobileLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // メニューを閉じる関数
  function closeMenu() {
    hamburger.classList.remove('is-open');
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'メニューを開く');
  }
}

/* ============================================================
   3. スクロールリビールアニメーション
   IntersectionObserver を使用（パフォーマンスに優れた方法）
   ============================================================ */
function initScrollReveal() {
  // .reveal クラスを持つ要素を全て取得
  const revealElements = document.querySelectorAll('.reveal');

  if (revealElements.length === 0) return;

  // IntersectionObserver の設定
  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // 要素が画面内に入ったらアニメーション開始
          entry.target.classList.add('is-visible');

          // 一度表示したら監視を解除（パフォーマンス最適化）
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,        // 要素の10%が見えたら発火
      rootMargin: '0px 0px -60px 0px' // 下から60px手前で発火
    }
  );

  // 全ての要素を監視対象に追加
  revealElements.forEach(function (el) {
    observer.observe(el);
  });
}

/* ============================================================
   4. 進捗バーアニメーション
   要素が画面内に入ったときに幅をアニメーション
   ============================================================ */
function initProgressBars() {
  const progressFills = document.querySelectorAll('.progress-fill');

  if (progressFills.length === 0) return;

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // CSS変数 --progress から実際の幅を適用
          const fill = entry.target;
          const targetWidth = fill.style.getPropertyValue('--progress') || '0%';
          fill.style.width = targetWidth;

          observer.unobserve(fill);
        }
      });
    },
    { threshold: 0.3 }
  );

  progressFills.forEach(function (fill) {
    // 初期状態は width: 0 にする（CSSで設定済み）
    observer.observe(fill);
  });
}

/* ============================================================
   5. 研究ログ フィルター機能
   タグボタンでカードを絞り込む
   ============================================================ */
function initLogFilter() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const logCards      = document.querySelectorAll('.log-card');

  if (filterButtons.length === 0 || logCards.length === 0) return;

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const filter = btn.getAttribute('data-filter'); // 'all' or カテゴリ名

      // ボタンのアクティブ状態を更新（ARIA含む）
      filterButtons.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      // カードの表示・非表示を切り替え
      logCards.forEach(function (card) {
        const category = card.getAttribute('data-category');

        if (filter === 'all' || category === filter) {
          // 表示する
          card.classList.remove('is-hidden');
          // 少し遅らせてリビールアニメーション
          setTimeout(function () {
            card.classList.add('is-visible');
          }, 50);
        } else {
          // 非表示にする
          card.classList.add('is-hidden');
          card.classList.remove('is-visible');
        }
      });
    });
  });
}

/* ============================================================
   6. スムーズスクロール
   ナビリンクをクリックしたときにヘッダー高さを考慮してスクロール
   ============================================================ */
function initSmoothScroll() {
  // ハッシュリンク（#で始まるhref）を全て取得
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = link.getAttribute('href');

      // "#" だけのリンクはスキップ
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      // ヘッダーの高さを取得してオフセット
      const header = document.getElementById('site-header');
      const headerHeight = header ? header.offsetHeight : 68;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight;

      window.scrollTo({
        top: targetTop,
        behavior: 'smooth'
      });
    });
  });
}

/* ============================================================
   7. ページトップへ戻るボタン
   一定量スクロールしたら表示する
   ============================================================ */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  // スクロール量が300pxを超えたらボタンを表示
  window.addEventListener('scroll', function () {
    if (window.scrollY > 300) {
      btn.classList.add('is-visible');
    } else {
      btn.classList.remove('is-visible');
    }
  }, { passive: true });

  // クリックでトップへ
  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ============================================================
   ユーティリティ：アクティブなナビリンクのハイライト
   スクロール位置に応じて現在のセクションのリンクをハイライト
   ============================================================ */
(function initActiveNav() {
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-links a[href^="#"]');

  if (sections.length === 0 || navLinks.length === 0) return;

  window.addEventListener('scroll', function () {
    const scrollY = window.scrollY;
    const header  = document.getElementById('site-header');
    const offset  = header ? header.offsetHeight + 20 : 88;

    let currentId = '';

    // 現在スクロール位置に対応するセクションを特定
    sections.forEach(function (section) {
      const sectionTop = section.offsetTop - offset;
      if (scrollY >= sectionTop) {
        currentId = section.getAttribute('id');
      }
    });

    // 対応するナビリンクにアクティブクラスを付与
    navLinks.forEach(function (link) {
      link.classList.remove('is-active');
      if (link.getAttribute('href') === '#' + currentId) {
        link.classList.add('is-active');
      }
    });
  }, { passive: true });
})();
