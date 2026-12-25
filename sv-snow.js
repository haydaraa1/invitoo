/* SEVORA — Winter Snowfall & Cold Atmosphere Effect (lightweight canvas) */
(function () {
  'use strict';
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (document.getElementById('svSnowCanvas')) return;

  function init() {
    if (!document.body || document.getElementById('svSnowCanvas')) return;
    var canvas = document.createElement('canvas');
    canvas.id = 'svSnowCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:18;pointer-events:none;display:block;';
    document.body.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    var count = w < 640 ? 48 : 88;
    var flakes = [];
    for (var i = 0; i < count; i++) {
      var r = Math.random() * 3.4 + 0.9;
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: r,
        vy: 0.45 + (r / 4.3) * 1.15 + Math.random() * 0.35,
        vx: (Math.random() - 0.5) * 0.45,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.016,
        alpha: 0.38 + Math.random() * 0.52,
        icy: Math.random() > 0.65
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.sway += f.swaySpeed;
        f.x += f.vx + Math.sin(f.sway) * 0.42;
        f.y += f.vy;

        if (f.y > h + 10) {
          f.y = -10;
          f.x = Math.random() * w;
        }
        if (f.x > w + 10) f.x = -10;
        if (f.x < -10) f.x = w + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        var grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 1.9);
        if (f.icy) {
          grad.addColorStop(0, 'rgba(224,242,255,' + f.alpha + ')');
          grad.addColorStop(0.55, 'rgba(186,216,255,' + (f.alpha * 0.45) + ')');
          grad.addColorStop(1, 'rgba(186,216,255,0)');
        } else {
          grad.addColorStop(0, 'rgba(255,255,255,' + f.alpha + ')');
          grad.addColorStop(0.55, 'rgba(240,235,255,' + (f.alpha * 0.4) + ')');
          grad.addColorStop(1, 'rgba(255,255,255,0)');
        }
        ctx.fillStyle = grad;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });
})();
