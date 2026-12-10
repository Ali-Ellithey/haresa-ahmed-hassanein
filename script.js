(function () {
  function swipe(el, onNext, onPrev) {
    if (!el) return;
    var x = null;
    el.addEventListener('pointerdown', function (e) { x = e.clientX; });
    el.addEventListener('pointerup', function (e) {
      if (x === null) return;
      var d = e.clientX - x;
      x = null;
      if (Math.abs(d) > 40) (d > 0 ? onNext : onPrev)();
    });
  }

  /* المنيو */
  var pages = document.querySelectorAll('.page');
  var tabs = document.querySelectorAll('.tabs button');
  var page = 0;

  function show(n, forward) {
    if (!pages.length) return;
    n = (n + pages.length) % pages.length;
    if (n === page) return;
    /* عربي: الصفحة التالية تدخل من الشمال */
    pages[n].style.transition = 'none';
    pages[n].style.setProperty('--shift', forward ? '-40px' : '40px');
    void pages[n].offsetWidth;
    pages[n].style.transition = '';
    pages[page].style.setProperty('--shift', forward ? '40px' : '-40px');
    pages[page].classList.remove('active');
    pages[n].classList.add('active');
    page = n;
    tabs.forEach(function (t, i) { t.setAttribute('aria-pressed', i === n); });
    var countEl = document.getElementById('count');
    if (countEl) countEl.textContent = (n + 1) + ' / ' + pages.length;
  }

  function next() { show(page + 1, true); }
  function prev() { show(page - 1, false); }

  var nextBtn = document.getElementById('next');
  var prevBtn = document.getElementById('prev');
  if (nextBtn) nextBtn.addEventListener('click', next);
  if (prevBtn) prevBtn.addEventListener('click', prev);

  document.querySelectorAll('[data-page]').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = Number(b.dataset.page);
      if (!isNaN(n)) show(n, n > page);
    });
  });

  swipe(document.querySelector('.book'), next, prev);

  /* السلايدر العلوي */
  var row = document.querySelector('#offers .slides-row');
  var dotsBox = document.querySelector('#offers .dots');
  if (row && dotsBox) {
    var slides = row.children;
    var i = 0;
    var pausedUntil = 0;

    function go(n, auto) {
      if (!slides.length) return;
      i = (n + slides.length) % slides.length;
      if (!auto) pausedUntil = Date.now() + 6000;
      row.style.transform = 'translateX(' + (i * 100) + '%)';
      Array.prototype.forEach.call(slides, function (s, k) { s.inert = k !== i; });
      Array.prototype.forEach.call(dotsBox.children, function (d, k) {
        if (k === i) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
    }

    dotsBox.innerHTML = '';
    Array.prototype.forEach.call(slides, function (_, k) {
      var d = document.createElement('button');
      d.type = 'button';
      d.setAttribute('aria-label', 'الشريحة ' + (k + 1));
      d.addEventListener('click', function () { go(k); });
      dotsBox.appendChild(d);
    });

    var navL = document.querySelector('#offers .nav.l');
    var navR = document.querySelector('#offers .nav.r');
    if (navL) navL.addEventListener('click', function () { go(i + 1); });
    if (navR) navR.addEventListener('click', function () { go(i - 1); });

    swipe(document.querySelector('#offers .track'), function () { go(i + 1); }, function () { go(i - 1); });
    go(0, true);

    setInterval(function () {
      if (!document.hidden && Date.now() >= pausedUntil) go(i + 1, true);
    }, 5500);
  }
})();

var MENU_PRODUCTS = [
  {
    name: 'بقلاوة كاسترد / مكسرات',
    sub: 'صينية شرقي مميزة',
    badge: 'الأكثر طلبًا',
    tag: 'صواني',
    href: '#menu',
    imgs: ['images/pojesshCusterd.png']
  },
  {
    name: 'بقلاوة بالمكسرات',
    sub: 'صينية مزينة باللوز والمكسرات',
    badge: 'منذ 1965',
    tag: 'صواني',
    href: '#menu',
    imgs: ['images/pojesshMkesret.png']
  },
  {
    name: 'هريسة بالمكسرات',
    sub: 'هريسة أحمد حسنين الأصلية',
    badge: 'طازج يوميًا',
    tag: 'صواني',
    href: '#menu',
    imgs: ['images/hrueshMkesret.png']
  },
  {
    name: 'صينية مشكل شرقي',
    sub: 'تشكيلة حلويات شرقية فاخرة',
    badge: 'متوفر الآن',
    tag: 'مشكل',
    href: '#menu',
    imgs: ['images/msakkkel.png']
  },
  {
    name: 'كنافة بالتمر',
    sub: 'قطع كنافة محشوة بالتمر',
    badge: 'مميز',
    tag: 'كنافة',
    href: '#menu',
    imgs: ['images/konefhTemr.png']
  }
];

document.addEventListener('DOMContentLoaded', function () {
  var SUB_ROTATE_MS = 3000;
  var SLIDER_AUTO_MS = 4500;
  var FALLBACK_IMG = 'images/hrueshMkesret.png';

  function escHtml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&')
      .replace(/</g, '<')
      .replace(/>/g, '>')
      .replace(/"/g, '"')
      .replace(/'/g, "'");
  }

  function normalizeImgs(item) {
    if (Array.isArray(item.imgs) && item.imgs.length) {
      return item.imgs.map(function (src) {
        return (src && String(src).trim()) || FALLBACK_IMG;
      });
    }
    return [FALLBACK_IMG];
  }

  var productsSliderRoot = document.getElementById('products-slider');
  var productsTrack = productsSliderRoot && productsSliderRoot.querySelector('.track');
  var rotators = [];

  if (productsTrack && Array.isArray(MENU_PRODUCTS) && MENU_PRODUCTS.length) {
    var lists = MENU_PRODUCTS.map(normalizeImgs);

    productsTrack.innerHTML =
      '<div class="slides-row">' +
      MENU_PRODUCTS.map(function (item, idx) {
        var imgList = lists[idx];
        return (
          '<a class="product-card" draggable="false" href="' + escHtml(item.href || '#menu') + '">' +
            '<div class="card-bg">' +
              '<img class="prod-rotator" src="' + escHtml(imgList[0]) + '" alt="' + escHtml(item.name) + '" draggable="false">' +
            '</div>' +
            (item.tag ? '<span class="tag-pill">' + escHtml(item.tag) + '</span>' : '') +
            '<b>' + escHtml(item.name) + '</b>' +
            (item.sub ? '<small>' + escHtml(item.sub) + '</small>' : '') +
            (item.badge ? '<span class="price-hint">' + escHtml(item.badge) + '</span>' : '') +
          '</a>'
        );
      }).join('') +
      '</div>';

    productsTrack.querySelectorAll('.product-card').forEach(function (cardEl, idx) {
      var imgEl = cardEl.querySelector('img.prod-rotator');
      var list = lists[idx];
      if (!imgEl || !list || list.length <= 1) return;

      imgEl.addEventListener('error', function () {
        imgEl.src = FALLBACK_IMG;
        imgEl.style.opacity = '1';
      });

      rotators.push({
        imgEl: imgEl,
        list: list.slice(),
        current: 0
      });
    });
  }

  if (rotators.length) {
    setInterval(function () {
      if (document.hidden) return;
      rotators.forEach(function (entry) {
        if (!entry.list || entry.list.length <= 1) return;
        var nextIndex = (entry.current + 1) % entry.list.length;
        var nextSrc = entry.list[nextIndex];

        var tester = new Image();
        tester.onload = function () {
          entry.current = nextIndex;
          entry.imgEl.style.opacity = '0.3';
          setTimeout(function () {
            entry.imgEl.src = nextSrc;
            entry.imgEl.style.opacity = '1';
          }, 180);
        };
        tester.onerror = function () {
          entry.list.splice(nextIndex, 1);
          if (entry.current >= entry.list.length) {
            entry.current = 0;
          }
        };
        tester.src = nextSrc;
      });
    }, SUB_ROTATE_MS);
  }

  if (productsSliderRoot) {
    var track = productsSliderRoot.querySelector('.track');
    var row = track && track.querySelector('.slides-row');
    var items = row && row.children;
    if (track && row && items && items.length) {
      var dotsContainer = productsSliderRoot.querySelector('.dots');
      var dots = [];
      var activeIdx = 0;
      var holdUntil = 0;
      var pointerStartX = 0;
      var isPointerDown = false;

      function stepSize() {
        var first = items[0];
        if (!first) return track.clientWidth;
        var gap = parseFloat(getComputedStyle(row).gap) || 14;
        return first.getBoundingClientRect().width + gap;
      }

      function maxSlideIndex() {
        var step = stepSize() || 1;
        var visible = Math.max(1, Math.floor(track.clientWidth / step));
        return Math.max(0, items.length - visible);
      }

      function pauseAuto() {
        holdUntil = Date.now() + 6000;
      }

      function updateSlider() {
        var maxIdx = maxSlideIndex();
        if (activeIdx > maxIdx) activeIdx = maxIdx;
        if (activeIdx < 0) activeIdx = 0;

        var rawOffset = activeIdx * stepSize();
        var maxOffset = Math.max(0, row.scrollWidth - track.clientWidth);
        var offset = Math.min(maxOffset, rawOffset);

        row.style.transform = 'translateX(' + offset + 'px)';
        dots.forEach(function (dot, i) {
          if (i === activeIdx) dot.setAttribute('aria-current', 'true');
          else dot.removeAttribute('aria-current');
        });
      }

      if (dotsContainer) {
        dotsContainer.innerHTML = '';
        for (var i = 0; i < items.length; i++) {
          (function (index) {
            var dotBtn = document.createElement('button');
            dotBtn.type = 'button';
            dotBtn.setAttribute('aria-label', 'المنتج ' + (index + 1));
            dotBtn.addEventListener('click', function () {
              pauseAuto();
              activeIdx = Math.min(index, maxSlideIndex());
              updateSlider();
            });
            dotsContainer.appendChild(dotBtn);
            dots.push(dotBtn);
          })(i);
        }
      }

      var prevBtn = productsSliderRoot.querySelector('.nav.r');
      var nextBtn = productsSliderRoot.querySelector('.nav.l');

      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          pauseAuto();
          activeIdx = activeIdx <= 0 ? maxSlideIndex() : activeIdx - 1;
          updateSlider();
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          pauseAuto();
          var maxIdx = maxSlideIndex();
          activeIdx = activeIdx >= maxIdx ? 0 : activeIdx + 1;
          updateSlider();
        });
      }

      track.addEventListener('pointerdown', function (ev) {
        pointerStartX = ev.clientX;
        isPointerDown = true;
        row.classList.add('no-anim');
      });

      window.addEventListener('pointerup', function (ev) {
        if (!isPointerDown) return;
        isPointerDown = false;
        row.classList.remove('no-anim');
        var deltaX = ev.clientX - pointerStartX;
        if (Math.abs(deltaX) > 35) {
          pauseAuto();
          if (deltaX > 0) {
            activeIdx = activeIdx <= 0 ? maxSlideIndex() : activeIdx - 1;
          } else {
            var maxIdx = maxSlideIndex();
            activeIdx = activeIdx >= maxIdx ? 0 : activeIdx + 1;
          }
          updateSlider();
        }
      });

      window.addEventListener('resize', updateSlider);
      updateSlider();

      setInterval(function () {
        if (document.hidden || Date.now() < holdUntil) return;
        var maxIdx = maxSlideIndex();
        activeIdx = activeIdx >= maxIdx ? 0 : activeIdx + 1;
        updateSlider();
      }, SLIDER_AUTO_MS);
    }
  }

  function copyTextSafe(text, onSuccess, onFail) {
    if (!text) {
      if (onFail) onFail();
      return;
    }

    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(function () {
        if (fallbackExecCopy(text)) onSuccess();
        else if (onFail) onFail();
      });
    } else if (fallbackExecCopy(text)) {
      onSuccess();
    } else if (onFail) {
      onFail();
    }
  }

  function fallbackExecCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.opacity = '0.01';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  document.addEventListener('click', function (e) {
    var copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      var originalLabel = copyBtn.getAttribute('data-label') || copyBtn.textContent.trim();
      copyBtn.setAttribute('data-label', originalLabel);

      var phoneNum = (copyBtn.getAttribute('data-copy') || '').trim();
      var boxId = copyBtn.getAttribute('data-code-target');
      var fullCode = '*9*7*' + phoneNum + '#';

      var cardEl = copyBtn.closest('.pm');
      var dialBtn = cardEl
        ? cardEl.querySelector('.voda-direct-btn, .voda-dial-btn')
        : null;

      if (boxId) {
        var box = document.getElementById(boxId);
        if (box) {
          box.classList.add('is-open');
          var ussdEl = box.querySelector('#voda-ussd');
          var copyCodeBtn = box.querySelector('[data-copy-code]');
          if (!dialBtn) {
            dialBtn = box.querySelector('.voda-direct-btn, .voda-dial-btn');
          }

          if (ussdEl) ussdEl.textContent = fullCode;
          if (copyCodeBtn) copyCodeBtn.setAttribute('data-copy-code', fullCode);
        }
      }

      if (dialBtn) {
        dialBtn.setAttribute('href', 'tel:' + encodeURIComponent(fullCode));
      }

      copyTextSafe(
        phoneNum,
        function () {
          copyBtn.textContent = 'تم النسخ ✓';
          setTimeout(function () {
            copyBtn.textContent = originalLabel;
          }, 2200);
        },
        function () {
          copyBtn.textContent = 'انسخ الرقم يدويًا';
          setTimeout(function () {
            copyBtn.textContent = originalLabel;
          }, 2200);
        }
      );
      return;
    }

    var codeBtn = e.target.closest('[data-copy-code]');
    if (codeBtn) {
      var codeLabel = codeBtn.getAttribute('data-label') || codeBtn.textContent.trim();
      codeBtn.setAttribute('data-label', codeLabel);
      var codeVal = (codeBtn.getAttribute('data-copy-code') || '').trim();

      copyTextSafe(
        codeVal,
        function () {
          codeBtn.textContent = 'تم نسخ الكود ✓';
          setTimeout(function () {
            codeBtn.textContent = codeLabel;
          }, 2200);
        },
        function () {
          codeBtn.textContent = 'انسخ الكود يدويًا';
          setTimeout(function () {
            codeBtn.textContent = codeLabel;
          }, 2200);
        }
      );
    }
  });
});