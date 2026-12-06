/* Interfaz: aparición de secciones y calculadoras en vivo.
   La página ya llega con un resultado de ejemplo calculado en el HTML,
   así que sin JavaScript se ve completa. */
(function () {
  "use strict";
  var reducido = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Todo lo que esté en pantalla o ya por encima se muestra; así un salto
     brusco (tecla Fin, enlace a una sección) nunca deja nada oculto. */
  if (!reducido && "requestAnimationFrame" in window) {
    var pendientes = Array.prototype.slice.call(document.querySelectorAll(".aparece"));
    if (pendientes.length) {
      document.documentElement.classList.add("js-aparecer");
      var programado = false;
      var revisar = function () {
        programado = false;
        var limite = window.innerHeight * 0.94;
        pendientes = pendientes.filter(function (p) {
          if (p.getBoundingClientRect().top < limite) { p.classList.add("visible"); return false; }
          return true;
        });
        if (!pendientes.length) {
          window.removeEventListener("scroll", alMover);
          window.removeEventListener("resize", alMover);
        }
      };
      var alMover = function () {
        if (!programado) { programado = true; requestAnimationFrame(revisar); }
      };
      revisar();
      window.addEventListener("scroll", alMover, { passive: true });
      window.addEventListener("resize", alMover, { passive: true });
    }
  }

  /* Calculadora */
  var form = document.querySelector("form[data-calc]");
  if (!form || !window.Calculos) return;
  var tipo = form.getAttribute("data-calc");
  var cifra = document.querySelector("[data-principal]");
  var actual = parseFloat(cifra && cifra.getAttribute("data-valor")) || 0;
  var animacion = null;

  function leer() {
    var d = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      d[el.name] = el.type === "checkbox" ? el.checked : el.value;
    });
    return d;
  }

  function mostrarCifra(valor, dec) {
    if (!cifra) return;
    var nodo = cifra.querySelector("[data-num]");
    if (animacion) cancelAnimationFrame(animacion);
    var desde = actual, hasta = valor;
    actual = valor;
    cifra.setAttribute("data-valor", String(valor));
    if (reducido || Math.abs(hasta - desde) < 1e-9) {
      nodo.textContent = Calculos.formato(hasta, dec);
      return;
    }
    var t0 = null, dur = 420;
    function paso(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      nodo.textContent = Calculos.formato(desde + (hasta - desde) * e, dec);
      if (k < 1) animacion = requestAnimationFrame(paso);
    }
    animacion = requestAnimationFrame(paso);
    cifra.classList.remove("actualizada");
    void cifra.offsetWidth;
    cifra.classList.add("actualizada");
  }

  function calcular() {
    var s = Calculos.salidas(tipo, leer());
    if (!s) return;
    mostrarCifra(s.principal, s.decimales);
    document.querySelectorAll("[data-out]").forEach(function (el) {
      var k = el.getAttribute("data-out");
      if (k in s) el.textContent = s[k];
    });
  }

  /* Aparatos predefinidos (calculadora de consumo) */
  var preset = form.querySelector("select[name=aparato]");
  if (preset) {
    preset.addEventListener("change", function () {
      var op = preset.options[preset.selectedIndex];
      if (op.getAttribute("data-w")) form.elements.potencia.value = op.getAttribute("data-w");
      if (op.getAttribute("data-h")) form.elements.horas.value = op.getAttribute("data-h");
    });
  }

  form.addEventListener("input", calcular);
  form.addEventListener("change", calcular);
  form.addEventListener("submit", function (e) { e.preventDefault(); calcular(); });
})();
