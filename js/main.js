/* =============================================================================
   PROJECT SUNSHINE — engine
   No frameworks. No build step. No CDN for logic. Open the folder, it works.
   ============================================================================= */
(function () {
  "use strict";

  var C = window.CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var rand = function (a, b) { return a + Math.random() * (b - a); };

  /* ===========================================================================
     TIME-OF-DAY THEME
     =========================================================================== */
  (function theme() {
    var h = new Date().getHours();
    var t = "day";
    if (h >= 4 && h < 7) t = "dawn";
    else if (h >= 7 && h < 17) t = "day";
    else if (h >= 17 && h < 20) t = "dusk";
    else t = "night";
    document.body.setAttribute("data-theme", t);
  })();

  /* ===========================================================================
     CUSTOM CURSOR
     =========================================================================== */
  (function cursor() {
    if (!window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
    var dot = $("#cursorDot"), ring = $("#cursorRing");
    var x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY;
      dot.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-50%)";
    });
    (function loop() {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      ring.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)";
      requestAnimationFrame(loop);
    })();
    addEventListener("pointerover", function (e) {
      var hot = e.target.closest("a,button,.cake,.dot,.reel-nav,[role=button]");
      ring.classList.toggle("is-hot", !!hot);
    });
  })();

  /* ===========================================================================
     AUDIO — removed by request. Silent no-op stub keeps every call site safe.
     =========================================================================== */
  var Audio = {
    init: function () {}, sfx: function () {}, startAmbient: function () {},
    setMuted: function () {}, isMuted: function () { return true; }
  };

  /* ===========================================================================
     SCROLL PROGRESS
     =========================================================================== */
  var progressFill = $("#progressFill");
  addEventListener("scroll", function () {
    var max = document.documentElement.scrollHeight - innerHeight;
    progressFill.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
  }, { passive: true });

  /* ===========================================================================
     GENERIC REVEAL-ON-SCROLL
     =========================================================================== */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("in"); });
  }, { threshold: 0.18 });
  function watch(el) { if (el) { el.classList.add("reveal"); io.observe(el); } }

  /* ===========================================================================
     ACT 1 — THE AWAKENING
     =========================================================================== */
  (function act1() {
    var nameEl = $("#loaderName"), name = C.name || "Sakshi";
    nameEl.setAttribute("aria-label", name);
    name.split("").forEach(function (c, i) {
      var s = document.createElement("span");
      s.className = "ch"; s.textContent = c;
      s.style.animationDelay = (0.25 + i * 0.13) + "s";
      nameEl.appendChild(s);
      setTimeout(function () { s.classList.add("in"); }, 250 + i * 130);
    });
    var whisper = $("#loaderWhisper");
    whisper.textContent = C.openingWhisper || "";
    setTimeout(function () { whisper.classList.add("in"); }, 250 + name.length * 130 + 200);
    var begin = $("#beginBtn");
    setTimeout(function () { begin.classList.add("in"); }, 250 + name.length * 130 + 900);

    function go() {
      if (document.body.classList.contains("begun")) return;
      document.body.classList.add("begun");
      Audio.init(); Audio.sfx("chime"); Audio.startAmbient();
      var sun = $("#sun");
      sun.classList.add("bloom");
      sun.style.transition = "transform 1.1s cubic-bezier(.22,1,.36,1), opacity 1s ease";
      sun.style.transform = "scale(140)";
      sun.style.opacity = "0";
      setTimeout(function () {
        document.body.classList.remove("is-loading");
        $("#loader").style.display = "none";
        $("#experience").setAttribute("aria-hidden", "false");
        startHeroBurst();
      }, 950);
    }
    begin.addEventListener("click", go);
    $("#loader").addEventListener("click", function (e) {
      if (begin.classList.contains("in")) go();
    });
  })();

  /* ===========================================================================
     ACT 2 — THE BURST / HERO
     =========================================================================== */
  function splitFly(el, text, fromTop) {
    el.innerHTML = "";
    text.split("").forEach(function (c) {
      var s = document.createElement("span");
      s.className = "fly";
      s.textContent = c === " " ? " " : c;
      var dx = rand(-1, 1) * innerWidth * 0.7;
      var dy = (fromTop ? -1 : 1) * rand(0.4, 1) * innerHeight;
      s.style.transform = "translate(" + dx + "px," + dy + "px) rotate(" + rand(-90, 90) + "deg) scale(.4)";
      el.appendChild(s);
    });
    return $$(".fly", el);
  }
  var l1 = splitFly($("#heroLine1"), C.fullTitle || "Happy Birthday,", true);
  var l2 = splitFly($("#heroLine2"), C.titleName || "Sakshi Didi", false);

  function settleHero() {
    var all = l1.concat(l2);
    all.forEach(function (s, i) {
      s.style.transition = "transform 1.1s cubic-bezier(.34,1.56,.64,1) " +
        (0.15 + i * 0.045) + "s, opacity .6s ease " + (0.15 + i * 0.045) + "s";
      s.style.transform = "translate(0,0) rotate(0) scale(1)";
      s.style.opacity = "1";
      s.style.setProperty("--bob", (i * 0.11).toFixed(2) + "s");
    });
    setTimeout(function () { $(".hero-sub").classList.add("in"); }, 1400);
    // once every letter has landed, let the title "breathe" + sheen + bob
    setTimeout(function () { $("#heroTilt").classList.add("alive"); },
      1700 + all.length * 55);
  }

  // drifting hearts & sparkles behind the hero
  (function heroDecor() {
    if (REDUCED) return;
    var wrap = document.createElement("div");
    wrap.className = "hero-decor"; wrap.setAttribute("aria-hidden", "true");
    var HEART = '<svg viewBox="0 0 24 24"><path d="M12 21C-4 10 4.5.5 12 7.5 19.5.5 28 10 12 21z"/></svg>';
    for (var i = 0; i < 18; i++) {
      var el = document.createElement("i");
      var spark = Math.random() < 0.45;
      var sz = spark ? rand(5, 11) : rand(16, 34);
      el.style.left = rand(2, 96) + "%";
      el.style.width = sz + "px";
      el.style.height = sz + "px";
      el.style.animationDuration = rand(9, 18) + "s";
      el.style.animationDelay = (-rand(0, 16)) + "s";
      el.style.setProperty("--sway", rand(-70, 70) + "px");
      if (spark) el.className = "spk";
      else el.innerHTML = HEART;
      wrap.appendChild(el);
    }
    $("#hero").insertBefore(wrap, $("#hero").firstChild);
  })();

  // rotating subtitle word
  (function rotator() {
    var words = C.subtitleWords || ["sister"], el = $("#heroWord"), i = 0;
    el.textContent = words[0];
    setInterval(function () {
      i = (i + 1) % words.length;
      el.classList.remove("swap"); void el.offsetWidth;
      el.textContent = words[i]; el.classList.add("swap");
    }, 2400);
  })();

  // reusable particle engine — hand-shaped petals & stars with physics
  var heroFX = (function () {
    var cv = $("#burstCanvas"), x = cv.getContext("2d");
    var parts = [], running = false;
    function size() {
      cv.width = innerWidth * devicePixelRatio;
      cv.height = innerHeight * devicePixelRatio;
      x.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    }
    size(); addEventListener("resize", size);
    var COLORS = ["#FFB4A2", "#E5989B", "#FFCDB2", "#FFD700", "#FFA07A"];
    function petal(p) {
      x.beginPath(); x.moveTo(0, 0);
      x.quadraticCurveTo(p.r, -p.r, 0, -p.r * 2);
      x.quadraticCurveTo(-p.r, -p.r, 0, 0); x.fill();
    }
    function star(p) {
      x.beginPath();
      for (var i = 0; i < 5; i++) {
        var o = i * (Math.PI * 2 / 5) - Math.PI / 2;
        x.lineTo(Math.cos(o) * p.r, Math.sin(o) * p.r);
        x.lineTo(Math.cos(o + Math.PI / 5) * p.r * 0.45,
                 Math.sin(o + Math.PI / 5) * p.r * 0.45);
      }
      x.closePath(); x.fill();
    }
    function frame() {
      x.clearRect(0, 0, innerWidth, innerHeight);
      var alive = [];
      parts.forEach(function (p) {
        p.vy += 0.12; p.vx *= 0.992; p.vy *= 0.992;
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= p.decay;
        if (p.life > 0) {
          alive.push(p);
          x.save(); x.translate(p.x, p.y); x.rotate(p.rot);
          x.globalAlpha = clamp(p.life, 0, 1); x.fillStyle = p.c;
          (p.shape === "petal" ? petal : star)(p);
          x.restore();
        }
      });
      parts = alive;
      if (parts.length) requestAnimationFrame(frame);
      else { running = false; x.clearRect(0, 0, innerWidth, innerHeight); }
    }
    function emit(cx, cy, n, power, decay) {
      for (var i = 0; i < n; i++) {
        var a = rand(0, Math.PI * 2), sp = rand(3, 13) * power;
        parts.push({
          x: cx, y: cy, vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - rand(0, 4) * power,
          r: rand(5, 15) * (0.6 + power * 0.4), rot: rand(0, 6.28),
          vr: rand(-0.15, 0.15), life: 1, decay: decay || 0.006,
          c: COLORS[(Math.random() * COLORS.length) | 0],
          shape: Math.random() < 0.5 ? "petal" : "star"
        });
      }
      if (!running) { running = true; requestAnimationFrame(frame); }
    }
    return { emit: emit };
  })();

  function startHeroBurst() {
    settleHero();
    Audio.sfx("whoosh");
    heroFX.emit(innerWidth / 2, innerHeight * 0.42, REDUCED ? 40 : 170, 1, 0.006);
    if (REDUCED) return;
    // a soft celebratory shimmer keeps pulsing while the hero is on screen
    setInterval(function () {
      var r = $("#hero").getBoundingClientRect();
      if (r.bottom > 140 && r.top < innerHeight * 0.55)
        heroFX.emit(innerWidth / 2, innerHeight * 0.38, 22, 0.5, 0.012);
    }, 5200);
  }

  // 3D tilt — pointer on desktop, gyro on mobile
  (function tilt() {
    if (REDUCED) return;
    var t = $("#heroTilt"), hero = $("#hero");
    function set(rx, ry) { t.style.transform = "rotateX(" + rx + "deg) rotateY(" + ry + "deg)"; }
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      set(((e.clientY - r.top) / r.height - 0.5) * -10,
          ((e.clientX - r.left) / r.width - 0.5) * 12);
    });
    hero.addEventListener("pointerleave", function () { set(0, 0); });
    if (window.DeviceOrientationEvent) {
      addEventListener("deviceorientation", function (e) {
        if (e.beta == null) return;
        set(clamp((e.beta - 45) * 0.25, -10, 10), clamp(e.gamma * 0.3, -12, 12));
      });
    }
  })();

  /* ===========================================================================
     ACT 3 — THE CAKE
     =========================================================================== */
  (function act3() {
    var n = Math.max(1, C.age || 24);
    var box = $("#candles"), cake = $("#cake"), candles = [];
    var rows = n > 12 ? 2 : 1;            // a back row appears for big ages
    var perRow = Math.ceil(n / rows);
    for (var i = 0; i < n; i++) {
      var c = document.createElement("div");
      c.className = "candle";
      var row = i % rows;                  // 0 = front, 1 = back
      var k = Math.floor(i / rows);
      var t = perRow <= 1 ? 0.5 : k / (perRow - 1);
      c.style.left = clamp(8 + t * 84 + rand(-2.5, 2.5), 3, 95) + "%";
      c.style.bottom = ((row ? 17 : 0) + Math.sin(i * 1.7) * 4) + "px";
      c.style.setProperty("--rot", rand(-6, 6) + "deg");
      c.style.setProperty("--sc", (row ? 0.85 : 1) * rand(0.92, 1.07));
      c.style.zIndex = row ? 4 : 6;
      if (row) c.classList.add("back");
      var f = document.createElement("div");
      f.className = "flame";
      f.style.animationDelay = (-rand(0, 0.5)) + "s";
      f.style.animationDuration = rand(0.13, 0.22) + "s";
      f.style.setProperty("--fh", rand(0.82, 1.18).toFixed(2));
      c.appendChild(f);
      box.appendChild(c);
      candles.push(c);
    }
    var lit = n, done = false;
    var prompt = $("#cakePrompt"), hint = $("#cakeHint");
    hint.textContent = isTouch() ? "tap a candle — or actually blow into the mic"
                                 : "click the candles to blow them out";
    function isTouch() { return matchMedia("(pointer:coarse)").matches; }

    function blowOne() {
      if (done) return;
      for (var k = 0; k < candles.length; k++) {
        if (!candles[k].classList.contains("out")) {
          candles[k].classList.add("out");
          Audio.sfx("puff");
          lit--;
          break;
        }
      }
      if (lit <= 0) finish();
    }
    function finish() {
      if (done) return; done = true;
      $("#cakeRoom").classList.add("dim");
      prompt.style.opacity = "0";
      hint.style.opacity = "0";
      Audio.sfx("cheer");
      setTimeout(function () {
        var rb = $("#ribbon");
        $("#ribbonText").textContent = C.wishRibbon || "";
        rb.classList.add("show");
      }, 700);
    }
    candles.forEach(function (c) {
      c.addEventListener("click", function (e) {
        e.stopPropagation();
        if (!c.classList.contains("out")) { c.classList.add("out");
          Audio.sfx("puff"); lit--; if (lit <= 0) finish(); }
      });
    });

    // easter egg — 7 taps on the cake body
    var taps = 0, tapTimer;
    cake.addEventListener("click", function () {
      taps++; clearTimeout(tapTimer);
      tapTimer = setTimeout(function () { taps = 0; }, 1600);
      if (taps >= 7) {
        var egg = $("#egg");
        $("#eggText").textContent = C.easterEgg || "";
        egg.classList.add("show"); Audio.sfx("chime"); taps = 0;
      }
    });
    cake.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); blowOne(); }
    });

    // microphone blow detection — arms when section is in view
    var micArmed = false;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !micArmed && isTouch() && !done) armMic();
      });
    }, { threshold: 0.5 }).observe($("#cakeAct"));

    function armMic() {
      micArmed = true;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        Audio.init();
        var AC = window.AudioContext || window.webkitAudioContext;
        var ac = new AC();
        var src = ac.createMediaStreamSource(stream);
        var an = ac.createAnalyser(); an.fftSize = 512;
        src.connect(an);
        var data = new Uint8Array(an.frequencyBinCount);
        var cool = 0;
        (function listen() {
          if (done) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
          an.getByteFrequencyData(data);
          var sum = 0;
          for (var i = 0; i < data.length; i++) sum += data[i];
          var avg = sum / data.length;
          if (avg > 42 && cool <= 0) { blowOne(); cool = 28; }
          if (cool > 0) cool--;
          requestAnimationFrame(listen);
        })();
      }).catch(function () { /* no mic permission — clicking still works */ });
    }
  })();

  /* ===========================================================================
     ACT 4 — THE MEMORY REEL  (swipeable, auto-playing cinema carousel)
     No scroll hijacking. Touch-first. Works beautifully on a phone.
     =========================================================================== */
  (function act4() {
    var deck = $("#reelDeck"), photos = C.photos || [];
    if (!photos.length) return;
    var dotsWrap = $("#reelDots"), counter = $("#reelCount");
    var bar = $("#reelBar"), curDwell = 5000;
    // longer captions get more time on screen so they can be read
    function dwell() {
      var len = ((photos[cur] && photos[cur].caption) || "").length;
      return clamp(4800 + len * 38, 5200, 18000);
    }
    var slides = [], dots = [];

    photos.forEach(function (p, idx) {
      var s = document.createElement("div");
      s.className = "slide";
      s.innerHTML =
        '<div class="polaroid"><div class="frame">' +
        '<img alt="a memory of you" loading="lazy" src="' + p.src + '"></div>' +
        '<div class="cap" data-cap="' + (p.caption || "").replace(/"/g, "&quot;") +
        '"></div></div>';
      deck.appendChild(s);
      slides.push(s);
      var d = document.createElement("button");
      d.className = "dot"; d.type = "button";
      d.setAttribute("aria-label", "Photo " + (idx + 1));
      d.addEventListener("click", function () { go(idx, true); });
      dotsWrap.appendChild(d);
      dots.push(d);
    });

    var cur = 0, n = slides.length, paused = false, started = false;
    var autoT = null, resumeT = null;
    var pad = function (v) { return (v < 10 ? "0" : "") + v; };

    function layout() {
      slides.forEach(function (s, i) {
        s.className = "slide";
        var diff = i - cur;
        if (diff === 0) s.classList.add("active");
        else if (diff === -1 || (cur === 0 && i === n - 1)) s.classList.add("at-left");
        else if (diff === 1 || (cur === n - 1 && i === 0)) s.classList.add("at-right");
        else if (diff < 0) s.classList.add("far-left");
        else s.classList.add("far-right");
        s.style.transform = "";
      });
      dots.forEach(function (d, i) { d.classList.toggle("on", i === cur); });
      counter.textContent = pad(cur + 1) + " / " + pad(n);
      typeCaption($(".cap", slides[cur]));
    }
    function arm() {
      paused = false;
      clearTimeout(autoT);
      curDwell = dwell();
      autoT = setTimeout(function () { go(cur + 1); }, curDwell);
      restartBar();
    }
    function restartBar() {
      bar.style.transition = "none"; bar.style.width = "0%";
      void bar.offsetWidth;
      if (!paused) { bar.style.transition = "width " + curDwell + "ms linear"; bar.style.width = "100%"; }
    }
    function freezeBar() {
      bar.style.transition = "none";
      bar.style.width = getComputedStyle(bar).width;
    }
    function go(i, user) {
      cur = (i % n + n) % n;
      layout();
      if (user) {
        Audio.sfx("swell");
        paused = true; clearTimeout(autoT); freezeBar();
        clearTimeout(resumeT); resumeT = setTimeout(arm, 4500);
      } else if (!paused) arm();
    }

    // reduced motion: calm vertical stack, every photo visible, no swiping
    if (REDUCED) {
      deck.classList.add("static");
      $(".reel-ui").style.display = "none";
      $(".reel-bar").style.display = "none";
      counter.style.display = "none";
      slides.forEach(function (s) { typeCaption($(".cap", s)); });
      return;
    }

    // play only while the section is on screen
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          if (!started) { started = true; layout(); }
          if (!REDUCED) arm();
        } else { clearTimeout(autoT); clearTimeout(resumeT); freezeBar(); paused = true; }
      });
    }, { threshold: 0.4 }).observe($("#reelAct"));

    $("#reelNext").addEventListener("click", function () { go(cur + 1, true); });
    $("#reelPrev").addEventListener("click", function () { go(cur - 1, true); });

    // swipe / drag — touch-action:pan-y keeps vertical page scroll alive
    var sx = 0, sy = 0, drag = false;
    deck.addEventListener("pointerdown", function (e) {
      drag = true; sx = e.clientX; sy = e.clientY;
      try { deck.setPointerCapture(e.pointerId); } catch (err) {}
      deck.classList.add("grab");
      paused = true; clearTimeout(autoT); freezeBar();
    });
    deck.addEventListener("pointermove", function (e) {
      if (!drag) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 3)
        slides[cur].style.transform =
          "translateX(" + (dx * 0.32) + "px) rotate(" + (dx * 0.012) + "deg)";
    });
    function endDrag(e) {
      if (!drag) return; drag = false;
      deck.classList.remove("grab");
      var dx = (e.clientX || sx) - sx, dy = (e.clientY || sy) - sy;
      slides[cur].style.transform = "";
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        go(cur + (dx < 0 ? 1 : -1), true);
      } else {
        layout();
        clearTimeout(resumeT); resumeT = setTimeout(arm, 4500);
      }
    }
    deck.addEventListener("pointerup", endDrag);
    deck.addEventListener("pointercancel", endDrag);

    // arrow keys when the reel is the focus of the screen
    addEventListener("keydown", function (e) {
      var r = $("#reelAct").getBoundingClientRect();
      if (r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5) {
        if (e.key === "ArrowRight") go(cur + 1, true);
        if (e.key === "ArrowLeft") go(cur - 1, true);
      }
    });

    function typeCaption(el) {
      if (el.dataset.done) return; el.dataset.done = "1";
      var txt = el.getAttribute("data-cap") || "", i = 0;
      // type the whole caption within ~1.7s no matter how long it is
      var step = clamp(Math.round(1700 / Math.max(txt.length, 1)), 7, 44);
      var cb = document.createElement("span"); cb.className = "cursor-blink";
      el.textContent = ""; el.appendChild(cb);
      (function tick() {
        if (i <= txt.length) {
          if (el.firstChild && el.firstChild.nodeType === 3)
            el.firstChild.textContent = txt.slice(0, i);
          else el.insertBefore(document.createTextNode(txt.slice(0, i)), cb);
          el.scrollTop = el.scrollHeight;        // keep newest text in view
          i++;
          setTimeout(tick, REDUCED ? 0 : step);
        } else { setTimeout(function () { cb.remove(); }, 1400); }
      })();
    }
  })();

  /* ===========================================================================
     ACT 7 — THE CONSTELLATION (spells the name, shooting star, star-birth)
     =========================================================================== */
  (function act7() {
    var cv = $("#skyCanvas"), x = cv.getContext("2d");
    var W, H, DPR = Math.min(devicePixelRatio || 1, 2);
    function size() {
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * DPR; cv.height = H * DPR;
      x.setTransform(DPR, 0, 0, DPR, 0, 0);
      buildName();
    }

    // single-stroke font: each glyph = array of strokes; stroke = [[x,y]...]
    // grid units: x 0..3, y 0..6 (y down)
    var GLYPH = {
      S: [[[3,.6],[1.4,0],[.2,1.3],[1.6,3],[2.9,4.5],[1.5,6],[.1,5.1]]],
      A: [[[0,6],[1.5,0],[3,6]],[[.6,3.6],[2.4,3.6]]],
      K: [[[0,0],[0,6]],[[0,3.1],[3,0]],[[0,3.1],[3,6]]],
      H: [[[0,0],[0,6]],[[3,0],[3,6]],[[0,3],[3,3]]],
      I: [[[1.5,0],[1.5,6]],[[.4,0],[2.6,0]],[[.4,6],[2.6,6]]]
    };
    var stars = [], cstars = [], segs = [];

    function buildName() {
      stars = []; cstars = []; segs = [];
      var word = (C.name || "SAKSHI").toUpperCase().split("");
      var n = word.length;
      var cellW = Math.min(W * 0.13, 92);
      var gap = cellW * 0.55;
      var totalW = n * cellW + (n - 1) * gap;
      var ox = (W - totalW) / 2;
      var cellH = cellW * 1.7;
      var oy = H * 0.42 - cellH / 2;
      word.forEach(function (ch, gi) {
        var g = GLYPH[ch] || GLYPH.I;
        var bx = ox + gi * (cellW + gap);
        g.forEach(function (stroke) {
          var pts = stroke.map(function (p) {
            return { x: bx + (p[0] / 3) * cellW, y: oy + (p[1] / 6) * cellH };
          });
          pts.forEach(function (p) {
            cstars.push({ x: p.x, y: p.y, r: rand(1.8, 3), a: 0, tw: rand(0, 6.28) });
          });
          for (var s = 0; s < pts.length - 1; s++)
            segs.push({ a: pts[s], b: pts[s + 1], p: 0 });
        });
      });
      var density = REDUCED ? 90 : 240;
      for (var i = 0; i < density; i++)
        stars.push({ x: rand(0, W), y: rand(0, H), r: rand(.4, 1.6),
          a: 0, ta: rand(.2, .9), tw: rand(0, 6.28), sp: rand(.01, .03) });
    }
    size(); addEventListener("resize", size);

    var phase = 0, t0 = 0, born = [], shoot = null, shown = false;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !shown) { shown = true; phase = 1; t0 = performance.now(); }
      });
    }, { threshold: 0.35 }).observe($("#skyAct"));

    function loop(now) {
      x.clearRect(0, 0, W, H);
      x.fillStyle = "#0c0a18"; x.fillRect(0, 0, W, H);
      var el = phase ? (now - t0) / 1000 : 0;

      // background stars fade + twinkle
      stars.forEach(function (s) {
        if (phase && s.a < s.ta) s.a += 0.012;
        s.tw += s.sp;
        var a = s.a * (0.6 + 0.4 * Math.sin(s.tw));
        x.globalAlpha = a; x.fillStyle = "#fff";
        x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.28); x.fill();
      });

      // constellation lines draw on, then glow
      if (phase && el > 1.4) {
        var lt = el - 1.4;
        segs.forEach(function (sg, i) {
          var start = i * 0.12;
          sg.p = clamp((lt - start) / 0.5, 0, 1);
          if (sg.p > 0) {
            x.globalAlpha = 0.85;
            x.strokeStyle = "rgba(255,225,170,.9)";
            x.lineWidth = 1.4;
            x.shadowBlur = 12; x.shadowColor = "rgba(255,210,150,.9)";
            x.beginPath();
            x.moveTo(sg.a.x, sg.a.y);
            x.lineTo(sg.a.x + (sg.b.x - sg.a.x) * sg.p,
                     sg.a.y + (sg.b.y - sg.a.y) * sg.p);
            x.stroke(); x.shadowBlur = 0;
          }
        });
        cstars.forEach(function (s) {
          s.a = clamp(s.a + 0.02, 0, 1); s.tw += 0.04;
          x.globalAlpha = s.a;
          var g = x.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
          g.addColorStop(0, "#fff7e6"); g.addColorStop(1, "transparent");
          x.fillStyle = g;
          x.beginPath(); x.arc(s.x, s.y, s.r * 4, 0, 6.28); x.fill();
          x.fillStyle = "#fff";
          x.beginPath();
          x.arc(s.x, s.y, s.r * (1 + 0.15 * Math.sin(s.tw)), 0, 6.28); x.fill();
        });

        // shooting star once the name is written
        if (el > 1.4 + segs.length * 0.12 + 1) {
          if (!shoot) shoot = { x: -60, y: rand(H * 0.1, H * 0.3), v: rand(7, 10),
            ang: rand(0.25, 0.5), life: 1, said: false };
          if (shoot.life > 0) {
            shoot.x += shoot.v; shoot.y += shoot.v * shoot.ang; shoot.life -= 0.004;
            var tx = shoot.x - 90, ty = shoot.y - 90 * shoot.ang;
            var grd = x.createLinearGradient(tx, ty, shoot.x, shoot.y);
            grd.addColorStop(0, "transparent");
            grd.addColorStop(1, "rgba(255,240,210,.95)");
            x.globalAlpha = clamp(shoot.life, 0, 1);
            x.strokeStyle = grd; x.lineWidth = 2.4;
            x.beginPath(); x.moveTo(tx, ty); x.lineTo(shoot.x, shoot.y); x.stroke();
            x.globalAlpha = 1; x.fillStyle = "#fff";
            x.font = "italic 14px Inter, sans-serif";
            x.fillText("make a wish", shoot.x + 10, shoot.y);
            if (!shoot.said) { shoot.said = true; Audio.sfx("chime"); }
          }
        }
      }

      // stars she creates by holding
      born.forEach(function (b) {
        b.r = Math.min(b.r + 0.25, b.max); b.tw += 0.06;
        x.globalAlpha = 0.9;
        var g = x.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 5);
        g.addColorStop(0, "rgba(255,245,220,.95)");
        g.addColorStop(1, "transparent");
        x.fillStyle = g;
        x.beginPath(); x.arc(b.x, b.y, b.r * 5, 0, 6.28); x.fill();
        x.fillStyle = "#fff";
        x.beginPath();
        x.arc(b.x, b.y, b.r * (1 + 0.2 * Math.sin(b.tw)), 0, 6.28); x.fill();
      });
      x.globalAlpha = 1;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    // press & hold → a star is born
    var holding = false, hx = 0, hy = 0, grow = null;
    function pos(e) {
      var r = cv.getBoundingClientRect();
      hx = e.clientX - r.left; hy = e.clientY - r.top;
    }
    cv.addEventListener("pointerdown", function (e) {
      holding = true; pos(e); Audio.init();
      var star = { x: hx, y: hy, r: 0, max: rand(2, 4), tw: 0 };
      grow = star;
      var iv = setInterval(function () {
        if (!holding) { clearInterval(iv); return; }
        star.max += 0.4;
      }, 60);
      born.push(star);
      Audio.sfx("born");
      $("#skyPrompt").style.opacity = "0";
    });
    cv.addEventListener("pointermove", function (e) {
      if (holding && grow) { pos(e); grow.x = hx; grow.y = hy; }
    });
    function release() { holding = false; grow = null; }
    cv.addEventListener("pointerup", release);
    cv.addEventListener("pointercancel", release);
    cv.addEventListener("pointerleave", release);
  })();

  /* ===========================================================================
     ACT 8 — THE GOODBYE
     =========================================================================== */
  (function act8() {
    $("#closingLine").textContent = C.closingLine || "";
    $("#footerLine").textContent =
      (C.madeByLine || "made with love") + ", " + (C.footerDate || "") + ".";
    var num = (C.whatsappNumber || "").replace(/[^\d]/g, "");
    var msg = encodeURIComponent(C.whatsappMessage || "Thank you 💛");
    $("#balloonBtn").href = "https://wa.me/" + num + "?text=" + msg;
    watch($(".goodbye-inner"));
  })();

})();
