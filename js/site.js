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

  /* =========================================================
     HERO REEL: starts with sound. Browsers only allow sound
     after the visitor interacts with the page, so when the
     unmuted start is refused we show a "Play with sound" screen
     and start the reel from 0:00 with sound on the first click.
     ========================================================= */
  var hero = $("#top"), reel = $("#reel"), gate = $("#heroGate");
  var soundBtn = $("#soundBtn"), replayBtn = $("#replayBtn"), bar = $("#reelProgress");
  var rs = { autoPaused: false, hiddenPaused: false, fading: null };

  function pickSource() {
    var w = window.innerWidth * (window.devicePixelRatio || 1);
    reel.src = w >= 1500 ? reel.getAttribute("data-src-hd") : reel.getAttribute("data-src-sd");
  }
  function soundUI() {
    soundBtn.setAttribute("aria-pressed", reel.muted ? "true" : "false");
    soundBtn.setAttribute("aria-label", reel.muted ? "Turn sound on" : "Mute");
  }
  function showGate() { gate.hidden = false; hero.classList.add("is-gated"); }
  function hideGate() { gate.hidden = true; hero.classList.remove("is-gated"); }
  function playWithSound(fromStart) {
    if (fromStart) { try { reel.currentTime = 0; } catch (e) {} }
    reel.muted = false;
    reel.volume = 1;
    replayBtn.hidden = true;
    var p = reel.play();
    if (p && typeof p.then === "function") {
      p.then(function () { hideGate(); soundUI(); }).catch(function (err) {
        if (err && err.name === "AbortError") return;
        showGate();
      });
    } else { hideGate(); soundUI(); }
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
    if (reel.duration) bar.style.width = (reel.currentTime / reel.duration * 100) + "%";
    if (!reel.paused) requestAnimationFrame(tick);
  }

  if (hero && reel) {
    pickSource();
    reel.addEventListener("play", function () { requestAnimationFrame(tick); });
    // When the reel ends, rewind to the opening frame and bring back the centered play screen.
    reel.addEventListener("ended", function () {
      try { reel.currentTime = 0; } catch (e) {}
      bar.style.width = "0%";
      replayBtn.hidden = true;
      showGate();
    });
    reel.addEventListener("volumechange", soundUI);

    gate.addEventListener("click", function () { playWithSound(true); });
    replayBtn.addEventListener("click", function () { playWithSound(true); });
    soundBtn.addEventListener("click", function () {
      reel.muted = !reel.muted;
      if (!reel.muted) { reel.volume = 1; if (reel.paused && !reel.ended) reel.play().catch(function () {}); }
    });
    document.addEventListener("keydown", function (e) {
      if (gate.hidden || (e.key !== "Enter" && e.key !== " ")) return;
      if (window.scrollY > hero.offsetHeight * 0.5) return;
      if (e.target && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(e.target.tagName) && e.target !== $("#gatePlay")) return;
      e.preventDefault();
      playWithSound(true);
    });

    // Pause with a short fade when the reel scrolls out of view; resume when it comes back.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        var en = entries[0];
        if (en.intersectionRatio < 0.3) {
          if (!reel.paused) {
            rs.autoPaused = true;
            fadeTo(0, 350, function () { reel.pause(); });
          }
        } else if (rs.autoPaused && !reel.ended && gate.hidden) {
          rs.autoPaused = false;
          clearInterval(rs.fading);
          reel.play().then(function () { fadeTo(1, 500); }).catch(function () {});
        }
      }, { threshold: [0, 0.3, 0.6] }).observe(hero);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && !reel.paused) { rs.hiddenPaused = true; reel.pause(); }
      else if (!document.hidden && rs.hiddenPaused) { rs.hiddenPaused = false; if (!rs.autoPaused) reel.play().catch(function () {}); }
    });

    if (reduceMotion) showGate(); else playWithSound(false);
    soundUI();
  }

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
        '<button class="btn btn-gold btn-sm" type="button" data-open-form="speaking" data-preset="' + esc(JSON.stringify({ topic: full })) + '">Request this talk</button></div></div>';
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
        ctl = "<textarea" + common + ' rows="4"' + (f.maxlength ? ' maxlength="' + f.maxlength + '"' : "") + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") + "></textarea>";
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

  function buildForm(id, def) {
    var inst = { id: id, def: def, step: 0, done: false };
    var root = el("div", "mwrap");
    var steps = def.steps;
    root.innerHTML =
      '<div class="mhead"><p class="eyebrow">' + esc(def.eyebrow) + '</p><h2 id="modalTitle">' + esc(def.title) + '</h2><p>' + esc(def.intro) + '</p>' +
      '<button class="mclose" type="button" aria-label="Close form">' + ICON_X + '</button>' +
      '<div class="msteps" aria-hidden="true">' + steps.map(function () { return "<span></span>"; }).join("") + '</div>' +
      '<p class="mstep-label" aria-live="polite"></p></div>';
    var form = el("form", "mform"); form.noValidate = true;
    var body = el("div", "mbody");
    steps.forEach(function (s, i) {
      var st = el("div", "mstep"); st.setAttribute("data-step", i);
      s.fields.forEach(function (f) { st.appendChild(renderField(id, f)); });
      body.appendChild(st);
    });
    var hp = el("div", "hp", '<label>Leave this field empty<input type="text" name="company_website" tabindex="-1" autocomplete="off"></label>');
    hp.setAttribute("aria-hidden", "true");
    body.appendChild(hp);
    var foot = el("div", "mfoot",
      '<button class="btn btn-back" type="button">Back</button><p class="mfoot-msg" aria-live="assertive"></p><button class="btn btn-gold" type="submit">Continue</button>');
    form.appendChild(body); form.appendChild(foot);
    root.appendChild(form);
    var done = el("div", "mdone"); done.hidden = true; root.appendChild(done);

    inst.root = root; inst.form = form; inst.body = body; inst.doneEl = done;
    inst.back = $(".btn-back", foot); inst.next = $('[type="submit"]', foot); inst.msg = $(".mfoot-msg", foot);

    $(".mclose", root).addEventListener("click", function () { dialog.close(); });
    inst.back.addEventListener("click", function () { goTo(inst, inst.step - 1); });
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
      var cur = $$(".mstep", form)[inst.step];
      var bad = $$(".field", cur).filter(function (w) { return !checkField(w); });
      if (bad.length) {
        inst.msg.textContent = bad.length === 1 ? "Please fix the highlighted field." : "Please fix the " + bad.length + " highlighted fields.";
        var f = $("input:not([type=hidden]),select,textarea", bad[0]); if (f) f.focus();
        return;
      }
      inst.msg.textContent = "";
      if (inst.step < steps.length - 1) goTo(inst, inst.step + 1); else submit(inst);
    });
    refreshConditions(form);
    goTo(inst, 0, true);
    return inst;
  }

  function goTo(inst, i, silent) {
    var steps = inst.def.steps, form = inst.form;
    if (i < 0 || i >= steps.length) return;
    inst.step = i;
    $$(".mstep", form).forEach(function (s, k) { s.classList.toggle("is-active", k === i); });
    $$(".msteps span", inst.root).forEach(function (s, k) { s.className = k < i ? "done" : k === i ? "cur" : ""; });
    $(".mstep-label", inst.root).innerHTML = "Step " + (i + 1) + " of " + steps.length + " &middot; <b>" + esc(steps[i].title) + "</b>";
    inst.back.style.visibility = i === 0 ? "hidden" : "visible";
    inst.next.textContent = i === steps.length - 1 ? "Send request" : "Continue";
    inst.msg.textContent = "";
    // carry the organization name into the contact step
    var org = form.elements.organization, corg = form.elements.contact_organization;
    if (org && corg && !corg.value && org.value) corg.value = org.value;
    inst.body.scrollTop = 0;
    if (!silent) {
      var first = $(".mstep.is-active", form).querySelector("input:not([disabled]),select:not([disabled]),textarea:not([disabled])");
      if (first) first.focus({ preventScroll: true });
    }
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
    def.steps.forEach(function (s) { s.fields.forEach(function (f) { if (f.name) map[f.name] = f.type === "consent" ? (f.name === "consent" ? "Agreed to be contacted" : "Acknowledged: not legal representation") : f.label; }); });
    return map;
  }

  function submit(inst) {
    var form = inst.form;
    if (form.elements.company_website && form.elements.company_website.value) { showDone(inst, false); return; }
    var data = collect(form);
    var labels = labelsFor(inst.def);
    var who = ((data.first_name || "") + " " + (data.last_name || "")).trim();
    var org = data.organization || data.contact_organization || data.outlet || data.show_name || "";
    // Readable field names in the email, in the order they appear on the form.
    var payload = { "Request type": inst.def.title };
    Object.keys(data).forEach(function (k) { payload[labels[k] || k] = data[k]; });
    payload["Sent from"] = location.origin + location.pathname;
    payload._subject = "Booking request (" + inst.def.eyebrow + "): " + who + (org ? ", " + org : "");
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
    var how = { "Email": "email", "Phone call": "phone", "Text message": "text" }[data.preferred_contact] || "email";
    inst.form.hidden = true;
    $(".msteps", inst.root).style.display = "none";
    $(".mstep-label", inst.root).style.display = "none";
    inst.doneEl.hidden = false;
    inst.doneEl.innerHTML =
      '<div class="mdone-ic"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
      "<h2>Thank you" + (data.first_name ? ", " + esc(data.first_name) : "") + ".</h2>" +
      "<p>Your " + esc(inst.def.kind) + " has been received. We'll review the details and reply by " + how + ".</p>" +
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
    setTimeout(function () {
      var first = $(".mstep.is-active", inst.form);
      first = first && first.querySelector("input:not([disabled]),select:not([disabled]),textarea:not([disabled])");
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
