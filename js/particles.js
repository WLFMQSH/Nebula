/* ==========================================================================
   Nebula — 首屏星空粒子背景
   纯 Canvas 实现：缓动漂移、呼吸闪烁、鼠标视差、邻近连线
   ========================================================================== */

(function () {
  "use strict";

  var canvas = document.getElementById("starfield");
  if (!canvas) return;

  var ctx = canvas.getContext("2d");
  var TAU = Math.PI * 2;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function getPalette() {
    var isLight = document.documentElement.getAttribute("data-theme") === "light";
    return isLight
      ? {
          dots: ["rgba(48, 72, 165, ", "rgba(98, 78, 195, ", "rgba(24, 34, 66, "],
          link: "rgba(58, 82, 180, ",
          linkAlpha: 0.1,
          alphaScale: 0.7
        }
      : {
          dots: ["rgba(175, 195, 255, ", "rgba(140, 120, 255, ", "rgba(255, 255, 255, "],
          link: "rgba(122, 152, 255, ",
          linkAlpha: 0.15,
          alphaScale: 1
        };
  }

  var palette = getPalette();

  var width = 0;
  var height = 0;
  var dpr = 1;
  var particles = [];
  var rafId = 0;
  var lastTime = 0;
  var elapsed = 0;
  var running = false;
  var resizeTimer = 0;

  var pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  function createParticle(randomY) {
    var depth = 0.25 + Math.random() * 0.75;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + Math.random() * 40,
      r: 0.5 + Math.random() * 1.4 * depth,
      depth: depth,
      vx: (Math.random() - 0.5) * 0.14,
      vy: -(0.05 + Math.random() * 0.22) * depth,
      alpha: 0.22 + Math.random() * 0.62,
      twinkleSpeed: 0.35 + Math.random() * 1.3,
      phase: Math.random() * TAU,
      ci: Math.floor(Math.random() * 3)
    };
  }

  function seed() {
    var count = Math.round((width * height) / 14000);
    count = Math.max(38, Math.min(150, count));
    particles = [];
    for (var i = 0; i < count; i++) {
      particles.push(createParticle(true));
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    seed();
    if (reduceMotion) renderFrame(true);
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    var offsetX = pointer.x * 24;
    var offsetY = pointer.y * 24;
    var connect = width > 760;
    var maxDist = 116;
    var maxDistSq = maxDist * maxDist;
    var points = [];
    var i;
    var j;

    for (i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.y < -24) {
        p.y = height + 12;
        p.x = Math.random() * width;
      }
      if (p.x < -24) {
        p.x = width + 20;
      } else if (p.x > width + 24) {
        p.x = -20;
      }

      points.push({
        x: p.x + offsetX * p.depth,
        y: p.y + offsetY * p.depth,
        p: p
      });
    }

    if (connect) {
      ctx.lineWidth = 1;
      for (i = 0; i < points.length; i++) {
        for (j = i + 1; j < points.length; j++) {
          var dx = points[i].x - points[j].x;
          var dy = points[i].y - points[j].y;
          var distSq = dx * dx + dy * dy;
          if (distSq > maxDistSq) continue;

          var alpha = (1 - Math.sqrt(distSq) / maxDist) * palette.linkAlpha;
          ctx.strokeStyle = palette.link + alpha.toFixed(3) + ")";
          ctx.beginPath();
          ctx.moveTo(points[i].x, points[i].y);
          ctx.lineTo(points[j].x, points[j].y);
          ctx.stroke();
        }
      }
    }

    for (i = 0; i < points.length; i++) {
      var item = points[i];
      var star = item.p;
      var twinkle = reduceMotion ? 0.8 : 0.45 + 0.55 * Math.sin(elapsed * star.twinkleSpeed + star.phase);
      var opacity = Math.max(0.05, star.alpha * (0.3 + 0.7 * twinkle)) * palette.alphaScale;

      ctx.fillStyle = palette.dots[star.ci] + opacity.toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(item.x, item.y, star.r, 0, TAU);
      ctx.fill();
    }
  }

  function renderFrame(staticOnly) {
    if (!staticOnly) {
      elapsed += 0.016;
    }
    draw();
  }

  function tick(now) {
    if (!running) return;

    var delta = lastTime ? Math.min(48, now - lastTime) : 16;
    lastTime = now;
    elapsed += delta * 0.001;

    pointer.x += (pointer.tx - pointer.x) * 0.045;
    pointer.y += (pointer.ty - pointer.y) * 0.045;

    draw();
    rafId = window.requestAnimationFrame(tick);
  }

  function start() {
    if (running || reduceMotion) return;
    running = true;
    lastTime = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  window.addEventListener("pointermove", function (event) {
    var rect = canvas.getBoundingClientRect();
    pointer.tx = (event.clientX - rect.left) / rect.width - 0.5;
    pointer.ty = (event.clientY - rect.top) / rect.height - 0.5;
  }, { passive: true });

  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      resize();
      if (!running && !reduceMotion) start();
    }, 160);
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  });

  document.addEventListener("nebula:themechange", function () {
    palette = getPalette();
    draw();
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          start();
        } else {
          stop();
        }
      });
    }, { threshold: 0 }).observe(canvas);
  }

  resize();
  start();
})();
