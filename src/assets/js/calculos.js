/* Fórmulas de las calculadoras. Funciones puras, sin acceso al DOM,
   para poder probarlas fuera del navegador. */
(function (raiz) {
  "use strict";

  var PUERTA_M2 = 0.8 * 2.0;   // puerta interior estándar
  var VENTANA_M2 = 1.2 * 1.2;  // ventana media
  var MARGEN_PINTURA = 0.10;   // 10 % extra por pérdidas, rodillo y retoques

  function num(v, def) {
    var n = typeof v === "number" ? v : parseFloat(String(v).replace(",", "."));
    return isFinite(n) ? n : def;
  }
  function noNeg(v) { return v > 0 ? v : 0; }

  /* Combinación de botes (15 L, 4 L, 1 L) que cubre los litros con el menor
     sobrante; a igualdad, con menos botes. */
  function combinarBotes(litros) {
    var mejor = null;
    var max15 = Math.ceil(litros / 15) + 1;
    for (var a = 0; a <= max15; a++) {
      for (var b = 0; b <= 4; b++) {
        for (var c = 0; c <= 4; c++) {
          var total = 15 * a + 4 * b + c;
          if (total < litros || total === 0) continue;
          var botes = a + b + c;
          if (!mejor || total < mejor.total || (total === mejor.total && botes < mejor.botes)) {
            mejor = { b15: a, b4: b, b1: c, total: total, botes: botes };
          }
        }
      }
    }
    return mejor;
  }

  function pintura(d) {
    var largo = noNeg(num(d.largo, 0));
    var ancho = noNeg(num(d.ancho, 0));
    var alto = noNeg(num(d.alto, 0));
    var puertas = noNeg(Math.round(num(d.puertas, 0)));
    var ventanas = noNeg(Math.round(num(d.ventanas, 0)));
    var manos = Math.max(1, Math.round(num(d.manos, 2)));
    var rendimiento = Math.max(0.5, num(d.rendimiento, 10));
    var techo = d.techo === true || d.techo === "on" || d.techo === "true";

    var paredes = noNeg(2 * (largo + ancho) * alto - puertas * PUERTA_M2 - ventanas * VENTANA_M2);
    var superficieTecho = techo ? largo * ancho : 0;
    var superficie = paredes + superficieTecho;
    var litros = superficie * manos / rendimiento * (1 + MARGEN_PINTURA);
    var botes = litros > 0 ? combinarBotes(litros) : null;

    return {
      paredes: paredes,
      techo: superficieTecho,
      superficie: superficie,
      litros: litros,
      botes: botes
    };
  }

  function consumo(d) {
    var potencia = noNeg(num(d.potencia, 0));      // W
    var horas = Math.min(24, noNeg(num(d.horas, 0)));
    var dias = Math.min(31, noNeg(num(d.dias, 30)));
    var precio = noNeg(num(d.precio, 0.15));       // €/kWh
    var kwhDia = potencia * horas / 1000;
    var kwhMes = kwhDia * dias;
    var costeMes = kwhMes * precio;
    return {
      kwhDia: kwhDia,
      kwhMes: kwhMes,
      kwhAnio: kwhMes * 12,
      costeMes: costeMes,
      costeAnio: costeMes * 12
    };
  }

  var EQUIPOS_KW = [2.5, 3.5, 5.0, 6.0, 7.0];
  var FRIG_POR_KW = 860;

  function aire(d) {
    var m2 = noNeg(num(d.m2, 0));
    var alto = Math.max(2, num(d.alto, 2.5));
    var personas = noNeg(Math.round(num(d.personas, 2)));
    var sol = num(d.sol, 1);              // 1 normal · 1.15 muy soleada / oeste
    var aislamiento = num(d.aislamiento, 1); // 0.9 bueno · 1 normal · 1.15 malo
    var atico = d.atico === true || d.atico === "on" || d.atico === "true";

    var base = m2 * 100 * (alto / 2.5);
    var frigorias = base * sol * aislamiento * (atico ? 1.15 : 1) + Math.max(0, personas - 2) * 150;
    var kw = frigorias / FRIG_POR_KW;
    var recomendado = null;
    for (var i = 0; i < EQUIPOS_KW.length; i++) {
      if (EQUIPOS_KW[i] >= kw - 1e-9) { recomendado = EQUIPOS_KW[i]; break; }
    }
    return {
      frigorias: frigorias,
      kw: kw,
      btu: frigorias * 3.968,
      equipoKw: recomendado,            // null = más de 7 kW
      equipoFrigorias: recomendado ? recomendado * FRIG_POR_KW : null
    };
  }

  /* Suelo laminado / vinílico / tarima */
  function suelo(d) {
    var largo = noNeg(num(d.largo, 0)), ancho = noNeg(num(d.ancho, 0));
    var m2Paquete = Math.max(0.1, num(d.m2Paquete, 2.2));
    var desperdicio = noNeg(num(d.desperdicio, 0.07));
    var puertas = noNeg(Math.round(num(d.puertas, 1)));
    var largoRodapie = Math.max(0.5, num(d.largoRodapie, 2.4));
    var m2Rollo = Math.max(0.5, num(d.m2Rollo, 15));
    var superficie = largo * ancho;
    var aComprar = superficie * (1 + desperdicio);
    var paquetes = superficie > 0 ? Math.ceil(aComprar / m2Paquete - 1e-9) : 0;
    var rodapie = noNeg(2 * (largo + ancho) - puertas * 0.8);
    var piezasRodapie = rodapie > 0 ? Math.ceil(rodapie * 1.05 / largoRodapie - 1e-9) : 0;
    var rollos = superficie > 0 ? Math.ceil(superficie * 1.05 / m2Rollo - 1e-9) : 0;
    return { superficie: superficie, aComprar: aComprar, paquetes: paquetes, m2Comprados: paquetes * m2Paquete,
      rodapie: rodapie, piezasRodapie: piezasRodapie, rollos: rollos };
  }

  /* Azulejos y baldosas */
  function azulejos(d) {
    var largo = noNeg(num(d.largo, 0)), alto = noNeg(num(d.alto, 0));
    var huecos = noNeg(num(d.huecos, 0));
    var piezaA = Math.max(1, num(d.piezaA, 30)), piezaB = Math.max(1, num(d.piezaB, 60)); // cm
    var m2Caja = Math.max(0.05, num(d.m2Caja, 1.44));
    var desperdicio = noNeg(num(d.desperdicio, 0.10));
    var superficie = noNeg(largo * alto - huecos);
    var conMargen = superficie * (1 + desperdicio);
    var m2Pieza = piezaA * piezaB / 10000;
    var piezas = superficie > 0 ? Math.ceil(conMargen / m2Pieza - 1e-9) : 0;
    var cajas = superficie > 0 ? Math.ceil(conMargen / m2Caja - 1e-9) : 0;
    return { superficie: superficie, conMargen: conMargen, piezas: piezas, cajas: cajas, m2Comprados: cajas * m2Caja };
  }

  /* Placas solares para autoconsumo */
  var M2_POR_PANEL = 2.0;
  function solar(d) {
    var consumoAnual = noNeg(num(d.consumo, 3500));    // kWh/año
    var produccion = Math.max(500, num(d.zona, 1425)); // kWh por kWp y año
    var cobertura = Math.min(1.5, noNeg(num(d.cobertura, 70) / 100));
    var potenciaPanel = Math.max(100, num(d.panel, 450)); // W
    var autoconsumo = Math.min(1, noNeg(num(d.autoconsumo, 40) / 100));
    var precio = noNeg(num(d.precio, 0.22));
    var compensacion = noNeg(num(d.compensacion, 0.05));
    var kwpNecesarios = consumoAnual * cobertura / produccion;
    var paneles = kwpNecesarios > 0 ? Math.ceil(kwpNecesarios * 1000 / potenciaPanel - 1e-9) : 0;
    var kwp = paneles * potenciaPanel / 1000;
    var produccionAnual = kwp * produccion;
    var autoconsumida = Math.min(produccionAnual * autoconsumo, consumoAnual);
    var excedentes = produccionAnual - autoconsumida;
    var ahorroAutoconsumo = autoconsumida * precio;
    var ahorroExcedentes = excedentes * compensacion;
    return { paneles: paneles, kwp: kwp, produccionAnual: produccionAnual, superficie: paneles * M2_POR_PANEL,
      autoconsumida: autoconsumida, excedentes: excedentes,
      ahorroAutoconsumo: ahorroAutoconsumo, ahorroExcedentes: ahorroExcedentes,
      ahorroAnual: ahorroAutoconsumo + ahorroExcedentes };
  }

  /* Textos derivados, compartidos por la página y por la generación estática */
  function textoBotes(b) {
    if (!b) return "Introduce las medidas";
    var partes = [];
    if (b.b15) partes.push(b.b15 + (b.b15 === 1 ? " bote de 15 L" : " botes de 15 L"));
    if (b.b4) partes.push(b.b4 + (b.b4 === 1 ? " bote de 4 L" : " botes de 4 L"));
    if (b.b1) partes.push(b.b1 + (b.b1 === 1 ? " bote de 1 L" : " botes de 1 L"));
    var t = partes.length > 1 ? partes.slice(0, -1).join(", ") + " y " + partes[partes.length - 1] : partes[0];
    return t + " (" + b.total + " L en total)";
  }
  function textoEquipo(r) {
    if (!r.kw) return "Introduce los metros cuadrados";
    if (!r.equipoKw) return "Más de 7 kW: valora un sistema por conductos o varios splits y pide estudio a un instalador";
    return "Un split de " + String(r.equipoKw.toFixed(1)).replace(".", ",") + " kW (≈ " +
      formato(r.equipoFrigorias, 0) + " frigorías)";
  }

  var api = {
    pintura: pintura, consumo: consumo, aire: aire, combinarBotes: combinarBotes,
    suelo: suelo, azulejos: azulejos, solar: solar,
    textoBotes: textoBotes, textoEquipo: textoEquipo, formato: formato, salidas: salidas
  };

  function formato(n, dec) {
    if (typeof n !== "number" || !isFinite(n)) return "–";
    return n.toLocaleString("es-ES", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: "always" });
  }

  /* Valores de salida por calculadora: clave -> texto ya formateado.
     La clave "principal" es la cifra grande (número sin formatear). */
  function salidas(tipo, d) {
    if (tipo === "pintura") {
      var p = pintura(d);
      return {
        principal: p.litros, decimales: 1,
        paredes: formato(p.paredes, 1) + " m²",
        techo: formato(p.techo, 1) + " m²",
        superficie: formato(p.superficie, 1) + " m²",
        botes: textoBotes(p.botes)
      };
    }
    if (tipo === "consumo") {
      var c = consumo(d);
      return {
        principal: c.costeMes, decimales: 2,
        kwhDia: formato(c.kwhDia, 2) + " kWh",
        kwhMes: formato(c.kwhMes, 1) + " kWh",
        kwhAnio: formato(c.kwhAnio, 0) + " kWh",
        costeAnio: formato(c.costeAnio, 2) + " €"
      };
    }
    if (tipo === "aire") {
      var a = aire(d);
      return {
        principal: a.frigorias, decimales: 0,
        kw: formato(a.kw, 2) + " kW",
        btu: formato(a.btu, 0) + " BTU/h",
        equipo: textoEquipo(a)
      };
    }
    if (tipo === "suelo") {
      var s = suelo(d);
      return {
        principal: s.paquetes, decimales: 0,
        superficie: formato(s.superficie, 2) + " m²",
        aComprar: formato(s.aComprar, 2) + " m²",
        m2Comprados: formato(s.m2Comprados, 2) + " m²",
        rodapie: formato(s.rodapie, 1) + " m (" + s.piezasRodapie + (s.piezasRodapie === 1 ? " pieza)" : " piezas)"),
        rollos: s.rollos + (s.rollos === 1 ? " rollo" : " rollos")
      };
    }
    if (tipo === "azulejos") {
      var z = azulejos(d);
      return {
        principal: z.cajas, decimales: 0,
        superficie: formato(z.superficie, 2) + " m²",
        conMargen: formato(z.conMargen, 2) + " m²",
        piezas: formato(z.piezas, 0) + " piezas",
        m2Comprados: formato(z.m2Comprados, 2) + " m²"
      };
    }
    if (tipo === "solar") {
      var o = solar(d);
      return {
        principal: o.paneles, decimales: 0,
        kwp: formato(o.kwp, 2) + " kWp",
        produccionAnual: formato(o.produccionAnual, 0) + " kWh/año",
        superficie: "≈ " + formato(o.superficie, 0) + " m²",
        ahorroAutoconsumo: formato(o.ahorroAutoconsumo, 0) + " €/año",
        ahorroExcedentes: formato(o.ahorroExcedentes, 0) + " €/año",
        ahorroAnual: formato(o.ahorroAnual, 0) + " €/año"
      };
    }
    return null;
  }

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Calculos = api;
})(this);
