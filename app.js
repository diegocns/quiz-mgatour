(function () {
  "use strict";
  var C = window.MGA, Q = C.perguntas, KEY = "mga-quiz-v1";
  var $ = function (s) { return document.querySelector(s); };
  var dlg = $("#quiz"), body = $("#quiz-body"), state = { lead: null, answers: {}, step: 0 };

  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && Date.now() - s.at < 14 * 864e5) state = s.state; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), state: state })); } catch (e) {} }
  function reset() { state = { lead: null, answers: {}, step: 0 }; try { localStorage.removeItem(KEY); } catch (e) {} }

  if (C.pixelId) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", C.pixelId); fbq("track", "PageView");
  }
  function track(name) {
    (window.dataLayer = window.dataLayer || []).push({ event: name });
    if (window.fbq) fbq(name === "Lead" ? "track" : "trackCustom", name);
  }
  function send(extra) {
    if (!C.webhook || !state.lead) return;
    var data = Object.assign({ origem: "quiz-mgatour", cidade_aproximada: window.MGA_ORIGEM.n, url: location.href }, state.lead, extra);
    fetch(C.webhook, { method: "POST", mode: "no-cors", keepalive: true, body: new URLSearchParams(data) }).catch(function () {});
  }

  function path() { return ["perfil"].concat(C.trilhas[state.answers.perfil] || C.trilhas.lazer); }
  function option(id) { return Q[id].o.filter(function (o) { return o.v === state.answers[id]; })[0]; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* avião percorre o arco BSB → destino conforme o preenchimento (0 a 100) */
  function progress(p) {
    var path = $("#arc"), len = path.getTotalLength(), at = len * p / 100;
    var a = path.getPointAtLength(at), b = path.getPointAtLength(Math.min(len, at + 1)), z = path.getPointAtLength(Math.max(0, at - 1));
    path.style.strokeDasharray = len; path.style.strokeDashoffset = len - at;
    $("#plane").style.transform = "translate(" + a.x + "px," + a.y + "px) rotate(" + Math.atan2(b.y - z.y, b.x - z.x) * 180 / Math.PI + "deg)";
    $("#to").textContent = (state.answers.destino ? option("destino").c : { empresa: "CORP", governo: "GOV", grupo: "GRP" }[state.answers.perfil]) || "???";
  }
  function count(t) { $("#count").textContent = t; }
  function slide(d) { body.classList.remove("in-right", "in-left"); void body.offsetWidth; body.classList.add(d < 0 ? "in-left" : "in-right"); }
  function mrz(t) { return (String(t).toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Z0-9]+/g, "<") + new Array(37).join("<")).slice(0, 36); }
  var busy = 0, dir = 1;

  function renderLead() {
    progress(0);
    count("Check-in · passaporte"); slide(1);
    body.innerHTML = '<h2>Para começar, quem vai embarcar?</h2><form id="lead" novalidate><div class="pp">' +
      '<div class="pp__top"><div><b>PASSAPORTE</b><small>PASSPORT · MGA TOUR</small></div><div><small>Tipo</small><b>P</b></div></div>' +
      '<div class="pp__body"><div class="pp__photo" aria-hidden="true"><svg viewBox="0 0 60 76"><circle cx="30" cy="26" r="13"/><path d="M5 76c2-24 48-24 50 0z"/></svg><small>Foto</small></div><div>' +
      '<label>Nome<input name="nome" autocomplete="name" placeholder="Seu nome"></label>' +
      '<label>WhatsApp<input name="whatsapp" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="(DDD) 90000-0000"></label>' +
      '<label>E-mail<input name="email" type="email" autocomplete="email" placeholder="voce@email.com"></label></div></div>' +
      '<div class="pp__meta"><div><small>Nacionalidade</small><b>BRASILEIRA</b></div><div><small>Emissão</small><b>' + new Date().toLocaleDateString("pt-BR") + '</b></div><div><small>Origem</small><b data-from>' + window.MGA_ORIGEM.c + '</b></div></div>' +
      '<div class="pp__mrz" aria-hidden="true"><span id="mrz1"></span><span id="mrz2"></span></div>' +
      '<div class="pp__stamp" id="stamp" aria-hidden="true"><span>MGA TOUR</span><b>EMITIDO</b></div></div>' +
      '<input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<label class="check"><input type="checkbox" name="lgpd"> <span>Autorizo a MGA Tour a me contatar e concordo com a <a href="' + C.privacidade + '" target="_blank" rel="noopener">política de privacidade</a>.</span></label>' +
      '<p class="err" role="alert"></p><button class="btn btn--block">Carimbar meu passaporte</button></form>';
    var form = $("#lead"), tel = form.elements.whatsapp;
    tel.addEventListener("input", function () {
      var d = tel.value.replace(/\D/g, "");
      if (d.length > 11 && d.indexOf("55") === 0) d = d.slice(2);
      d = d.slice(0, 11);
      tel.value = d.length < 3 ? d : "(" + d.slice(0, 2) + ") " + (d.length > 10 ? d.slice(2, 7) + "-" + d.slice(7) : d.slice(2, 6) + (d.length > 6 ? "-" + d.slice(6) : ""));
    });
    function updateMrz() {
      $("#mrz1").textContent = mrz("P BRA " + form.elements.nome.value);
      $("#mrz2").textContent = mrz("MGATOUR " + tel.value.replace(/\D/g, ""));
    }
    form.addEventListener("input", updateMrz); updateMrz();
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var el = form.elements, nome = el.nome.value.trim(), d = tel.value.replace(/\D/g, ""), mail = el.email.value.trim(), err = "";
      if (el.website.value || busy) return;
      if (nome.replace(/[^A-Za-zÀ-ÿ]/g, "").length < 2) err = "Informe seu nome.";
      else if (d.length < 10 || d.length > 11 || +d.slice(0, 2) < 11 || (d.length === 11 && d[2] !== "9")) err = "Confira o WhatsApp com DDD.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail)) err = "Confira o e-mail.";
      else if (!el.lgpd.checked) err = "Marque a autorização para continuar.";
      if (err) { form.querySelector(".err").textContent = err; return; }
      state.lead = { nome: nome, whatsapp: "55" + d, email: mail };
      save(); send({ etapa: "contato" }); track("Lead");
      $("#stamp").classList.add("on"); busy = setTimeout(function () { busy = 0; render(); }, 1100);
    });
  }

  function render() {
    body.scrollTop = 0;
    if (!state.lead) return renderLead();
    var p = path();
    if (state.step >= p.length) return renderResult();
    var id = p[state.step], q = Q[id], total = state.answers.perfil ? p.length : 7;
    progress(Math.round(state.step / total * 100));
    count("Pergunta " + (state.step + 1) + " de " + total); slide(dir);
    body.innerHTML = "<h2 tabindex=\"-1\">" + q.t + "</h2>" + (q.h ? '<p class="hint">' + q.h + "</p>" : "") +
      '<div class="opts">' + q.o.map(function (o) {
        return '<button type="button" class="opt' + (state.answers[id] === o.v ? " on" : "") + '" data-v="' + o.v + '" style="--i:' + q.o.indexOf(o) + '"><i aria-hidden="true">' + o.i + "</i><span>" + o.l + "</span></button>";
      }).join("") + "</div>" + (state.step ? '<button type="button" class="link" id="back">← Voltar</button>' : "");
    var locked = false;
    body.querySelectorAll(".opt").forEach(function (b) {
      b.addEventListener("click", function () {
        if (locked || busy) return; locked = true; dir = 1;
        if (id === "perfil" && state.answers.perfil !== b.dataset.v) state.answers = {};
        state.answers[id] = b.dataset.v; b.classList.add("on");
        progress(Math.round((state.step + 1) / (state.answers.perfil ? path().length : 7) * 100));
        busy = setTimeout(function () {
          state.step++; save();
          if (state.step < path().length) { busy = 0; return render(); }
          finish(); count("Emitindo"); body.innerHTML = '<div class="issuing"><i></i><p>Emitindo o seu cartão de embarque…</p></div>';
          busy = setTimeout(function () { busy = 0; render(); }, 1400);
        }, 420);
      });
    });
    if (state.step) $("#back").addEventListener("click", function () { if (busy) return; state.step--; dir = -1; save(); render(); });
    body.querySelector("h2").focus();
  }

  function score() {
    var u = 0, f = 0, mu = 0, mf = 0, ids = path().slice(1);
    ids.forEach(function (id) {
      var o = option(id) || {};
      u += o.u || 0; f += o.f || 0;
      mu += Math.max.apply(null, Q[id].o.map(function (x) { return x.u || 0; }));
      mf += Math.max.apply(null, Q[id].o.map(function (x) { return x.f || 0; }));
    });
    var up = Math.round(u / mu * 100), fp = Math.round(f / mf * 100), c = C.cortes, q;
    if (state.answers.quando === "semdata" && state.answers.perfil === "lazer") q = "Não qualificado";
    else if (up >= c.qualificado.u && fp >= c.qualificado.f) q = "Qualificado";
    else if (up >= c.morno.u) q = "Com ressalva";
    else q = state.answers.perfil === "lazer" ? "Não qualificado" : "Com ressalva";
    return { qualificacao: q, urgencia: up, encaixe: fp };
  }

  function summary() { return path().map(function (id) { return Q[id].t + " " + option(id).l; }); }

  function finish() {
    send(Object.assign({ etapa: "quiz", respostas: summary().join(" | ") }, score()));
    track("QuizComplete");
  }

  function renderResult() {
    progress(100); count("Cartão emitido"); slide(1);
    var a = state.answers, r = score(), nome = state.lead.nome.split(" ")[0], lazer = a.perfil === "lazer";
    var frio = r.qualificacao === "Não qualificado";
    var dest = a.destino ? option("destino").c : { empresa: "CORP", governo: "GOV" }[a.perfil] || "MGA";
    var txt = {
      lazer: "Um consultor vai comparar voos, hotéis e condições e te apresentar opções com a recomendação da MGA.",
      empresa: "Um consultor vai entender a política de viagem da sua empresa e montar a proposta de gestão.",
      governo: "Um consultor vai tratar a sua demanda com sigilo, protocolo e conformidade.",
      grupo: "Um consultor vai planejar a logística para o grupo embarcar junto."
    }[a.perfil];
    var msg = "Olá, MGA Tour! Sou " + state.lead.nome + " e fiz o quiz do site.\n\n" + path().map(function (id) { return "• " + option(id).l; }).join("\n");
    var wa = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(msg);
    body.innerHTML =
      '<div class="bp bp--res"><div class="bp__main"><div class="bp__head"><b>MGA TOUR</b><span>CARTÃO DE EMBARQUE</span></div>' +
      '<div class="bp__route"><div><small>De</small><strong>' + window.MGA_ORIGEM.c + '</strong><em>' + window.MGA_ORIGEM.n + '</em></div><div class="bp__line" aria-hidden="true"><span class="flyer"><svg viewBox="-14 -9 30 18"><path d="M-12,-8 L15,0 L-12,8 L-6,0 Z"/></svg></span></div>' +
      "<div><small>Para</small><strong>" + dest + "</strong><em>" + esc(a.destino ? option("destino").l : option("perfil").l) + "</em></div></div>" +
      '<div class="bp__grid bp__grid--2"><div><small>Passageiro</small><strong>' + esc(state.lead.nome) + "</strong></div><div><small>Embarque</small><strong>" + esc((option(a.quando ? "quando" : a.prazo ? "prazo" : "tipogrupo") || {}).l || "A combinar") + "</strong></div></div></div>" +
      '<div class="bp__stub" aria-hidden="true"><div class="bp__code"></div><small>MGA TOUR</small></div>' +
      '<div class="stamp" aria-hidden="true"><span>MGA TOUR</span><b>' + (frio ? "EM<br>PLANOS" : "CHECK-IN<br>FEITO") + "</b></div></div>" +
      (frio
        ? "<h2>" + esc(nome) + ", comece acompanhando as promoções.</h2><p>Como a viagem ainda não tem data, entre nos grupos de WhatsApp da MGA Tour e receba oportunidades para decidir com calma.</p>" +
          '<a class="btn btn--block" id="go" target="_blank" rel="noopener" href="' + C.grupos + '">Ver os grupos de promoções →</a><a class="link" target="_blank" rel="noopener" href="' + wa + '">Prefiro falar com um consultor</a>'
        : "<h2>" + esc(nome) + ", sua viagem já tem consultor.</h2><p>" + txt + "</p>" +
          '<a class="btn btn--block btn--wa" id="go" target="_blank" rel="noopener" href="' + wa + '">Enviar respostas no WhatsApp</a>') +
      '<button type="button" class="link" id="again">Refazer o quiz</button>';
    $("#go").addEventListener("click", function () { track(frio ? "GruposClick" : "WhatsAppClick"); });
    $("#again").addEventListener("click", function () { reset(); dir = 1; render(); });
  }

  dlg.addEventListener("keydown", function (e) {   /* atalhos 1 a 9 */
    if (e.target.tagName === "INPUT" || busy) return;
    var b = body.querySelectorAll(".opt")[+e.key - 1]; if (b) b.click();
  });
  document.querySelectorAll("[data-quiz]").forEach(function (b) {
    b.addEventListener("click", function () {
      var pre = b.dataset.quiz;
      if (pre && state.answers.perfil !== pre) { state.answers = { perfil: pre }; state.step = 1; save(); }
      if (!dlg.open) dlg.showModal(); document.documentElement.classList.add("lock"); track("QuizStart"); render();
    });
  });
  $("#close").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("close", function () { document.documentElement.classList.remove("lock"); });
  $("#wa-float").href = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent("Olá, MGA Tour! Quero planejar uma viagem.");
  $("#priv").href = C.privacidade;
})();
