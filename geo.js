/* Origem aproximada pelo IP: aeroporto principal mais próximo. Sem resposta, fica BSB. */
(function () {
  "use strict";
  var A = ("BSB,Brasília,-15.87,-47.92;GRU,São Paulo,-23.43,-46.47;GIG,Rio de Janeiro,-22.81,-43.25;CNF,Belo Horizonte,-19.62,-43.97;VIX,Vitória,-20.26,-40.29;" +
    "CWB,Curitiba,-25.53,-49.17;FLN,Florianópolis,-27.67,-48.55;POA,Porto Alegre,-29.99,-51.17;GYN,Goiânia,-16.63,-49.22;CGB,Cuiabá,-15.65,-56.12;CGR,Campo Grande,-20.47,-54.67;" +
    "PMW,Palmas,-10.29,-48.36;SSA,Salvador,-12.91,-38.32;AJU,Aracaju,-10.98,-37.07;MCZ,Maceió,-9.51,-35.79;REC,Recife,-8.13,-34.92;JPA,João Pessoa,-7.15,-34.95;" +
    "NAT,Natal,-5.77,-35.37;FOR,Fortaleza,-3.78,-38.53;THE,Teresina,-5.06,-42.82;SLZ,São Luís,-2.59,-44.23;BEL,Belém,-1.38,-48.48;MCP,Macapá,0.05,-51.07;" +
    "MAO,Manaus,-3.04,-60.05;BVB,Boa Vista,2.85,-60.69;PVH,Porto Velho,-8.71,-63.90;RBR,Rio Branco,-9.87,-67.90;" +
    "MIA,Miami,25.79,-80.29;JFK,Nova York,40.64,-73.78;LIS,Lisboa,38.77,-9.13;MAD,Madri,40.47,-3.56;CDG,Paris,49.01,2.55;LHR,Londres,51.47,-0.45;ASU,Assunção,-25.24,-57.52;EZE,Buenos Aires,-34.82,-58.54")
    .split(";").map(function (s) { var p = s.split(","); return { c: p[0], n: p[1], lat: +p[2], lon: +p[3] }; });
  var o = window.MGA_ORIGEM = A[0];

  function apply(found) {
    o = window.MGA_ORIGEM = found;
    document.querySelectorAll("[data-from]").forEach(function (e) { e.textContent = o.c; });
    document.querySelectorAll("[data-from-city]").forEach(function (e) { e.textContent = o.n; });
    document.dispatchEvent(new Event("origem"));
  }
  function nearest(lat, lon) {
    function d(a) { var x = (a.lon - lon) * Math.cos(lat * Math.PI / 180), y = a.lat - lat; return x * x + y * y; }
    var best = A.reduce(function (m, a) { return d(a) < d(m) ? a : m; });
    return d(best) < 144 ? best : null;   /* mais de ~12 graus de distância: mantém o padrão */
  }
  fetch("https://get.geojs.io/v1/ip/geo.json", { referrerPolicy: "no-referrer", signal: AbortSignal.timeout(4000) })
    .then(function (r) { return r.json(); })
    .then(function (g) {
      var lat = parseFloat(g.latitude), lon = parseFloat(g.longitude);
      /* geolocalização só com o país (sem cidade) cai no meio do mapa: não usar */
      var found = g.city && isFinite(lat) && isFinite(lon) && nearest(lat, lon);
      if (found) apply(found);
    })
    .catch(function () {});
})();
