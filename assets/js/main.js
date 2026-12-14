(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  // Sticky header state
  var header = document.querySelector(".site-header");
  var onScroll = function () {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 10);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu
  var toggle = document.querySelector(".menu-toggle");
  if (toggle) {
    var setMenu = function (open) {
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", function () {
      setMenu(!document.body.classList.contains("menu-open"));
    });
    document.querySelectorAll(".mobile-menu a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });
  }

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Wrap large photos so they can unveil on scroll
  document.querySelectorAll("main img").forEach(function (img) {
    if (img.closest(".hero, .product__img, .gallery, .lightbox, .booking-frame")) return;
    var wrap = document.createElement("span");
    wrap.className = "unveil";
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
  });

  // Rows that reveal one by one
  document.querySelectorAll(".treat-list li, .price-table tbody tr, .small-quotes figure, .details > div").forEach(function (el) {
    el.setAttribute("data-reveal", "");
  });

  // Reveal on scroll, staggering elements that enter together
  var revealEls = document.querySelectorAll("[data-reveal], .unveil");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.setProperty("--d", Math.min(n++ * 0.09, 0.6) + "s");
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Gentle parallax on the hero photo
  var heroImg = document.querySelector(".hero__img > img");
  if (heroImg && !reduce) {
    var ticking = false;
    var parallax = function () {
      var y = Math.min(window.scrollY, window.innerHeight);
      heroImg.style.transform = "translate3d(0," + (y * 0.08).toFixed(1) + "px,0)";
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
    }, { passive: true });
  }

  // Testimonial slider
  document.querySelectorAll("[data-slider]").forEach(function (slider) {
    var slides = slider.querySelectorAll(".quote");
    var dotsWrap = slider.querySelector(".dots");
    if (!slides.length) return;
    var i = 0, timer;
    var dots = [];
    slides.forEach(function (_, n) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Show testimonial " + (n + 1));
      b.addEventListener("click", function () { go(n); restart(); });
      dotsWrap.appendChild(b);
      dots.push(b);
    });
    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        s.classList.toggle("is-active", k === i);
        s.setAttribute("aria-hidden", String(k !== i));
      });
      dots.forEach(function (d, k) { d.setAttribute("aria-current", String(k === i)); });
    }
    function restart() {
      clearInterval(timer);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        timer = setInterval(function () { go(i + 1); }, 7000);
      }
    }
    slider.querySelector("[data-prev]").addEventListener("click", function () { go(i - 1); restart(); });
    slider.querySelector("[data-next]").addEventListener("click", function () { go(i + 1); restart(); });
    slider.addEventListener("mouseenter", function () { clearInterval(timer); });
    slider.addEventListener("mouseleave", restart);
    go(0);
    restart();
  });

  // Gallery lightbox
  var gallery = document.querySelector("[data-gallery]");
  var lb = document.querySelector(".lightbox");
  if (gallery && lb) {
    var items = Array.prototype.slice.call(gallery.querySelectorAll("button"));
    var img = lb.querySelector("img");
    var idx = 0, lastFocus;
    var show = function (n) {
      idx = (n + items.length) % items.length;
      var src = items[idx].querySelector("img");
      img.src = src.currentSrc || src.src;
      img.alt = src.alt;
    };
    var open = function (n) {
      lastFocus = document.activeElement;
      show(n);
      lb.classList.add("is-open");
      lb.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      lb.querySelector(".lightbox__close").focus();
    };
    var close = function () {
      lb.classList.remove("is-open");
      lb.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    };
    items.forEach(function (b, n) { b.addEventListener("click", function () { open(n); }); });
    lb.querySelector(".lightbox__close").addEventListener("click", close);
    lb.querySelector(".lightbox__prev").addEventListener("click", function () { show(idx - 1); });
    lb.querySelector(".lightbox__next").addEventListener("click", function () { show(idx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  }

  // Footer year
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
