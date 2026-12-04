/* Efeitos visuais: mapa pontilhado, aviões, parallax, cartão que inclina, rota e abas. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PLANE = "M-12,-8 L15,0 L-12,8 L-6,0 Z";

  /* mapa-múndi simplificado (lon,lat) */
  var LAND = ["-168,66 -140,71 -95,72 -62,60 -55,50 -75,38 -81,25 -97,26 -97,18 -83,9 -105,20 -124,40 -125,49 -150,60",
    "-80,9 -60,10 -35,-6 -48,-26 -66,-45 -74,-52 -71,-18 -81,-5",
    "-10,36 -9,43 2,51 8,57 12,66 28,71 70,73 110,76 170,69 160,58 135,43 121,25 106,10 98,8 80,8 67,25 57,25 44,12 35,31 22,37 10,44 -5,36",
    "-17,21 -6,36 10,37 32,31 43,12 51,12 40,-15 20,-35 12,-17 9,4 -8,4", "114,-22 131,-12 153,-26 147,-38 115,-34", "-55,60 -20,82 -22,70 -45,60"];
  var CITY = { BSB: [-47.9, -15.8], NYC: [-74, 40.7], LIS: [-9.1, 38.7], DXB: [55.3, 25.2], CDG: [2.3, 48.9] };
  function xy(c) { return [(c[0] + 180) / 360 * 1000, (90 - c[1]) / 180 * 500]; }
  var planes = [];
  function draw() {
  planes = [];
  var from = window.MGA_ORIGEM;
  $$("[data-map]").forEach(function (el, n) {
    var id = "m" + n, land = LAND.map(function (p) { return "<path d='M" + p.split(" ").map(function (s) { return xy(s.split(",").map(Number)).join(","); }).join("L") + "Z'/>"; }).join("");
    var a = xy([from.lon, from.lat]), routes = el.dataset.map.split(",").map(function (k, i) {
      var b = xy(CITY[k]), my = (a[1] + b[1]) / 2 - Math.hypot(a[0] - b[0], a[1] - b[1]) * .28;
      return "<path class='map-route' d='M" + a + " Q" + (a[0] + b[0]) / 2 + "," + my + " " + b + "'/><g class='map-plane' data-o='" + i * .27 + "'><path d='" + PLANE + "'/></g><circle class='pin' cx='" + b[0] + "' cy='" + b[1] + "' r='4'/><circle class='pulse' cx='" + b[0] + "' cy='" + b[1] + "' r='4'/>";
    }).join("");
    el.innerHTML = "<svg viewBox='0 0 1000 500'><defs><pattern id='" + id + "d' width='9' height='9' patternUnits='userSpaceOnUse'><circle cx='2' cy='2' r='1.6'/></pattern><clipPath id='" + id + "c'>" + land + "</clipPath></defs><rect class='dots' width='1000' height='500' fill='url(#" + id + "d)' clip-path='url(#" + id + "c)'/>" + routes + "<circle class='pin' cx='" + a[0] + "' cy='" + a[1] + "' r='5'/></svg>";
    el.querySelectorAll(".map-plane").forEach(function (g) { planes.push({ g: g, p: g.previousElementSibling, o: +g.dataset.o }); });
  });
  }
  draw(); document.addEventListener("origem", function () { draw(); if (calm) requestAnimationFrame(fly); });
  function fly(ts) {
    planes.forEach(function (it) {
      if (!it.g.ownerSVGElement.getClientRects().length) return;
      var len = it.p.getTotalLength(), t = calm ? .5 : (ts / 9000 + it.o) % 1, a = it.p.getPointAtLength(t * len), b = it.p.getPointAtLength(Math.min(len, t * len + 1));
      it.g.setAttribute("transform", "translate(" + a.x + "," + a.y + ") rotate(" + Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + ")");
    });
    if (!calm) requestAnimationFrame(fly);
  }
  requestAnimationFrame(fly);

  /* aparecer ao rolar */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .1 });
  $$(".reveal").forEach(function (e) { io.observe(e); });

  /* parallax, rota que o avião percorre e bússola */
  function scroll() {
    if (!calm) $$("[data-parallax]").forEach(function (e) { e.style.translate = "0 " + scrollY * e.dataset.parallax + "px"; });
    var r = $("#route"), box = r.getBoundingClientRect();
    var p = calm ? 1 : Math.max(0, Math.min(1, (innerHeight * .75 - box.top) / (innerWidth >= 960 ? innerHeight * .45 : box.height)));
    r.style.setProperty("--p", p);
    $$(".stop").forEach(function (s, i, all) { s.classList.toggle("on", p >= i / all.length + .02); });
    if (!calm) $("#compass").style.rotate = scrollY / 5 + "deg";
  }
  addEventListener("scroll", scroll, { passive: true }); addEventListener("resize", scroll); scroll();

  /* cartão de embarque inclina com o mouse */
  var tilt = $("[data-tilt]");
  if (!calm && matchMedia("(pointer: fine)").matches) {
    tilt.addEventListener("mousemove", function (e) { var r = tilt.getBoundingClientRect(); tilt.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 14 + "deg"); tilt.style.setProperty("--rx", -((e.clientY - r.top) / r.height - .5) * 14 + "deg"); });
    tilt.addEventListener("mouseleave", function () { tilt.style.setProperty("--rx", "0deg"); tilt.style.setProperty("--ry", "0deg"); });
  }

  /* abas de situações */
  var SIT = [
    ["Voo cancelado no meio da viagem", "O plantão 24 horas acompanha o deslocamento e busca a alternativa enquanto você segue o seu dia.", "Meu voo foi cancelado. E agora?", "Já estamos verificando as opções de remarcação para você."],
    ["Reunião que mudou de data", "Alterações de última hora são tratadas por um consultor que já conhece as suas regras.", "A reunião passou para quinta.", "Certo. Vamos conferir a regra da tarifa e te apresentar as opções."],
    ["Viagem em família sob medida", "Voo, hotel e traslados pensados juntos, de acordo com o perfil de quem viaja.", "Queremos Europa, com duas crianças.", "Ótimo. Vamos comparar rotas e hotéis que funcionem para a família."],
    ["Delegação que precisa chegar junta", "Bloqueios aéreos e hoteleiros, traslados, alimentação e transporte de material.", "São 35 pessoas para o campeonato.", "Vamos montar a logística para o grupo embarcar junto."]
  ];
  function show(i) {
    var s = SIT[i];
    $$(".sit__tab").forEach(function (t, k) { t.setAttribute("aria-selected", k === i); });
    $("#panel").innerHTML = "<p class='eyebrow'>" + s[0] + "</p><div class='bubble bubble--me'><small>Você</small>" + s[2] + "</div><div class='bubble' style='animation-delay:.5s'><small>MGA Tour</small>" + s[3] + "</div><p class='sit__text'>" + s[1] + "</p>";
  }
  $$(".sit__tab").forEach(function (t, i) { t.addEventListener("click", function () { show(i); }); });
  show(0);
})();
