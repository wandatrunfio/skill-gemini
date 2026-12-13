/* Gem e skill di Gemini – interattività della guida.
   Funziona anche aprendo index.html direttamente dal computer. */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- memoria locale protetta ---------- */
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- avviso breve ---------- */
  var toastEl = $("#toast"), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 1800);
  }

  /* ---------- tema chiaro / scuro ---------- */
  var themeBtn = $("#themeBtn");
  function applyThemeLabel() {
    if (!themeBtn) return;
    var dark = document.documentElement.dataset.theme === "dark";
    themeBtn.textContent = dark ? "Chiaro" : "Scuro";
  }
  if (themeBtn) {
    applyThemeLabel();
    themeBtn.addEventListener("click", function () {
      var dark = document.documentElement.dataset.theme === "dark";
      if (dark) { delete document.documentElement.dataset.theme; store.set("gs-theme", ""); }
      else { document.documentElement.dataset.theme = "dark"; store.set("gs-theme", "dark"); }
      applyThemeLabel();
    });
  }

  /* ---------- menu su schermi piccoli ---------- */
  var menuBtn = $("#menuBtn"), toc = $("#toc");
  if (menuBtn && toc) {
    menuBtn.addEventListener("click", function () {
      var open = toc.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", toc).forEach(function (a) {
      a.addEventListener("click", function () { toc.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); });
    });
  }

  /* ---------- barra di lettura, torna su, indice attivo ---------- */
  var bar = $("#progress"), toTop = $("#toTop");
  var tocLinks = $$(".toc a[href^='#']");
  var sections = tocLinks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); }).filter(Boolean);
  var seen = {};
  try { seen = JSON.parse(store.get("gs-seen") || "{}"); } catch (e) { seen = {}; }
  tocLinks.forEach(function (a) { if (seen[a.getAttribute("href")]) a.classList.add("seen"); });

  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    if (toTop) toTop.classList.toggle("show", h.scrollTop > 900);
    var current = null;
    sections.forEach(function (s) { if (s.getBoundingClientRect().top < 140) current = s; });
    tocLinks.forEach(function (a) {
      var on = current && a.getAttribute("href") === "#" + current.id;
      a.classList.toggle("active", !!on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    sections.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.bottom < window.innerHeight * 0.9 && r.top < 0) {
        var key = "#" + s.id;
        if (!seen[key]) {
          seen[key] = 1; store.set("gs-seen", JSON.stringify(seen));
          var link = $(".toc a[href='" + key + "']"); if (link) link.classList.add("seen");
        }
      }
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0 }); });

  /* ---------- date: conto alla rovescia e linea del tempo ---------- */
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  var today = startOfDay(new Date());
  var removal = new Date(2026, 11, 17); // 17 dicembre 2026
  function countdownHTML() {
    var days = Math.round((removal - today) / 86400000);
    if (days > 1) return '<span class="countdown">Gem personali rimossi tra <b>' + days + "</b> giorni</span>";
    if (days === 1) return '<span class="countdown">Gem personali rimossi <b>domani</b></span>';
    if (days === 0) return '<span class="countdown">Gem personali rimossi <b>oggi</b></span>';
    return '<span class="countdown">Gem personali rimossi il 17 dicembre 2026</span>';
  }
  ["#countdownHero", "#countdownMig"].forEach(function (id) { var el = $(id); if (el) el.innerHTML = countdownHTML(); });

  var tl = $("#timeline");
  if (tl) {
    $$(".tl-item", tl).forEach(function (it) {
      var p = it.dataset.date.split("-");
      if (new Date(+p[0], +p[1] - 1, +p[2]) <= today) it.classList.add("past");
    });
  }

  /* ---------- livelli di aiuto e zona di sviluppo prossimale ---------- */
  var ZPD = [
    { t: "Nessun aiuto", z: "alone", d: "Lo studente lavora da solo. Va bene per ciò che sa già fare; se il compito è troppo difficile si blocca e si scoraggia." },
    { t: "Una domanda", z: "zpd", d: "La skill chiede cosa sa già o come proverebbe a iniziare. Lo studente resta al comando del ragionamento: siamo nella zona di sviluppo prossimale." },
    { t: "Un indizio", z: "zpd", d: "Un suggerimento mirato, senza la soluzione. È lo scaffolding: un sostegno temporaneo che lascia allo studente il passo successivo." },
    { t: "Un esempio simile", z: "zpd", d: "Un caso analogo già risolto, da trasferire al problema. Lo sforzo di collegamento resta allo studente: una difficoltà desiderabile." },
    { t: "Un passaggio spiegato", z: "zpd-edge", d: "La skill spiega un solo passaggio dopo tre tentativi senza progressi, poi torna alle domande. È il limite della zona: un uso più frequente toglie lavoro allo studente." },
    { t: "La soluzione completa", z: "ai", d: "L'IA svolge il compito al posto dello studente. Il risultato migliora, l'apprendimento no: è ciò che lo studio su PNAS ha misurato con il −17% all'esame." }
  ];
  var zr = $("#zpdRange"), zo = $("#zpdOut"), zw = $("#zpd");
  if (zr && zo && zw) {
    var renderZ = function () {
      var l = ZPD[+zr.value];
      zr.setAttribute("aria-valuetext", l.t);
      zw.dataset.zone = l.z;
      zo.innerHTML = ""; var st = document.createElement("strong"); st.textContent = l.t; var pp = document.createElement("p"); pp.textContent = l.d; zo.appendChild(st); zo.appendChild(pp);
    };
    zr.addEventListener("input", renderZ);
    renderZ();
  }

  /* ---------- scelta dell'account ---------- */
  var ACCOUNTS = {
    personale: {
      gem: "In sola lettura dal 17 novembre 2026: li vedi ma non puoi usarli, modificarli o crearne di nuovi. Il 17 dicembre 2026 vengono rimossi con i loro file.",
      skill: "Disponibili nell'app Gemini, anche nel piano gratuito. I tuoi Gem vengono ricreati automaticamente come skill.",
      todo: "Salva i file dei Gem importanti e migrali a mano entro il 17 dicembre (sezione 10). Poi segui il Tutorial B.",
      rows: ["row-personale", "c-doc-pers"], go: "#tutorial-skill"
    },
    minore: {
      gem: "Il passaggio alle skill avverrà in una data che Google non ha ancora annunciato.",
      skill: "In arrivo. Le skill dell'app Gemini con account personale richiedono 18 anni.",
      todo: "Non usare account personali di studenti minorenni: la scuola non li controlla. Meglio l'account scolastico.",
      rows: ["row-minore", "c-min-pers"], go: "#classe"
    },
    docente: {
      gem: "Spostati nelle Impostazioni dell'app Gemini dal 17 novembre 2026. Puoi crearli, modificarli e usarli fino al 1° giugno 2027 al più presto, anche in Classroom.",
      skill: "Nell'app Gemini man mano che il rilascio arriva al tuo account. Nelle app Workspace solo con Google AI Pro for Education e per utenti maggiorenni.",
      todo: "Usa il Tutorial A per i Gem che ti servono quest'anno e prepara le skill per il dopo-giugno 2027.",
      rows: ["row-edu", "c-doc-scuola"], go: "#tutorial-gem"
    },
    studente: {
      gem: "Puoi usare i Gem condivisi dal docente, se l'amministratore ha attivato Gemini. Per i minorenni Gemini è disattivato in partenza.",
      skill: "Nell'app Gemini secondo le impostazioni della scuola. Nelle app Workspace le skill sono riservate ai maggiorenni.",
      todo: "Chiedi al docente o all'animatore digitale se Gemini è attivo per la tua classe.",
      rows: ["row-edu", "c-stud-magg", "c-stud-min"], go: "#classe"
    },
    azienda: {
      gem: "Spostati nelle Impostazioni dell'app Gemini dal 17 novembre 2026. Utilizzabili fino al 1° marzo 2027 al più presto.",
      skill: "Nell'app Gemini e, con le edizioni idonee, nelle app Workspace. Le due versioni non si sincronizzano.",
      todo: "Ricrea come skill i Gem che usi di più prima di marzo 2027.",
      rows: ["row-azienda"], go: "#tutorial-skill"
    }
  };
  var chips = $$("[data-account]"), verdict = $("#verdict");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      var a = ACCOUNTS[c.dataset.account];
      chips.forEach(function (o) { o.setAttribute("aria-pressed", o === c ? "true" : "false"); });
      $("#vGem").textContent = a.gem;
      $("#vSkill").textContent = a.skill;
      $("#vTodo").innerHTML = "";
      $("#vTodo").appendChild(document.createTextNode(a.todo + " "));
      var link = document.createElement("a"); link.href = a.go; link.textContent = "Vai alla sezione";
      $("#vTodo").appendChild(link);
      verdict.hidden = false;
      $$("tr.row-on").forEach(function (r) { r.classList.remove("row-on"); });
      a.rows.forEach(function (id) { var r = document.getElementById(id); if (r) r.classList.add("row-on"); });
      store.set("gs-account", c.dataset.account);
    });
  });
  var savedAccount = store.get("gs-account");
  if (savedAccount) { var sc = $("[data-account='" + savedAccount + "']"); if (sc) sc.click(); }

  /* ---------- componenti espandibili ---------- */
  $$(".part").forEach(function (p) {
    p.addEventListener("click", function () {
      p.setAttribute("aria-expanded", p.getAttribute("aria-expanded") === "true" ? "false" : "true");
    });
  });

  /* ---------- schede (tab) accessibili ---------- */
  $$("[data-tabs]").forEach(function (group) {
    var tabs = $$("[role='tab']", group);
    function select(t, focus) {
      tabs.forEach(function (o) {
        var on = o === t;
        o.setAttribute("aria-selected", on ? "true" : "false");
        o.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(o.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") n = tabs[0];
        if (e.key === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* ---------- modelli con segnaposto personalizzabili ---------- */
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  var values = {};
  var fields = $$("#personalize input[data-key]");
  try { values = JSON.parse(store.get("gs-personalize") || "{}"); } catch (e) { values = {}; }
  fields.forEach(function (f) { if (values[f.dataset.key]) f.value = values[f.dataset.key]; });

  function fill(text, asHTML) {
    return text.replace(/\[([^\]]+)\]/g, function (m, key) {
      var v = values[key.toUpperCase()];
      if (asHTML) return v ? '<span class="filled">' + esc(v) + "</span>" : '<span class="ph">' + esc(m) + "</span>";
      return v || m;
    });
  }
  function rawTemplate(id) { var t = document.getElementById(id); return t ? t.textContent.replace(/^\n/, "") : ""; }

  var inlineTpl = $$(".tpl-inline");
  inlineTpl.forEach(function (el) { el.dataset.src = el.textContent; });

  function renderTemplates() {
    $$("pre[data-template]").forEach(function (pre) {
      var src = rawTemplate(pre.dataset.template);
      var parts = src.split(/(\[[^\]]+\])/);
      pre.innerHTML = parts.map(function (p) { return /^\[[^\]]+\]$/.test(p) ? fill(p, true) : esc(p); }).join("");
    });
    inlineTpl.forEach(function (el) {
      var src = el.dataset.src, parts = src.split(/(\[[^\]]+\])/);
      el.innerHTML = parts.map(function (p) { return /^\[[^\]]+\]$/.test(p) ? fill(p, true).replace(/class="(ph|filled)"/, 'class="$1" style="font-family:inherit"') : esc(p); }).join("");
    });
  }
  fields.forEach(function (f) {
    f.addEventListener("input", function () {
      values[f.dataset.key] = f.value.trim();
      store.set("gs-personalize", JSON.stringify(values));
      renderTemplates();
    });
  });
  renderTemplates();

  /* ---------- copia e scarica ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? res() : rej(); } catch (e) { rej(e); }
      document.body.removeChild(ta);
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]");
    if (b) {
      var src = $(b.dataset.copy);
      if (!src) return;
      copyText(src.textContent).then(function () {
        var old = b.textContent; b.textContent = "Copiato"; b.classList.add("done");
        toast("Testo copiato negli appunti");
        setTimeout(function () { b.textContent = old; b.classList.remove("done"); }, 1600);
      }, function () { toast("Copia non riuscita: seleziona il testo e usa Ctrl+C"); });
    }
    var d = e.target.closest("[data-download]");
    if (d) download(rawTemplate(d.dataset.download), d.dataset.filename || "SKILL.md");
  });
  function download(text, name) {
    var blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a"); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast("Scaricato " + name + ": mettilo in una cartella con il nome della skill");
  }

  /* ---------- passi con spunta ---------- */
  var done = {};
  try { done = JSON.parse(store.get("gs-steps") || "{}"); } catch (e) { done = {}; }
  function updatePhase(phase) {
    var steps = $$(".steps > li", phase), n = steps.filter(function (s) { return s.classList.contains("checked"); }).length;
    var bar = $(".phase-progress span", phase), count = $(".phase-count", phase);
    if (bar) bar.style.width = (steps.length ? (n / steps.length) * 100 : 0) + "%";
    if (count) count.textContent = n + " di " + steps.length + " passi";
  }
  $$(".phase").forEach(function (phase) {
    $$(".steps > li[data-step]", phase).forEach(function (li) {
      var cb = $("input[type='checkbox']", li), id = li.dataset.step;
      if (done[id]) { cb.checked = true; li.classList.add("checked"); }
      cb.addEventListener("change", function () {
        li.classList.toggle("checked", cb.checked);
        if (cb.checked) done[id] = 1; else delete done[id];
        store.set("gs-steps", JSON.stringify(done));
        updatePhase(phase);
      });
    });
    updatePhase(phase);
  });

  /* ---------- costruttore di istruzioni ---------- */
  var builder = $("#builder");
  if (builder) {
    var mode = "skill";
    var ids = ["b-name", "b-desc", "b-role", "b-task", "b-context", "b-format", "b-rules", "b-example", "b-close"];
    var el = {}; ids.forEach(function (i) { el[i] = document.getElementById(i); });
    var out = $("#b-out"), checks = $("#b-checks"), dl = $("#b-download"), file = $("#b-file");
    function val(i) { return (el[i].value || "").trim(); }
    function slug(s) {
      return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
        .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-").slice(0, 64);
    }
    function rulesList() { return val("b-rules").split(/\n+/).map(function (r) { return r.trim(); }).filter(Boolean); }
    function compose() {
      var rules = rulesList(), t = [];
      if (mode === "gem") {
        if (val("b-role")) t.push("RUOLO\n" + val("b-role"));
        if (val("b-task")) t.push("COMPITO\n" + val("b-task"));
        if (val("b-context")) t.push("CONTESTO\n" + val("b-context"));
        if (val("b-format")) t.push("FORMATO\n" + val("b-format"));
        if (rules.length) t.push("REGOLE\n" + rules.map(function (r, i) { return (i + 1) + ". " + r; }).join("\n"));
        if (val("b-example")) t.push("ESEMPIO DI RISPOSTA\n" + val("b-example"));
        if (val("b-close")) t.push("CHIUSURA\n" + val("b-close"));
        return t.join("\n\n");
      }
      var name = slug(val("b-name")) || "nome-skill";
      var title = val("b-name").replace(/-/g, " ").replace(/^\w/, function (c) { return c.toUpperCase(); }) || "Nome skill";
      t.push("---\nname: " + name + "\ndescription: " + val("b-desc").replace(/\s*\n+\s*/g, " ") + "\n---");
      t.push("# " + title);
      if (val("b-role")) t.push("## Ruolo\n" + val("b-role"));
      if (val("b-task")) t.push("## Compito\n" + val("b-task"));
      if (val("b-context")) t.push("## Contesto\n" + val("b-context"));
      if (val("b-format")) t.push("## Formato\n" + val("b-format"));
      if (rules.length) t.push("## Regole\n" + rules.map(function (r) { return "- " + r; }).join("\n"));
      if (val("b-example")) t.push("## Esempio\n" + val("b-example"));
      if (val("b-close")) t.push("## Chiusura\n" + val("b-close"));
      return t.join("\n\n") + "\n";
    }
    function check() {
      var list = [], rules = rulesList();
      function add(ok, msg) { list.push('<li class="' + (ok ? "ok" : "ko") + '">' + (ok ? "✓ " : "✗ ") + msg + "</li>"); }
      if (mode === "skill") {
        var raw = val("b-name"), s = slug(raw);
        add(raw && raw === s, raw === s ? "Nome valido: minuscole, numeri e trattini" : "Nel file il nome diventerà “" + (s || "nome-skill") + "”: usa solo minuscole, numeri e trattini");
        var d = val("b-desc");
        add(d.length >= 40, d.length >= 40 ? "Descrizione abbastanza ricca" : "Descrizione troppo corta: di' cosa fa e quando usarla");
        add(/usal[ao]|quando/i.test(d), /usal[ao]|quando/i.test(d) ? "La descrizione dice quando usarla" : "Aggiungi “Usala quando...” con le parole tipiche delle richieste");
      }
      add(!!(val("b-role") && val("b-task")), val("b-role") && val("b-task") ? "Ruolo e compito presenti" : "Indica almeno ruolo e compito");
      add(!!val("b-format"), val("b-format") ? "Formato indicato" : "Indica il formato delle risposte");
      add(rules.some(function (r) { return /\bnon\b/i.test(r); }), rules.some(function (r) { return /\bnon\b/i.test(r); }) ? "C'è almeno una regola in negativo" : "Aggiungi una regola in negativo (cosa non deve fare mai)");
      add(!!val("b-example"), val("b-example") ? "C'è un esempio dell'output" : "Aggiungi un esempio della risposta attesa");
      checks.innerHTML = list.join("");
    }
    function render() {
      out.textContent = compose();
      check();
      $$(".skill-only", builder).forEach(function (n) { n.hidden = mode !== "skill"; });
      dl.hidden = mode !== "skill";
      file.textContent = mode === "skill" ? "SKILL.md" : "Istruzioni del Gem";
      $("#b-name-help").textContent = mode === "skill" ? "Per la skill: minuscole, numeri e trattini." : "Per il Gem: un nome che dica materia, funzione e destinatari.";
    }
    $$("[data-mode]", builder).forEach(function (b) {
      b.addEventListener("click", function () {
        mode = b.dataset.mode;
        $$("[data-mode]", builder).forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        render();
      });
    });
    ids.forEach(function (i) { el[i].addEventListener("input", render); });
    dl.addEventListener("click", function () { download(compose(), "SKILL.md"); });
    render();
  }

  /* ---------- scaletta della lezione ---------- */
  var LESSON = [
    { t: 10, f: "Aggancio", c: "Stessa richiesta fatta a Gemini normale e a un Gem: cosa cambia?", col: "#1d3a8a" },
    { t: 15, f: "Che cos'è un Gem", c: "Componenti, esempi scolastici, vantaggi e limiti", col: "#7b4bb7" },
    { t: 10, f: "La transizione", c: "Tabella delle date per tipo di account", col: "#c8102e" },
    { t: 20, f: "Che cos'è una skill", c: "Anatomia, SKILL.md, attivazione con /, combinazione, confronto con i Gem", col: "#12786b" },
    { t: 15, f: "Scrivere buone istruzioni", c: "Schema in quattro elementi, descrizione debole e descrizione efficace", col: "#2f4fb0" },
    { t: 25, f: "Laboratorio 1", c: "A coppie: creare un Gem (account scolastico) o una skill (account personale) partendo da un modello pronto", col: "#0e5c52" },
    { t: 15, f: "Laboratorio 2", c: "Prove “furbe”: ogni coppia cerca di far sbagliare lo strumento di un'altra coppia", col: "#5b3591" },
    { t: 10, f: "Chiusura", c: "Cosa migliorare nelle istruzioni; regole di privacy", col: "#8a1c2f" }
  ];
  var lb = $("#lessonBar"), ld = $("#lessonDetail"), lt = $("#lessonTable tbody");
  if (lb && ld && lt) {
    var start = 0;
    LESSON.forEach(function (s, i) {
      var b = document.createElement("button");
      b.style.flex = String(s.t); b.style.background = s.col;
      b.textContent = s.f; b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", s.f + ", " + s.t + " minuti");
      var from = start, to = start + s.t;
      b.addEventListener("click", function () {
        $$("button", lb).forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        ld.innerHTML = "<h4>" + esc(s.f) + ", dal minuto " + from + " al " + to + " (" + s.t + " min)</h4><p>" + esc(s.c) + "</p>";
      });
      lb.appendChild(b);
      var tr = document.createElement("tr");
      tr.innerHTML = "<td>" + s.t + " min</td><td>" + esc(s.f) + "</td><td>" + esc(s.c) + "</td>";
      lt.appendChild(tr);
      start = to;
      if (i === 0) setTimeout(function () { b.click(); }, 0);
    });
  }

  /* ---------- approfondimenti ---------- */
  var grid = $("#deepGrid");
  if (grid) {
    var list = (window.APPROFONDIMENTI || []).slice().sort(function (a, b) { return (b.data || "").localeCompare(a.data || ""); });
    if (!list.length) {
      grid.outerHTML = '<div class="deep-empty"><strong>I primi approfondimenti sono in preparazione</strong>Qui troverai guide di dettaglio su descrizioni, file di riferimento, skill combinate e altro ancora.</div>';
    } else {
      list.forEach(function (it) {
        var a = document.createElement("a");
        a.className = "deep-card"; a.href = it.url;
        var meta = [];
        if (it.data) { var p = it.data.split("-"); meta.push(new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" })); }
        if (it.durata) meta.push(it.durata);
        a.innerHTML = "<h3>" + esc(it.titolo || "") + "</h3><p>" + esc(it.descrizione || "") + "</p>" + (meta.length ? '<span class="deep-meta">' + esc(meta.join(", ")) + "</span>" : "");
        grid.appendChild(a);
      });
    }
  }
})();

/* ---------- cielo di nodi: rete neurale come un cielo stellato ---------- */
(function () {
  "use strict";
  var c = document.getElementById("sky");
  if (!c || !c.getContext) return;
  var ctx = c.getContext("2d");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W, H, dpr, nodes = [], pulses = [], cols = [], raf = null, last = 0;
  var LINK = 160;

  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    cols = ["--node-a", "--node-b", "--node-c"].map(function (v) { return cs.getPropertyValue(v).trim() || "29, 58, 138"; });
  }
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var target = Math.max(30, Math.min(120, Math.round(W * H / 11000)));
    while (nodes.length < target) nodes.push(makeNode());
    nodes.length = target;
    nodes.forEach(function (n) { n.x = Math.min(n.x, W); n.y = Math.min(n.y, H); });
  }
  function makeNode() {
    var big = Math.random() < 0.12;
    return {
      x: Math.random() * (W || 1200), y: Math.random() * (H || 800),
      vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
      r: big ? 2.4 + Math.random() * 1.6 : 0.9 + Math.random() * 1.3,
      c: Math.floor(Math.random() * 3), ph: Math.random() * Math.PI * 2, sp: 0.6 + Math.random() * 1.4, big: big
    };
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    var i, j, a, b, dx, dy, d, al;
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      for (j = i + 1; j < nodes.length; j++) {
        b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y;
        if (Math.abs(dx) > LINK || Math.abs(dy) > LINK) continue;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK) {
          al = (1 - d / LINK) * 0.38;
          ctx.strokeStyle = "rgba(" + cols[a.c] + "," + al.toFixed(3) + ")";
          ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (i = 0; i < pulses.length; i++) {
      var p = pulses[i], A = nodes[p.a], B = nodes[p.b];
      if (!A || !B) continue;
      var x = A.x + (B.x - A.x) * p.t, y = A.y + (B.y - A.y) * p.t;
      var g = ctx.createRadialGradient(x, y, 0, x, y, 7);
      g.addColorStop(0, "rgba(" + cols[A.c] + ",0.9)"); g.addColorStop(1, "rgba(" + cols[A.c] + ",0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
    }
    for (i = 0; i < nodes.length; i++) {
      a = nodes[i];
      var tw = reduce ? 0.8 : 0.55 + 0.45 * Math.sin(t / 1000 * a.sp + a.ph);
      if (a.big) {
        var gr = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, a.r * 5);
        gr.addColorStop(0, "rgba(" + cols[a.c] + "," + (0.35 * tw).toFixed(3) + ")");
        gr.addColorStop(1, "rgba(" + cols[a.c] + ",0)");
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(a.x, a.y, a.r * 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "rgba(" + cols[a.c] + "," + (0.35 + 0.5 * tw).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
    }
  }
  function step(t) {
    var dt = Math.min(50, t - (last || t)); last = t;
    nodes.forEach(function (n) {
      n.x += n.vx * dt / 16; n.y += n.vy * dt / 16;
      if (n.x < -20) n.x = W + 20; if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20; if (n.y > H + 20) n.y = -20;
    });
    if (Math.random() < 0.04 && pulses.length < 6) {
      var a = Math.floor(Math.random() * nodes.length), best = -1, bd = LINK;
      for (var k = 0; k < nodes.length; k++) {
        if (k === a) continue;
        var dx = nodes[a].x - nodes[k].x, dy = nodes[a].y - nodes[k].y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < bd && d > 40) { bd = d; best = k; }
      }
      if (best >= 0) pulses.push({ a: a, b: best, t: 0, s: 0.008 + Math.random() * 0.01 });
    }
    pulses = pulses.filter(function (p) { p.t += p.s * dt / 16; return p.t < 1; });
    draw(t);
    raf = requestAnimationFrame(step);
  }
  function start() { if (!raf && !reduce) { last = 0; raf = requestAnimationFrame(step); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }

  readColors(); resize();
  if (reduce) draw(0); else start();
  window.addEventListener("resize", function () { resize(); if (reduce) draw(0); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
  new MutationObserver(function () { readColors(); if (reduce) draw(0); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
