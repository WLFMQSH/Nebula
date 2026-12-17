/* ==========================================================================
   Nebula — 交互逻辑
   1) 接入你的 GitHub 仓库：只需修改下方 CONFIG
   ========================================================================== */

var CONFIG = {
  owner: "WLFMQSH",         // GitHub 用户名或组织名
  repo: "Nebula",           // 仓库名
  email: "hi@nebula.app",   // 联系邮箱
  download: "https://github.com/WLFMQSH/Nebula/releases/download/v1.0.0/Nebula-1.0.0-Setup.exe"  // 下载直链（GitHub Releases）；留空则不跳转
};

(function () {
  "use strict";

  var REPO_URL = "https://github.com/" + CONFIG.owner + "/" + CONFIG.repo;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var repoState = null;

  /* ---------- 工具函数 ---------- */

  function mulberry32(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function formatCount(value) {
    if (typeof value !== "number") return "—";
    if (value < 1000) return String(value);
    var k = value / 1000;
    return (k >= 10 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, "")) + "k";
  }

  function formatDate(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    var pad = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "." + pad(d.getMonth() + 1) + "." + pad(d.getDate());
  }

  function store(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      /* 本地文件直接打开时可能不可用，忽略即可 */
    }
  }

  function readStore(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  /* ---------- 链接与仓库信息注入 ---------- */

  function bindLinks() {
    document.querySelectorAll("[data-repo-link]").forEach(function (el) {
      el.setAttribute("href", REPO_URL);
    });
    document.querySelectorAll("[data-repo-discuss]").forEach(function (el) {
      el.setAttribute("href", REPO_URL + "/discussions");
    });
    document.querySelectorAll("[data-repo-changelog]").forEach(function (el) {
      el.setAttribute("href", REPO_URL + "/releases");
    });
    document.querySelectorAll("[data-repo-docs]").forEach(function (el) {
      el.setAttribute("href", REPO_URL + "#readme");
    });
    document.querySelectorAll("[data-repo-owner-link]").forEach(function (el) {
      el.setAttribute("href", "https://github.com/" + CONFIG.owner);
    });
    document.querySelectorAll("[data-email-link]").forEach(function (el) {
      el.setAttribute("href", "mailto:" + CONFIG.email);
      el.textContent = CONFIG.email;
    });
    document.querySelectorAll("[data-repo-owner]").forEach(function (el) {
      el.textContent = CONFIG.owner;
    });
    document.querySelectorAll("[data-repo-name]").forEach(function (el) {
      el.textContent = CONFIG.repo;
    });
    var download = document.querySelector('.action-card[href="#download"]');
    if (download) {
      if (CONFIG.download) {
        download.setAttribute("href", CONFIG.download);
        download.setAttribute("download", "");
      } else {
        /* 下载直链暂时留空：点击不跳转，也不兜底到 GitHub */
        download.removeAttribute("href");
        download.setAttribute("aria-disabled", "true");
        download.classList.add("is-disabled");
        download.addEventListener("click", function (e) {
          e.preventDefault();
        });
      }
    }
  }

  var LANG_COLORS = {
    JavaScript: "#f1e05a",
    TypeScript: "#3178c6",
    Python: "#3572a5",
    Rust: "#dea584",
    Go: "#00add8",
    Java: "#b07219",
    Kotlin: "#a97bff",
    Swift: "#f05138",
    C: "#8f8f8f",
    "C++": "#f34b7d",
    "C#": "#178600",
    HTML: "#e34c26",
    CSS: "#563d7c",
    Vue: "#41b883",
    Shell: "#89e051"
  };

  function setStat(name, value) {
    var el = document.querySelector('[data-stat="' + name + '"]');
    if (el) el.textContent = value;
  }

  function renderLiveState() {
    var label = document.querySelector("[data-live-label]");
    var card = document.getElementById("repoCard");
    if (!label) return;

    if (repoState) {
      label.setAttribute("data-i18n", "repo.live");
      label.textContent = window.NebulaI18N.t("repo.live");
      if (card) card.classList.remove("is-offline");
    } else {
      label.removeAttribute("data-i18n");
      label.textContent = window.NebulaI18N.t("repo.offline");
      if (card) card.classList.add("is-offline");
    }
  }

  function renderRepo() {
    if (!repoState) {
      renderLiveState();
      return;
    }

    setStat("stars", repoState.stars);
    setStat("forks", repoState.forks);
    setStat("issues", repoState.issues);

    var desc = document.querySelector("[data-repo-desc]");
    if (desc && repoState.description) desc.textContent = repoState.description;

    var langName = document.querySelector("[data-lang-name]");
    if (langName) langName.textContent = repoState.language || "—";

    var langDot = document.querySelector("[data-lang-dot]");
    if (langDot) {
      langDot.style.background = LANG_COLORS[repoState.language] || "rgba(255,255,255,.35)";
      langDot.style.boxShadow = "0 0 10px " + (LANG_COLORS[repoState.language] || "rgba(255,255,255,.2)");
    }

    var updated = document.querySelector("[data-repo-updated]");
    if (updated) updated.textContent = repoState.updated;

    renderLiveState();
  }

  function loadRepo() {
    var api = "https://api.github.com/repos/" + CONFIG.owner + "/" + CONFIG.repo;

    fetch(api, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("GitHub API " + res.status);
        return res.json();
      })
      .then(function (data) {
        repoState = {
          stars: formatCount(data.stargazers_count),
          forks: formatCount(data.forks_count),
          issues: formatCount(data.open_issues_count),
          description: data.description || "",
          language: data.language || "",
          updated: formatDate(data.pushed_at)
        };
        renderRepo();
      })
      .catch(function () {
        repoState = null;
        renderRepo();
      });
  }

  /* ---------- 提交活跃度热力图（装饰性） ---------- */

  function buildHeat() {
    var heat = document.getElementById("heat");
    if (!heat) return;

    var seed = 20240617;
    for (var i = 0; i < (CONFIG.owner + CONFIG.repo).length; i++) {
      seed = (seed * 31 + (CONFIG.owner + CONFIG.repo).charCodeAt(i)) | 0;
    }

    var random = mulberry32(seed);
    var rows = 7;
    var columns = 40;
    var fragment = document.createDocumentFragment();

    for (var c = 0; c < columns; c++) {
      for (var r = 0; r < rows; r++) {
        var level = Math.floor(Math.pow(random(), 1.9) * 5);
        if (level > 4) level = 4;
        var cell = document.createElement("i");
        cell.setAttribute("data-level", String(level));
        fragment.appendChild(cell);
      }
    }

    heat.innerHTML = "";
    heat.appendChild(fragment);
  }

  /* ---------- 页脚二维码（占位图案，替换为真实图片即可） ---------- */

  function drawQR() {
    var canvas = document.getElementById("qrCanvas");
    if (!canvas) return;

    var ctx = canvas.getContext("2d");
    var size = canvas.width;
    var modules = 25;
    var pad = 9;
    var cell = (size - pad * 2) / modules;
    var random = mulberry32(88123);

    var isLight = document.documentElement.getAttribute("data-theme") === "light";
    var moduleColor = isLight ? "rgba(17, 25, 46, 0.6)" : "rgba(214, 226, 255, 0.5)";
    var finderColor = isLight ? "rgba(17, 25, 46, 0.76)" : "rgba(214, 226, 255, 0.6)";
    var centerColor = isLight ? "rgba(255, 255, 255, 0.96)" : "rgba(8, 12, 22, 0.94)";

    ctx.clearRect(0, 0, size, size);

    function inFinder(mx, my) {
      return (mx < 8 && my < 8) ||
        (mx > modules - 9 && my < 8) ||
        (mx < 8 && my > modules - 9);
    }

    ctx.fillStyle = moduleColor;
    for (var my = 0; my < modules; my++) {
      for (var mx = 0; mx < modules; mx++) {
        if (inFinder(mx, my)) continue;
        if (random() < 0.48) {
          ctx.fillRect(pad + mx * cell, pad + my * cell, cell * 0.86, cell * 0.86);
        }
      }
    }

    function drawFinder(offsetX, offsetY) {
      var x = pad + offsetX * cell;
      var y = pad + offsetY * cell;
      var outer = cell * 7;
      ctx.strokeStyle = finderColor;
      ctx.lineWidth = cell * 0.86;
      ctx.strokeRect(x + ctx.lineWidth / 2, y + ctx.lineWidth / 2,
        outer - ctx.lineWidth, outer - ctx.lineWidth);
      ctx.fillStyle = finderColor;
      ctx.fillRect(x + cell * 2.1, y + cell * 2.1, cell * 2.8, cell * 2.8);
    }

    drawFinder(0, 0);
    drawFinder(modules - 7, 0);
    drawFinder(0, modules - 7);

    var center = size / 2;
    ctx.fillStyle = centerColor;
    ctx.beginPath();
    ctx.arc(center, center, cell * 3.1, 0, Math.PI * 2);
    ctx.fill();

    var gradient = ctx.createLinearGradient(center - 10, center - 10, center + 10, center + 10);
    gradient.addColorStop(0, "#a8bcff");
    gradient.addColorStop(1, "#7b5cff");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(center, center, cell * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ---------- 导航与滚动效果 ---------- */

  function initHeader() {
    var header = document.getElementById("siteHeader");
    if (!header) return;

    var ticking = false;
    function update() {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });

    update();
  }

  function initHeroParallax() {
    var inner = document.getElementById("heroInner");
    if (!inner || reduceMotion) return;

    var ticking = false;
    function update() {
      var y = window.scrollY;
      var limit = window.innerHeight;
      if (y < limit) {
        var progress = Math.min(1, y / limit);
        inner.style.transform = "translate3d(0, " + (y * 0.16).toFixed(2) + "px, 0)";
        inner.style.opacity = String(1 - progress * 0.95);
      } else {
        inner.style.transform = "translate3d(0, " + (limit * 0.16).toFixed(2) + "px, 0)";
        inner.style.opacity = "0.05";
      }
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });

    update();
  }

  function initReveal() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    items.forEach(function (el) { observer.observe(el); });
  }

  function initSpotlight() {
    var cards = document.querySelectorAll(".action-card, .feature-card, .repo-card");

    cards.forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        var x = ((event.clientX - rect.left) / rect.width) * 100;
        var y = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", x.toFixed(1) + "%");
        card.style.setProperty("--my", y.toFixed(1) + "%");
      }, { passive: true });
    });
  }

  /* ---------- 语言切换 ---------- */

  /* ---------- 分段控件：滑块位移与拖拽 ---------- */

  function segOptions(control) {
    return control.querySelectorAll("[data-theme-option], [data-lang]");
  }

  function segMetrics(control) {
    var opts = segOptions(control);
    if (!opts.length) return null;
    var step = opts.length > 1 ? opts[1].offsetLeft - opts[0].offsetLeft : opts[0].offsetWidth;
    return { opts: opts, first: opts[0], step: step || opts[0].offsetWidth };
  }

  function setSegIndex(control, index) {
    var m = segMetrics(control);
    if (!m) return;
    var i = Math.max(0, Math.min(m.opts.length - 1, index));
    control.style.setProperty("--tx", (i * m.step).toFixed(1) + "px");
  }

  function initSegmented() {
    document.querySelectorAll(".theme-switch, .lang-switch").forEach(function (control) {
      var thumb = control.querySelector(".theme-thumb, .lang-thumb");
      var start = null;
      var moved = false;
      var raf = 0;
      var point = null;

      function follow(clientX) {
        var m = segMetrics(control);
        if (!m) return;

        var rect = m.first.getBoundingClientRect();
        var max = (m.opts.length - 1) * m.step;
        var raw = clientX - rect.left - rect.width / 2;
        var tx = Math.max(0, Math.min(max, raw));

        control.style.setProperty("--tx", tx.toFixed(1) + "px");

        // 高光从触点向整块玻璃扩散
        if (thumb) {
          var box = thumb.getBoundingClientRect();
          var lx = ((clientX - box.left) / box.width) * 100;
          control.style.setProperty("--lx", Math.max(0, Math.min(100, lx)).toFixed(1) + "%");
        }

        var index = Math.max(0, Math.min(m.opts.length - 1, Math.round(raw / m.step)));
        m.opts.forEach(function (opt, i) {
          opt.classList.toggle("is-preview", i === index);
        });
      }

      function onMove(event) {
        if (!start) return;
        if (!moved) {
          if (Math.abs(event.clientX - start.x) < 4) return;
          moved = true;
          control.classList.add("is-dragging");
        }
        event.preventDefault();
        point = event.clientX;
        if (raf) return;
        raf = window.requestAnimationFrame(function () {
          raf = 0;
          if (point === null) return;
          follow(point);
          point = null;
        });
      }

      function onUp() {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);

        control.classList.remove("is-pressing");
        start = null;

        if (!moved) return;

        var target = control.querySelector(".is-preview");
        control.classList.remove("is-dragging");
        segOptions(control).forEach(function (opt) { opt.classList.remove("is-preview"); });
        moved = false;

        // 松手才提交，复用既有的选中逻辑
        if (target) target.click();
      }

      control.addEventListener("pointerdown", function (event) {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        start = { x: event.clientX, y: event.clientY };
        moved = false;
        control.classList.add("is-pressing");
        window.addEventListener("pointermove", onMove, { passive: false });
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      });

      window.addEventListener("resize", function () {
        var opts = segOptions(control);
        var active = control.querySelector(".is-active");
        var index = 0;
        opts.forEach(function (opt, i) { if (opt === active) index = i; });
        setSegIndex(control, index);
      }, { passive: true });
    });
  }

  function initLang() {
    var toggle = document.getElementById("langSwitch");
    if (!toggle || !window.NebulaI18N) return;

    var options = toggle.querySelectorAll(".lang-opt");

    function paint(lang) {
      var index = 0;
      options.forEach(function (opt, i) {
        var active = opt.getAttribute("data-lang") === lang;
        opt.classList.toggle("is-active", active);
        opt.setAttribute("aria-pressed", active ? "true" : "false");
        if (active) index = i;
      });
      setSegIndex(toggle, index);
    }

    function set(lang, persist) {
      window.NebulaI18N.apply(lang);
      paint(lang);
      if (persist) store("nebula-lang", lang);
    }

    var saved = readStore("nebula-lang");
    set(saved === "en" ? "en" : "zh", false);

    toggle.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-lang]");
      if (!btn) return;
      set(btn.getAttribute("data-lang"), true);
    });

    document.addEventListener("nebula:langchange", function () {
      renderLiveState();
      if (repoState) renderRepo();
    });
  }

  /* ---------- 主题：浅色 / 深色 / 跟随系统 ---------- */

  var THEME_MODES = ["light", "dark", "system"];
  var THEME_COLORS = { light: "#f5f6fb", dark: "#04060d" };

  function initTheme() {
    var root = document.documentElement;
    var toggle = document.getElementById("themeSwitch");
    var media = window.matchMedia("(prefers-color-scheme: dark)");
    var options = toggle ? toggle.querySelectorAll("[data-theme-option]") : [];

    function resolve(mode) {
      return mode === "system" ? (media.matches ? "dark" : "light") : mode;
    }

    function updateMetaColor(resolved) {
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", THEME_COLORS[resolved] || THEME_COLORS.dark);
    }

    function paint(mode) {
      if (!toggle) return;
      setSegIndex(toggle, Math.max(0, THEME_MODES.indexOf(mode)));
      options.forEach(function (btn) {
        var active = btn.getAttribute("data-theme-option") === mode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    function apply(mode, persist) {
      if (THEME_MODES.indexOf(mode) === -1) mode = "system";

      var previous = root.getAttribute("data-theme");
      var resolved = resolve(mode);

      root.setAttribute("data-theme-mode", mode);
      root.setAttribute("data-theme", resolved);

      paint(mode);
      updateMetaColor(resolved);
      drawQR();

      if (persist) store("nebula-theme", mode);

      if (previous && previous !== resolved) {
        document.dispatchEvent(new CustomEvent("nebula:themechange", {
          detail: { theme: resolved }
        }));
      }
    }

    if (toggle) {
      toggle.addEventListener("click", function (event) {
        var btn = event.target.closest("[data-theme-option]");
        if (!btn) return;
        apply(btn.getAttribute("data-theme-option"), true);
      });
    }

    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", function () {
        if (root.getAttribute("data-theme-mode") === "system") apply("system", false);
      });
    }

    apply(root.getAttribute("data-theme-mode") || readStore("nebula-theme") || "system", false);
  }

  /* ---------- 首屏大标题：跟随鼠标的取色镜 ---------- */

  function initTitleLens() {
    var title = document.querySelector(".hero-title");
    if (!title) return;

    // 仅在支持真正悬停的精细指针设备上启用
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    var raf = 0;
    var pending = null;
    var rect = null;

    function flush() {
      raf = 0;
      if (!pending) return;
      title.style.setProperty("--tx", pending.x.toFixed(1) + "px");
      title.style.setProperty("--ty", pending.y.toFixed(1) + "px");
      pending = null;
    }

    function track(event) {
      if (!rect) rect = title.getBoundingClientRect();
      pending = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (!raf) raf = window.requestAnimationFrame(flush);
    }

    title.addEventListener("pointerenter", function (event) {
      rect = title.getBoundingClientRect();
      track(event);
      title.classList.add("is-hovering");
    });

    title.addEventListener("pointermove", track);

    title.addEventListener("pointerleave", function () {
      title.classList.remove("is-hovering");
      if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
      pending = null;
      rect = null;
    });

    window.addEventListener("resize", function () {
      rect = null;
    }, { passive: true });
  }

  /* ---------- 液态玻璃：镜面高光跟随指针 ---------- */

  function initGlassSpecular() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    // 导航条与所有液态玻璃控件共用同一套指针镜面高光
    var targets = document.querySelectorAll(".header-inner, [data-glass]");

    targets.forEach(function (el) {
      var rect = null;
      var raf = 0;
      var point = null;

      el.addEventListener("pointerenter", function () {
        rect = el.getBoundingClientRect();
      });

      el.addEventListener("pointermove", function (event) {
        if (!rect) rect = el.getBoundingClientRect();
        point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        if (raf) return;

        raf = window.requestAnimationFrame(function () {
          raf = 0;
          if (!point) return;
          el.style.setProperty("--gx", point.x.toFixed(1) + "px");
          el.style.setProperty("--gy", point.y.toFixed(1) + "px");
          point = null;
        });
      }, { passive: true });

      el.addEventListener("pointerleave", function () {
        rect = null;
      });
    });
  }

  /* ---------- 启动 ---------- */

  function init() {
    bindLinks();

    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());

    initTheme();
    initHeader();
    initHeroParallax();
    initReveal();
    initSpotlight();
    initTitleLens();
    initGlassSpecular();

    buildHeat();
    drawQR();

    loadRepo();
    initLang();
    initSegmented();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
