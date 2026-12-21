/* Kolela — efeitos de Natal: saudação elegante + neve suave em canvas */
(function () {
  "use strict";

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var STAR =
    '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">' +
    '<path d="M8 1.2 9.55 6.45 14.8 8 9.55 9.55 8 14.8 6.45 9.55 1.2 8 6.45 6.45Z" ' +
    'fill="currentColor"/></svg>';

  function addGreeting() {
    var host = document.querySelector(".hero-copy, .page-hero-copy");
    if (!host || host.querySelector(".xmas-greeting")) return;
    var el = document.createElement("p");
    el.className = "xmas-greeting";
    el.innerHTML = STAR + "<span>Boas festas · Feliz Natal</span>";
    host.insertBefore(el, host.firstChild);
  }

  function addFooterNote() {
    var host = document.querySelector("footer .footer-bottom");
    if (!host || host.querySelector(".xmas-footer-note")) return;
    var el = document.createElement("p");
    el.className = "xmas-footer-note";
    el.innerHTML = STAR + "<span>Boas festas e um próspero Ano Novo</span>";
    host.appendChild(el);
  }

  addGreeting();
  addFooterNote();

  if (reduced || !document.createElement("canvas").getContext) return;

  var canvas = document.createElement("canvas");
  canvas.className = "xmas-snow";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  var ctx = canvas.getContext("2d");
  var flakes = [];
  var width = 0;
  var height = 0;
  var dpr = 1;
  var raf = 0;
  var last = 0;

  function targetCount() {
    return window.innerWidth < 640 ? 22 : 44;
  }

  function createFlake(randomY) {
    var gold = Math.random() < 0.16;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20,
      r: 1 + Math.random() * 2.4,
      vy: 12 + Math.random() * 26,
      drift: 6 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      spin: 0.4 + Math.random() * 0.8,
      alpha: 0.22 + Math.random() * 0.5,
      gold: gold
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var count = targetCount();
    if (flakes.length > count) flakes.length = count;
    while (flakes.length < count) flakes.push(createFlake(true));
  }

  function draw(now) {
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    ctx.clearRect(0, 0, width, height);

    for (var i = 0; i < flakes.length; i += 1) {
      var f = flakes[i];
      f.phase += f.spin * dt;
      f.y += f.vy * dt;
      f.x += Math.sin(f.phase) * f.drift * dt;

      if (f.y > height + 12) {
        f.y = -12;
        f.x = Math.random() * width;
      }
      if (f.x < -12) f.x = width + 12;
      if (f.x > width + 12) f.x = -12;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = f.gold
        ? "rgba(233, 200, 116, " + f.alpha + ")"
        : "rgba(255, 255, 255, " + f.alpha + ")";
      ctx.fill();
    }
  }

  function tick(now) {
    draw(now);
    raf = window.requestAnimationFrame(tick);
  }

  function start() {
    if (raf) return;
    last = 0;
    raf = window.requestAnimationFrame(tick);
  }

  function stop() {
    if (!raf) return;
    window.cancelAnimationFrame(raf);
    raf = 0;
  }

  resize();
  start();

  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else start();
  });
})();
