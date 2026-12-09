/* Peter Ticktin, Esq. | site behavior */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cfg = window.PT_CONFIG || {};

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  var yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  // Jump to the top without the smooth-scroll animation.
  function jumpTop() {
    var r = document.documentElement, sb = r.style.scrollBehavior;
    r.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    r.style.scrollBehavior = sb;
  }
  // A refresh always starts at the very top of the site, even if the address ends in #section.
  // (A first visit through a link to a section still goes to that section.)
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  var navEntry = performance.getEntriesByType ? performance.getEntriesByType("navigation")[0] : null;
  var isReload = navEntry ? navEntry.type === "reload" : !!(performance.navigation && performance.navigation.type === 1);
  if (isReload && location.hash) history.replaceState(null, "", location.pathname + location.search);
  if (isReload || !location.hash) {
    jumpTop();
    window.addEventListener("load", function () { jumpTop(); requestAnimationFrame(jumpTop); });
  }

  /* =========================================================
     HERO REEL: starts with sound. Browsers only allow sound
     after the visitor interacts with the page, so when the
     unmuted start is refused we show a "Play with sound" screen
     and start the reel from 0:00 with sound on the first click.
     ========================================================= */
  var hero = $("#top"), reel = $("#reel"), gate = $("#heroGate"), player = $("#player");
  var playBtn = $("#playBtn"), backBtn = $("#backBtn"), fwdBtn = $("#fwdBtn"), soundBtn = $("#soundBtn");
  var volBar = $("#volBar"), seekBar = $("#seekBar"), timeLabel = $("#timeLabel"), fsBtn = $("#fsBtn");
  var rs = { autoPaused: false, hiddenPaused: false, fading: null, seeking: false, userVol: 1, idle: null, heroRatio: 1 };
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  var touchLandscape = window.matchMedia("(orientation: landscape) and (hover: none) and (pointer: coarse)");

  function pickSource() {
    var w = window.innerWidth * (window.devicePixelRatio || 1);
    reel.src = w >= 1500 ? reel.getAttribute("data-src-hd") : reel.getAttribute("data-src-sd");
  }
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  // Abraham McNatt's Oval Office photos are on screen at these points in the reel (seconds):
  // "A Free Tina Peters", "Life Long Friends" and "The Good Fight". The credit shows only then.
  var CREDIT_TIMES = [[29.8, 32.0], [42.7, 47.0], [53.4, 55.5]];
  var creditOn = false;
  function creditUI(t) {
    var on = false;
    for (var i = 0; i < CREDIT_TIMES.length; i++) { if (t >= CREDIT_TIMES[i][0] && t < CREDIT_TIMES[i][1]) { on = true; break; } }
    if (on !== creditOn) { creditOn = on; hero.classList.toggle("show-credit", on); }
  }
  function updateTime() {
    var d = reel.duration || 0, t = reel.currentTime || 0;
    creditUI(t);
    if (!rs.seeking) seekBar.value = d ? Math.round(t / d * 1000) : 0;
    seekBar.style.setProperty("--p", (seekBar.value / 10) + "%");
    var shown = rs.seeking ? seekBar.value / 1000 * d : t;
    timeLabel.textContent = fmt(shown) + " / " + fmt(d || 60);
    seekBar.setAttribute("aria-valuetext", fmt(shown) + " of " + fmt(d || 60));
  }
  function playUI() {
    var playing = !reel.paused && !reel.ended;
    playBtn.classList.toggle("is-playing", playing);
    playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    hero.classList.toggle("is-paused", !playing);
  }
  function soundUI() {
    var off = reel.muted || rs.userVol === 0;
    soundBtn.setAttribute("aria-pressed", off ? "true" : "false");
    soundBtn.setAttribute("aria-label", off ? "Turn sound on" : "Mute");
    var v = off ? 0 : rs.userVol;
    volBar.value = v;
    volBar.style.setProperty("--p", (v * 100) + "%");
  }
  function showGate() { gate.hidden = false; hero.classList.add("is-gated"); hero.classList.remove("ui-idle"); }
  function hideGate() { gate.hidden = true; hero.classList.remove("is-gated"); }
  function playWithSound(fromStart) {
    if (fromStart) { try { reel.currentTime = 0; } catch (e) {} }
    rs.autoPaused = false;
    reel.muted = false;
    if (rs.userVol === 0) rs.userVol = 1;
    reel.volume = rs.userVol;
    var p = reel.play();
    if (p && typeof p.then === "function") {
      p.then(function () { hideGate(); hideCue(); soundUI(); poke(); }).catch(function (err) {
        if (err && err.name === "AbortError") return;
        if (!fromStart && fromLink && !rs.triedMuted) { rs.triedMuted = true; playMutedWithCue(); return; }
        showGate();
      });
    } else { hideGate(); soundUI(); }
  }
  /* Arriving from the play button in an email or text (?play): the browser decides whether sound may start
     by itself, and most (iPhone, Safari, a first visit in Chrome) refuse until the visitor touches the page.
     So the reel starts at once without sound, a "Tap for sound" cue sits over it, and the first tap or
     click anywhere restarts it from 0:00 with sound. */
  var fromLink = /[?&]play(=|&|$)/.test(location.search), cue = $("#soundCue");
  function hideCue() { if (cue) cue.hidden = true; hero.classList.remove("needs-sound"); }
  function playMutedWithCue() {
    reel.muted = true;
    try { reel.currentTime = 0; } catch (e) {}
    var p = reel.play();
    var shown = function () {
      hideGate(); soundUI(); poke();
      if (!cue) return;
      cue.hidden = false; hero.classList.add("needs-sound");
      var label = cue.querySelector(".gate-label");
      if (label) label.textContent = finePointer.matches ? "Click for sound" : "Tap for sound";
      var first = function (e) {
        document.removeEventListener("click", first, true);
        document.removeEventListener("keydown", first, true);
        if (!hero.classList.contains("needs-sound")) return;
        var inHero = e.type === "keydown" || hero.contains(e.target);
        if (inHero && e.type === "click") { e.preventDefault(); e.stopPropagation(); }
        if (inHero) playWithSound(true);
        else { reel.muted = false; if (rs.userVol === 0) rs.userVol = 1; reel.volume = rs.userVol; hideCue(); soundUI(); }
      };
      document.addEventListener("click", first, true);
      document.addEventListener("keydown", first, true);
    };
    if (p && typeof p.then === "function") p.then(shown).catch(function () { showGate(); });
    else shown();
  }
  function togglePlay() {
    if (!gate.hidden) { playWithSound(true); return; }
    if (reel.paused || reel.ended) { rs.autoPaused = false; clearInterval(rs.fading); reel.volume = rs.userVol; reel.play().catch(function () {}); }
    else { rs.autoPaused = false; reel.pause(); }
  }
  function skip(sec) {
    var d = reel.duration || 0;
    if (!d) return;
    reel.currentTime = Math.min(Math.max(0, reel.currentTime + sec), d);
    updateTime();
  }
  function fadeTo(target, ms, done) {
    clearInterval(rs.fading);
    var start = reel.volume, t0 = performance.now();
    rs.fading = setInterval(function () {
      var k = Math.min(1, (performance.now() - t0) / ms);
      try { reel.volume = start + (target - start) * k; } catch (e) {}
      if (k >= 1) { clearInterval(rs.fading); if (done) done(); }
    }, 30);
  }
  function tick() {
    updateTime();
    if (!reel.paused) requestAnimationFrame(tick);
  }

  // The controls fade away after a few seconds of playback without mouse or touch activity.
  function poke() {
    hero.classList.remove("ui-idle");
    clearTimeout(rs.idle);
    if (reel.paused || !gate.hidden) return;
    rs.idle = setTimeout(function () {
      if (reel.paused || rs.seeking || player.contains(document.activeElement)) return;
      hero.classList.add("ui-idle");
    }, 2800);
  }

  // Full screen: the whole hero (with these controls) where the browser allows it; on iPhone, the
  // system video player, which is the only full-screen mode iPhone Safari offers.
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function canFsHero() {
    return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(hero.requestFullscreen || hero.webkitRequestFullscreen);
  }
  function fsUI() {
    var on = fsElement() === hero;
    hero.classList.toggle("is-fs", on);
    fsBtn.setAttribute("aria-label", on ? "Exit full screen" : "Full screen");
  }
  function exitFs() {
    var x = document.exitFullscreen || document.webkitExitFullscreen;
    if (fsElement() && x) { var r = x.call(document); if (r && r.catch) r.catch(function () {}); }
  }
  function toggleFs() {
    if (fsElement()) { exitFs(); return; }
    if (canFsHero()) {
      var r = (hero.requestFullscreen || hero.webkitRequestFullscreen).call(hero);
      var lock = function () {
        // Phones and tablets: turn to landscape while in full screen, where the browser supports it.
        if (screen.orientation && screen.orientation.lock && !finePointer.matches) screen.orientation.lock("landscape").catch(function () {});
      };
      if (r && r.then) r.then(lock).catch(function () {}); else lock();
    } else if (reel.webkitEnterFullscreen) {
      try { reel.webkitEnterFullscreen(); } catch (e) {}
    }
  }

  if (hero && reel && player) {
    pickSource();

    // iPhone and iPad keep video volume fixed (the hardware buttons control it), so hide the slider there.
    var v0 = reel.volume; try { reel.volume = 0.5; } catch (e) {}
    if (reel.volume !== 0.5) volBar.hidden = true;
    try { reel.volume = v0; } catch (e) {}
    if (!canFsHero() && !reel.webkitEnterFullscreen) fsBtn.hidden = true;

    reel.addEventListener("play", function () { playUI(); poke(); requestAnimationFrame(tick); });
    reel.addEventListener("pause", function () { playUI(); poke(); updateTime(); });
    ["timeupdate", "seeked", "loadedmetadata", "durationchange"].forEach(function (ev) { reel.addEventListener(ev, updateTime); });
    reel.addEventListener("volumechange", soundUI);
    // When the reel ends, rewind to the opening frame and bring back the centered play screen.
    reel.addEventListener("ended", function () {
      try { reel.currentTime = 0; } catch (e) {}
      updateTime();
      playUI();
      exitFs();
      showGate();
    });

    gate.addEventListener("click", function () { playWithSound(true); });
    playBtn.addEventListener("click", togglePlay);
    backBtn.addEventListener("click", function () { skip(-10); poke(); });
    fwdBtn.addEventListener("click", function () { skip(10); poke(); });
    fsBtn.addEventListener("click", function () { toggleFs(); poke(); });
    soundBtn.addEventListener("click", function () {
      if (reel.muted || rs.userVol === 0) {
        if (rs.userVol === 0) rs.userVol = 1;
        reel.muted = false;
        reel.volume = rs.userVol;
        hideCue();
      } else {
        reel.muted = true;
      }
      soundUI();
      poke();
    });
    volBar.addEventListener("input", function () {
      rs.userVol = +volBar.value;
      clearInterval(rs.fading);
      reel.volume = rs.userVol;
      reel.muted = rs.userVol === 0;
      soundUI();
      poke();
    });
    seekBar.addEventListener("input", function () {
      rs.seeking = true;
      var d = reel.duration || 0;
      if (d) reel.currentTime = seekBar.value / 1000 * d;
      updateTime();
      poke();
    });
    seekBar.addEventListener("change", function () { rs.seeking = false; updateTime(); poke(); });

    // Clicking the picture pauses or plays (mouse); a tap first brings the controls back (touch).
    reel.addEventListener("click", function () {
      if (finePointer.matches || !hero.classList.contains("ui-idle")) togglePlay();
      poke();
    });
    reel.addEventListener("dblclick", function () { if (finePointer.matches) toggleFs(); });
    hero.addEventListener("mousemove", poke);
    hero.addEventListener("touchstart", poke, { passive: true });
    player.addEventListener("focusin", poke);
    document.addEventListener("fullscreenchange", fsUI);
    document.addEventListener("webkitfullscreenchange", fsUI);

    // Keyboard: Space or K plays and pauses, the arrow keys (or J and L) jump 10 seconds, M mutes, F goes full screen.
    document.addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
      var t = e.target, k = e.key;
      if (t && (/^(TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
      if (t && t.tagName === "INPUT" && t !== seekBar && t !== volBar) return;
      if (window.scrollY > hero.offsetHeight * 0.5 && !fsElement()) return;
      if (!gate.hidden) {
        if (k !== "Enter" && k !== " ") return;
        if (t && /^(BUTTON|A)$/.test(t.tagName) && t !== $("#gatePlay")) return;
        e.preventDefault();
        playWithSound(true);
        return;
      }
      if (k === " " || k === "k" || k === "K") {
        if (t && /^(BUTTON|A)$/.test(t.tagName)) return;
        e.preventDefault(); togglePlay();
      } else if (k === "ArrowLeft" || k === "j" || k === "J") {
        if (t === seekBar || t === volBar) return;
        e.preventDefault(); skip(-10);
      } else if (k === "ArrowRight" || k === "l" || k === "L") {
        if (t === seekBar || t === volBar) return;
        e.preventDefault(); skip(10);
      } else if (k === "m" || k === "M") { soundBtn.click(); }
      else if (k === "f" || k === "F") { toggleFs(); }
      else return;
      poke();
    });

    // Pause with a short fade when the reel scrolls out of view; resume when it comes back.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        var en = entries[0];
        rs.heroRatio = en.intersectionRatio;
        if (en.intersectionRatio < 0.3) {
          if (!reel.paused && !fsElement()) {
            rs.autoPaused = true;
            fadeTo(0, 350, function () { reel.pause(); });
          }
        } else if (rs.autoPaused && !reel.ended && gate.hidden) {
          rs.autoPaused = false;
          clearInterval(rs.fading);
          reel.play().then(function () { fadeTo(rs.userVol, 500); }).catch(function () {});
        }
      }, { threshold: [0, 0.3, 0.6] }).observe(hero);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && !reel.paused) { rs.hiddenPaused = true; reel.pause(); }
      else if (!document.hidden && rs.hiddenPaused) { rs.hiddenPaused = false; if (!rs.autoPaused) reel.play().catch(function () {}); }
    });

    // Phone or tablet turned sideways while the reel is on screen: bring the reel to the top so it fills the screen.
    var onTurn = function () {
      if (touchLandscape.matches && rs.heroRatio >= 0.3 && !fsElement()) {
        setTimeout(jumpTop, 250);
      }
    };
    if (touchLandscape.addEventListener) touchLandscape.addEventListener("change", onTurn);
    else if (touchLandscape.addListener) touchLandscape.addListener(onTurn);

    // reduced motion waits for a click, unless the visitor came from a play button (?play): they asked for the film
    if (reduceMotion && !fromLink) showGate(); else playWithSound(false);
    soundUI();
    playUI();
    updateTime();
    fsUI();
  }


  /* ================= PHOTO VIEWER =================
     Photos in "From cadets to the Oval Office" and "A commanding presence" open full size
     on click or tap. Arrows, swipe or the arrow keys move between photos; Esc, the close
     button, a tap outside the photo or a swipe down closes it. Credits travel with the photo. */
  (function () {
    var sets = ["#friendship", "#stage"].map(function (sel) { return $$(sel + " figure img"); }).filter(function (s) { return s.length; });
    if (!sets.length) return;

    var lb = el("dialog", "lightbox");
    lb.id = "lightbox";
    lb.setAttribute("aria-label", "Photo viewer");
    lb.innerHTML =
      '<button class="lb-btn lb-close" type="button" aria-label="Close photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<button class="lb-btn lb-nav lb-prev" type="button" aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<figure class="lb-figure"><img class="lb-img" alt=""><figcaption class="lb-cap"><span class="lb-title"></span><span class="lb-credit"></span><span class="lb-count"></span></figcaption></figure>' +
      '<button class="lb-btn lb-nav lb-next" type="button" aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
    document.body.appendChild(lb);
    var lbImg = $(".lb-img", lb), lbTitle = $(".lb-title", lb), lbCredit = $(".lb-credit", lb), lbCount = $(".lb-count", lb);
    var lbFig = $(".lb-figure", lb), lbPrev = $(".lb-prev", lb), lbNext = $(".lb-next", lb);
    var cur = [], idx = 0, returnTo = null;

    function captionFor(img) {
      var fig = img.closest("figure"), cap = fig.querySelector("figcaption"), cr = fig.querySelector(".credit");
      var title = "";
      if (cap && !cap.classList.contains("credit")) {
        var c = cap.cloneNode(true);
        $$(".credit", c).forEach(function (n) { n.parentNode.removeChild(n); });
        title = c.textContent.trim();
      }
      if (!title) {
        var tl = fig.closest(".tl");
        if (tl) {
          var y = $(".tl-year", tl), h = $("h3", tl);
          title = [y && y.textContent.trim(), h && h.textContent.trim()].filter(Boolean).join(" · ");
        }
      }
      return { title: title || img.alt, credit: cr ? cr.textContent.trim() : "" };
    }
    function show(i) {
      idx = (i + cur.length) % cur.length;
      var img = cur[idx], c = captionFor(img);
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lbTitle.textContent = c.title;
      lbCredit.textContent = c.credit;
      lbCredit.hidden = !c.credit;
      lbCount.textContent = cur.length > 1 ? (idx + 1) + " / " + cur.length : "";
      lbPrev.hidden = lbNext.hidden = cur.length < 2;
    }
    function open(set, i) {
      cur = set;
      returnTo = document.activeElement;
      show(i);
      document.documentElement.classList.add("lb-open");
      if (typeof lb.showModal === "function") lb.showModal(); else lb.setAttribute("open", "");
      $(".lb-close", lb).focus({ preventScroll: true });
    }
    function close() { if (lb.open) { if (typeof lb.close === "function") lb.close(); else { lb.removeAttribute("open"); onClosed(); } } }
    function onClosed() {
      document.documentElement.classList.remove("lb-open");
      lbImg.removeAttribute("src");
      if (returnTo && returnTo.focus) returnTo.focus({ preventScroll: true });
    }
    lb.addEventListener("close", onClosed);
    $(".lb-close", lb).addEventListener("click", close);
    lbPrev.addEventListener("click", function () { show(idx - 1); });
    lbNext.addEventListener("click", function () { show(idx + 1); });
    // A click or tap outside the photo and its controls closes the viewer.
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target === lbFig) close(); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); show(idx - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(idx + 1); }
    });
    var t0 = null;
    lb.addEventListener("touchstart", function (e) {
      if (e.touches.length === 1) t0 = { x: e.touches[0].clientX, y: e.touches[0].clientY }; else t0 = null;
    }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (!t0 || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - t0.x, dy = e.changedTouches[0].clientY - t0.y;
      t0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) show(idx + (dx < 0 ? 1 : -1));
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.3) close();
    }, { passive: true });

    sets.forEach(function (set) {
      set.forEach(function (img, i) {
        var fig = img.closest("figure");
        fig.classList.add("zoomable");
        var badge = el("span", "zoom-badge", '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>');
        badge.setAttribute("aria-hidden", "true");
        fig.appendChild(badge);
        img.setAttribute("tabindex", "0");
        img.setAttribute("role", "button");
        img.setAttribute("aria-label", "Expand photo: " + img.alt);
        img.addEventListener("click", function () { open(set, i); });
        img.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(set, i); }
        });
      });
    });
  })();

  /* ================= NAV ================= */
  var nav = $("#nav"), navToggle = $("#navToggle"), navLinks = $("#navLinks");
  function onScroll() {
    var trigger = hero ? hero.offsetHeight * 0.6 : 200;
    nav.classList.toggle("is-visible", window.scrollY > trigger);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  navToggle.addEventListener("click", function () {
    var open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  navLinks.addEventListener("click", function (e) {
    if (e.target.tagName === "A") { navLinks.classList.remove("open"); navToggle.setAttribute("aria-expanded", "false"); }
  });

  /* ================= KEYNOTES ================= */
  var TALK_DATA = [
    { t: "What Makes Trump Tick", s: "The man I've known since we were cadets", tag: "Headline talk",
      p: "From the parade grounds of New York Military Academy to the Oval Office: the character, habits and instincts behind the most consequential leader of our time, told by the cadet who was his platoon sergeant.",
      k: ["Where Trump's drive, loyalty and toughness came from", "What the press has never understood about him", "Leadership lessons any audience can use"],
      a: "Every audience. This is the talk most planners call about." },
    { t: "November 22, 1963", s: "Two cadets, one classroom, and the day America changed", tag: "America 250",
      p: "Peter and Donald Trump were in the same class when news of President Kennedy's assassination reached them. The story of that moment, what it did to a generation, and what it says about America as the nation turns 250.",
      k: ["A first-hand story no other speaker can tell", "How one day shaped a generation of leaders", "What the Founders' America asks of us now"],
      a: "America 250 events, history societies, galas, universities, veterans' groups, patriotic and faith events." },
    { t: "Take the Case No One Else Will", s: "Courage, conviction and fighting for the underdog", tag: "Mainstage",
      p: "Fifty years of taking the cases other lawyers wouldn't touch: HIV patients in the 1980s, the bank robo-signing scandal, the Ontario summons case, and Tina Peters' path from a prison cell to the White House.",
      k: ["How to act when you're outnumbered", "When to fight and when to settle", "Courage as a discipline you practice"],
      a: "Corporate, legal, faith, civic and student audiences." },
    { t: "Lawfare", s: "Inside America's highest-stakes legal battles", tag: "Mainstage",
      p: "What it is like at counsel's table in the cases that dominate the headlines: Trump v. Clinton, Coomer v. Byrne, Tina Peters and the J6 defendants, and what citizens should understand about litigation as a political weapon.",
      k: ["How high-profile cases are really fought", "Where the law and politics collide", "What every citizen should watch for"],
      a: "Political conferences, bar associations, law schools, think tanks and media panels." },
    { t: "The Discipline of Winning", s: "Leadership lessons from military school, the courtroom and the Oval Office", tag: "Leadership",
      p: "The honor code, the chain of command, preparation and grace under pressure: what military school taught two teenagers, and how it plays out in boardrooms, courtrooms and the White House.",
      k: ["Preparation as a competitive advantage", "Loyalty and keeping your word", "Composure when everything is on the line"],
      a: "Leadership summits, sales kickoffs, executive retreats, entrepreneurs' groups, military and veterans' audiences." },
    { t: "Restoring Trust", s: "Elections, evidence and the rule of law", tag: "Patriot track", alt: true,
      p: "A trial lawyer's case for election integrity: what the evidence shows, what the courts will and won't hear, and what citizens can lawfully do before the next election.",
      k: ["What the courts accept as evidence", "Lessons from the Tina Peters case", "Lawful steps citizens can take now"],
      a: "GOP clubs, election-integrity groups, conferences and candidate events." },
    { t: "Sovereignty or Surrender", s: "Globalism, the WEF and the fight for America's future", tag: "Patriot track", alt: true,
      p: "How unelected international bodies shape American law, money and daily life, and the constitutional tools a free nation has to push back.",
      k: ["Who writes the rules, and who pays", "Sovereignty under the Constitution", "Where the fight goes next"],
      a: "Political conferences, patriotic organizations and policy forums." }
  ];
  var talksEl = $("#talks");
  if (talksEl) {
    TALK_DATA.forEach(function (d, i) {
      var full = (window.PT_TALKS || [])[i] || d.t;
      var det = el("details", "talk");
      det.setAttribute("data-reveal", "");
      det.innerHTML =
        '<summary><span class="talk-n">' + String(i + 1).padStart(2, "0") + '</span>' +
        '<span class="talk-t">' + esc(d.t) + '<span class="talk-s">' + esc(d.s) + '</span></span>' +
        '<span class="talk-tag' + (d.alt ? " alt" : "") + '">' + esc(d.tag) + '</span>' +
        '<span class="talk-x" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span></summary>' +
        '<div class="talk-body"><div><p>' + esc(d.p) + '</p><p class="talk-note"><strong>Ideal for:</strong> ' + esc(d.a) + '</p></div>' +
        '<div><h4>Takeaways</h4><ul>' + d.k.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul>' +
        '<button class="btn btn-gold btn-sm" type="button" data-open-form="speaking" data-preset="' + esc(JSON.stringify({ message: "I'm interested in the talk \u201c" + full + "\u201d." })) + '">Request this talk</button></div></div>';
      talksEl.appendChild(det);
    });
  }

  /* ================= MEDIA ================= */
  var MEDIA = [
    { net: "Fox News", show: "America's Newsroom with Dana Perino", date: "July 16, 2025", topic: "On set with his client Brian Littrell of the Backstreet Boys, on the Walton County beach lawsuit.", url: "https://www.youtube.com/watch?v=Jq_lJrWN6fc", feature: true },
    { net: "CNN", show: "The Situation Room with Wolf Blitzer", date: "2010", topic: "The bank robo-signing scandal.", url: "https://www.youtube.com/watch?v=VQ9kXsbnutw" },
    { net: "MSNBC", show: "The Dylan Ratigan Show", date: "2010", topic: "\"Robo-Signers Revealed\": live in studio with a homeowner client.", url: "https://www.youtube.com/watch?v=hCPtGGnq_Ag" },
    { net: "PBS NewsHour", show: "Trump's pardon of Tina Peters", date: "December 29, 2025", topic: "The pardon power and its constitutional limits, with Peter on camera as Tina Peters' attorney.", url: "https://www.pbs.org/newshour/show/trumps-attempt-to-pardon-tina-peters-runs-into-constitutional-limits", feature: true, cta: "Watch & read" },
    { net: "Newsmax", show: "Greg Kelly Reports", date: "2020", topic: "Growing up with Donald Trump, and the launch of What Makes Trump Tick.", url: "https://www.youtube.com/watch?v=Qy-FPeQ9Kns" },
    { net: "Fox Business", show: "Behind the Foreclosure Fiasco", date: "2010", topic: "Robo-signing, with his law partner Joshua Bleil.", url: "https://www.youtube.com/watch?v=_SRnXbj61gk" },
    { net: "War Room", show: "Bannon's War Room", date: "2026", topic: "Tina Peters and the midterms, with Steve Bannon.", url: "https://rumble.com/v79sqee-bannon-and-ticktin-on-tina-peters.html" },
    { net: "America's Mayor Live", show: "with Rudy Giuliani, Ep. 827", date: "December 22, 2025", topic: "Tina Peters is free: an update from Trump's childhood friend.", url: "https://www.youtube.com/watch?v=lSKsyXORe0A" },
    { net: "Roseanne", show: "The Roseanne Barr Podcast, #161", date: "December 4, 2026", topic: "A full-length conversation on Trump, the midterms and the road ahead.", url: "https://www.youtube.com/watch?v=QxQ1f8LpH_4" },
    { net: "Film", show: "The Man You Don't Know", date: "2024", topic: "Featured in the documentary about Donald J. Trump.", url: "https://themanyoudontknow.com/", cta: "Visit" }
  ];
  var mg = $("#mediaGrid");
  if (mg) {
    MEDIA.forEach(function (m) {
      var a = el("a", "mcard" + (m.feature ? " feature" : ""));
      a.href = m.url; a.target = "_blank"; a.rel = "noopener";
      a.setAttribute("data-reveal", "");
      a.setAttribute("aria-label", m.net + ", " + m.show + ", " + m.date + " (opens in a new tab)");
      a.innerHTML = '<span class="mcard-net">' + esc(m.net) + '</span><span class="mcard-show">' + esc(m.show) + '</span><span class="mcard-topic">' + esc(m.topic) + '</span>' +
        '<span class="mcard-foot"><span>' + esc(m.date) + '</span><b>' + esc(m.cta || "Watch") + ' <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg></b></span>';
      mg.appendChild(a);
    });
  }

  /* ================= REVEAL ON SCROLL ================= */
  var reveals = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    reveals.forEach(function (n) {
      var sibs = Array.prototype.filter.call(n.parentNode.children, function (c) { return c.hasAttribute("data-reveal"); });
      n.style.transitionDelay = (Math.min(sibs.indexOf(n), 6) * 70) + "ms";
    });
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); ro.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (n) { ro.observe(n); });
  } else {
    reveals.forEach(function (n) { n.classList.add("is-in"); });
  }

  /* ================= TILE SPOTLIGHT ================= */
  $$(".tile").forEach(function (t) {
    t.addEventListener("pointermove", function (e) {
      var r = t.getBoundingClientRect();
      t.style.setProperty("--mx", (e.clientX - r.left) + "px");
      t.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* =========================================================
     BOOKING FORMS
     ========================================================= */
  var dialog = $("#formDialog"), shell = $("#modalShell");
  var FORMS = window.PT_FORMS || {};
  var cache = {};
  var ICON_X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  function todayISO() {
    var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }
  function labelHTML(f) {
    var mark = f.required || f.min ? '<span class="req" aria-hidden="true">*</span>' : (f.optional ? '<span class="opt">(optional)</span>' : "");
    return esc(f.label) + mark;
  }

  function renderField(fid, f) {
    var id = fid + "-" + f.name, w, ctl;
    if (f.type === "note") {
      w = el("p", "form-note", esc(f.text));
    } else if (f.type === "consent") {
      w = el("div", "field");
      w.innerHTML = '<label class="consent"><input type="checkbox" name="' + f.name + '" value="Yes"' + (f.required ? " required" : "") + '><span>' + esc(f.label) + '</span></label><p class="err" aria-live="polite"></p>';
    } else if (f.type === "radio" || f.type === "checkbox") {
      w = el("fieldset", "field" + (f.half ? " half" : ""));
      if (f.min) w.setAttribute("data-min", f.min);
      var html = "<legend>" + labelHTML(f) + '</legend><div class="choices">';
      f.options.forEach(function (o) {
        html += '<label class="chip"><input type="' + f.type + '" name="' + f.name + '" value="' + esc(o) + '"' + (f.type === "radio" && f.required ? " required" : "") + "><span>" + esc(o) + "</span></label>";
      });
      html += "</div>" + (f.hint ? '<p class="hint">' + esc(f.hint) + "</p>" : "") + '<p class="err" aria-live="polite"></p>';
      w.innerHTML = html;
    } else {
      w = el("div", "field" + (f.half ? " half" : ""));
      var lab = '<label for="' + id + '">' + labelHTML(f) + "</label>";
      var common = ' id="' + id + '" name="' + f.name + '"' + (f.required ? " required" : "") + (f.autocomplete ? ' autocomplete="' + f.autocomplete + '"' : "") + (f.hint ? ' aria-describedby="' + id + '-hint"' : "");
      if (f.type === "select") {
        ctl = "<select" + common + '><option value="" disabled selected>Select…</option>' + f.options.map(function (o) { return '<option>' + esc(o) + "</option>"; }).join("") + "</select>";
      } else if (f.type === "textarea") {
        ctl = "<textarea" + common + ' rows="3"' + (f.maxlength ? ' maxlength="' + f.maxlength + '"' : "") + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") + "></textarea>";
      } else {
        var type = f.type === "url" ? "url" : f.type;
        ctl = '<input type="' + type + '"' + common +
          (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") +
          (f.value ? ' value="' + esc(f.value) + '"' : "") +
          (f.future ? ' min="' + todayISO() + '"' : "") +
          (f.type === "tel" ? ' inputmode="tel"' : "") +
          (f.type === "url" ? ' inputmode="url"' : "") + ">";
      }
      w.innerHTML = lab + ctl + (f.hint ? '<p class="hint" id="' + id + '-hint">' + esc(f.hint) + "</p>" : "") + '<p class="err" aria-live="polite"></p>';
    }
    if (f.showIf) { w.setAttribute("data-show-if", JSON.stringify(f.showIf)); w.hidden = true; }
    return w;
  }

  function valuesOf(form, name) {
    return $$('[name="' + name + '"]', form).reduce(function (acc, i) {
      if (i.type === "radio" || i.type === "checkbox") { if (i.checked) acc.push(i.value); }
      else if (i.value) acc.push(i.value);
      return acc;
    }, []);
  }
  function refreshConditions(form) {
    $$("[data-show-if]", form).forEach(function (w) {
      var c = JSON.parse(w.getAttribute("data-show-if"));
      var show = valuesOf(form, c.name).some(function (v) { return c.values.indexOf(v) > -1; });
      w.hidden = !show;
      $$("input,select,textarea", w).forEach(function (i) { i.disabled = !show; });
    });
  }

  function fieldError(w) {
    if (w.hidden || !w.classList.contains("field")) return "";
    var min = parseInt(w.getAttribute("data-min") || "0", 10);
    var inputs = $$("input,select,textarea", w);
    if (min) {
      var n = inputs.filter(function (i) { return i.checked; }).length;
      return n >= min ? "" : "Please choose at least one.";
    }
    if (inputs.length && inputs[0].type === "radio") {
      return inputs[0].required && !inputs.some(function (i) { return i.checked; }) ? "Please choose one." : "";
    }
    for (var k = 0; k < inputs.length; k++) {
      var i = inputs[k];
      if (i.disabled || i.checkValidity()) continue;
      var v = i.validity;
      if (v.valueMissing) return i.type === "checkbox" ? "Please check this box to continue." : "This field is required.";
      if (v.typeMismatch && i.type === "email") return "Please enter a valid email address.";
      if (v.typeMismatch && i.type === "url") return "Please enter a full link, starting with https://";
      if (v.rangeUnderflow) return "Please choose today's date or a later one.";
      if (v.patternMismatch && i.type === "tel") return "Please enter a valid phone number.";
      return i.validationMessage;
    }
    var em = w.querySelector('input[type="email"]');
    if (em && em.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value.trim())) return "Please enter a valid email address.";
    if (w.querySelector('input[type="tel"]')) {
      var t = w.querySelector('input[type="tel"]').value.trim();
      if (t && t.replace(/\D/g, "").length < 7) return "Please enter a valid phone number.";
    }
    return "";
  }
  function checkField(w) {
    var msg = fieldError(w);
    w.classList.toggle("invalid", !!msg);
    var e = $(".err", w); if (e) e.textContent = msg;
    $$("input,select,textarea", w).forEach(function (i) { if (msg) i.setAttribute("aria-invalid", "true"); else i.removeAttribute("aria-invalid"); });
    return !msg;
  }

  // Every form is one short page: no steps, no Continue button.
  function buildForm(id, def) {
    var inst = { id: id, def: def, done: false };
    var root = el("div", "mwrap");
    root.innerHTML =
      '<div class="mhead"><p class="eyebrow">' + esc(def.eyebrow) + '</p><h2 id="modalTitle">' + esc(def.title) + '</h2><p>' + esc(def.intro) + '</p>' +
      '<button class="mclose" type="button" aria-label="Close form">' + ICON_X + '</button></div>';
    var form = el("form", "mform"); form.noValidate = true;
    var body = el("div", "mbody");
    var grid = el("div", "mgrid");
    def.fields.forEach(function (f) { grid.appendChild(renderField(id, f)); });
    if (def.fineprint) grid.appendChild(el("p", "fineprint", esc(def.fineprint)));
    body.appendChild(grid);
    var hp = el("div", "hp", '<label>Leave this field empty<input type="text" name="company_website" tabindex="-1" autocomplete="off"></label>');
    hp.setAttribute("aria-hidden", "true");
    body.appendChild(hp);
    var foot = el("div", "mfoot",
      '<p class="mfoot-msg" aria-live="assertive"></p><button class="btn btn-gold" type="submit">Send request</button>');
    form.appendChild(body); form.appendChild(foot);
    root.appendChild(form);
    var done = el("div", "mdone"); done.hidden = true; root.appendChild(done);

    inst.root = root; inst.form = form; inst.body = body; inst.doneEl = done;
    inst.next = $('[type="submit"]', foot); inst.msg = $(".mfoot-msg", foot);

    $(".mclose", root).addEventListener("click", function () { dialog.close(); });
    form.addEventListener("change", function (e) {
      refreshConditions(form);
      var w = e.target.closest(".field"); if (w && w.classList.contains("invalid")) checkField(w);
    });
    form.addEventListener("input", function (e) {
      var w = e.target.closest(".field"); if (w && w.classList.contains("invalid")) checkField(w);
    });
    form.addEventListener("focusout", function (e) {
      var i = e.target;
      if (i.type === "url" && i.value && !/^https?:\/\//i.test(i.value.trim()) && /\./.test(i.value)) i.value = "https://" + i.value.trim();
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (inst.next.disabled) return;
      var bad = $$(".field", form).filter(function (w) { return !checkField(w); });
      if (bad.length) {
        inst.msg.textContent = bad.length === 1 ? "Please fix the highlighted field." : "Please fix the " + bad.length + " highlighted fields.";
        var f = $("input:not([type=hidden]),select,textarea", bad[0]); if (f) f.focus();
        return;
      }
      inst.msg.textContent = "";
      submit(inst);
    });
    refreshConditions(form);
    return inst;
  }

  function collect(form) {
    var out = {};
    new FormData(form).forEach(function (v, k) {
      if (k === "company_website") return;
      out[k] = out[k] ? out[k] + ", " + v : v;
    });
    return out;
  }

  function labelsFor(def) {
    var map = {};
    (def.fields || []).forEach(function (f) { if (f.name) map[f.name] = f.type === "consent" ? (f.summary || (f.name === "consent" ? "Agreed to be contacted" : "Acknowledged")) : f.label; });
    return map;
  }

  function submit(inst) {
    var form = inst.form;
    if (form.elements.company_website && form.elements.company_website.value) { showDone(inst, false); return; }
    var data = collect(form);
    var labels = labelsFor(inst.def);
    var who = (data.name || "").trim();
    var org = data.organization || data.outlet || data.show_name || "";
    // Readable field names in the email, in the order they appear on the form.
    var payload = { "Request type": inst.def.title };
    Object.keys(data).forEach(function (k) { if (String(data[k]).trim()) payload[labels[k] || k] = data[k]; });
    payload["Sent from"] = location.origin + location.pathname;
    payload._subject = (inst.def.route === "consulting" ? "Consulting request" : "Booking request (" + inst.def.eyebrow + ")") + ": " + who + (org ? ", " + org : "");
    if (inst.def.route) payload._route = inst.def.route;
    payload._kind = inst.def.kind; // names the request in the requester's confirmation email
    if (data.email) payload._replyto = data.email;

    // The relay at formEndpoint adds the recipients; none are stored in the site.
    var endpoint = cfg.formEndpoint;
    if (!endpoint) {
      if (window.console) console.info("[preview mode] form not sent:", payload);
      showDone(inst, true, data);
      return;
    }
    inst.next.disabled = true; inst.next.textContent = "Sending…";
    fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          var ok = r.ok && (j.success === undefined || j.success === true || j.success === "true");
          if (!ok) throw new Error(j.message || "HTTP " + r.status);
          showDone(inst, false, data);
        });
      })
      .catch(function (err) {
        if (window.console) console.warn("Form not sent:", err && err.message);
        inst.msg.textContent = "We couldn't send your request. Please try again in a moment.";
        inst.next.disabled = false; inst.next.textContent = "Send request";
      });
  }

  function showDone(inst, preview, data) {
    data = data || {};
    var first = (data.name || "").trim().split(/\s+/)[0] || "";
    inst.form.hidden = true;
    inst.doneEl.hidden = false;
    inst.doneEl.innerHTML =
      '<div class="mdone-ic"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
      "<h2>Thank you" + (first ? ", " + esc(first) : "") + ".</h2>" +
      "<p>Your " + esc(inst.def.kind) + " has been received. We'll review it and get back to you shortly.</p>" +
      (preview ? '<p class="preview-flag">Preview mode: form delivery isn\'t connected yet, so this request was not sent.</p>' : "") +
      '<button class="btn btn-dark" type="button">Close</button>';
    $(".btn", inst.doneEl).addEventListener("click", function () { dialog.close(); });
    $(".btn", inst.doneEl).focus();
    inst.done = true;
  }

  function applyPreset(inst, preset) {
    Object.keys(preset || {}).forEach(function (k) {
      var els = $$('[name="' + k + '"]', inst.form);
      els.forEach(function (i) {
        if (i.type === "radio" || i.type === "checkbox") i.checked = i.value === preset[k];
        else if (i.tagName === "SELECT") { if ($$("option", i).some(function (o) { return o.value === preset[k]; })) i.value = preset[k]; }
        else i.value = preset[k];
      });
    });
    refreshConditions(inst.form);
  }

  function openForm(id, preset) {
    var def = FORMS[id]; if (!def || !dialog) return;
    var inst = cache[id];
    if (!inst || inst.done) inst = cache[id] = buildForm(id, def);
    shell.innerHTML = ""; shell.appendChild(inst.root);
    if (preset) applyPreset(inst, preset);
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add("modal-open");
    inst.body.scrollTop = 0;
    setTimeout(function () {
      var first = inst.form.querySelector(".mgrid input:not([disabled]),.mgrid select:not([disabled]),.mgrid textarea:not([disabled])");
      if (first) first.focus({ preventScroll: true });
    }, 60);
  }

  if (dialog) {
    dialog.addEventListener("close", function () { document.documentElement.classList.remove("modal-open"); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-open-form]");
    if (!b) return;
    e.preventDefault();
    var preset = null;
    try { preset = b.getAttribute("data-preset") ? JSON.parse(b.getAttribute("data-preset")) : null; } catch (err) {}
    openForm(b.getAttribute("data-open-form"), preset);
  });

  // Shareable links such as peterticktin.com/#request-speaking open a form directly.
  function fromHash() {
    var m = /^#request-(honorarium|speaking|news|podcast|consulting)$/.exec(location.hash);
    if (m) openForm(m[1]);
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
