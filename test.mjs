import { createRequire } from "node:module";
import assert from "node:assert/strict";
const C = createRequire(import.meta.url)("./src/assets/js/calculos.js");
const cerca = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) < e, `${a} != ${b}`);
// Pintura: 4x3x2,5, 1 puerta, 1 ventana, 2 manos, 10 m2/L -> 31,96 m2, 7,03 L, 2x4L
let p = C.pintura({ largo: 4, ancho: 3, alto: 2.5, puertas: 1, ventanas: 1, manos: 2, rendimiento: 10, techo: false });
cerca(p.paredes, 31.96); cerca(p.litros, 7.0312); assert.deepEqual([p.botes.b15, p.botes.b4, p.botes.b1], [0, 2, 0]);
// Con techo: +12 m2
p = C.pintura({ largo: 4, ancho: 3, alto: 2.5, puertas: 1, ventanas: 1, manos: 2, rendimiento: 10, techo: true });
cerca(p.superficie, 43.96);
// Techo solo con altura 0
p = C.pintura({ largo: 4, ancho: 3, alto: 0, puertas: 1, ventanas: 1, manos: 1, rendimiento: 10, techo: "on" });
cerca(p.paredes, 0); cerca(p.superficie, 12);
// Botes grandes: 31 L -> 2x15 + 1x1 = 31
assert.equal(C.combinarBotes(31).total, 31);
assert.equal(C.combinarBotes(16.2).total, 17);
// Entrada con coma decimal
cerca(C.pintura({ largo: "4,5", ancho: 0, alto: 2, manos: 1, rendimiento: 10 }).paredes, 18);
// Consumo: 1000 W, 4 h, 30 d, 0,22 -> 120 kWh, 26,40 €
let c = C.consumo({ potencia: 1000, horas: 4, dias: 30, precio: 0.22 });
cerca(c.kwhMes, 120); cerca(c.costeMes, 26.4); cerca(c.costeAnio, 316.8);
// Aire: 20 m2 -> 2000 frig, 2,5 kW
let a = C.aire({ m2: 20, alto: 2.5, personas: 2, sol: "1", aislamiento: "1", atico: false });
cerca(a.frigorias, 2000); assert.equal(a.equipoKw, 2.5);
a = C.aire({ m2: 20, alto: 2.5, personas: 2, sol: "1.15", aislamiento: "1", atico: true });
cerca(a.frigorias, 2645); assert.equal(a.equipoKw, 3.5);
a = C.aire({ m2: 20, alto: 2.5, personas: 4, sol: "1", aislamiento: "1" }); cerca(a.frigorias, 2300);
a = C.aire({ m2: 80, alto: 2.5 }); assert.equal(a.equipoKw, null);
// Suelo: 5x4 = 20 m2, +7 % = 21,4 m2, paquetes de 2,2 -> 10 (22 m2); rodapié 18-0,8 = 17,2 m -> 18,06/2,4 -> 8 piezas; rollo 15 -> 21/15 -> 2
let s = C.suelo({ largo: 5, ancho: 4, m2Paquete: 2.2, desperdicio: 0.07, puertas: 1, largoRodapie: 2.4, m2Rollo: 15 });
cerca(s.superficie, 20); cerca(s.aComprar, 21.4); assert.equal(s.paquetes, 10); cerca(s.rodapie, 17.2); assert.equal(s.piezasRodapie, 8); assert.equal(s.rollos, 2);
// Paquete exacto: 2 m2, sin desperdicio, 2 paquetes de 1 m2 -> 2 (no 3 por error de coma flotante)
assert.equal(C.suelo({ largo: 1, ancho: 2, m2Paquete: 1, desperdicio: 0 }).paquetes, 2);
// Azulejos: pared 3 x 2,4 = 7,2 - 1,6 = 5,6 m2, +10 % = 6,16; pieza 30x60 = 0,18 -> 35 piezas; caja 1,44 -> 5 cajas
let z = C.azulejos({ largo: 3, alto: 2.4, huecos: 1.6, piezaA: 30, piezaB: 60, m2Caja: 1.44, desperdicio: 0.10 });
cerca(z.superficie, 5.6); assert.equal(z.piezas, 35); assert.equal(z.cajas, 5);
// Solar: 3500 kWh, 70 %, 1425 -> 1,719 kWp -> 4 paneles de 450 W = 1,8 kWp -> 2565 kWh
let o = C.solar({ consumo: 3500, zona: 1425, cobertura: 70, panel: 450, autoconsumo: 40, precio: 0.22, compensacion: 0.05 });
assert.equal(o.paneles, 4); cerca(o.kwp, 1.8); cerca(o.produccionAnual, 2565);
cerca(o.autoconsumida, 1026); cerca(o.ahorroAutoconsumo, 225.72); cerca(o.ahorroExcedentes, 76.95);
// Autoconsumo no puede superar el consumo
o = C.solar({ consumo: 1000, zona: 1425, cobertura: 150, panel: 450, autoconsumo: 100 }); assert.ok(o.autoconsumida <= 1000);
for (const t of ["suelo", "azulejos", "solar"]) assert.ok(C.salidas(t, {}));
// Textos
console.log(C.salidas("pintura", { largo: 4, ancho: 3, alto: 2.5, puertas: 1, ventanas: 1, manos: 2, rendimiento: 10 }));
console.log(C.salidas("consumo", { potencia: 1000, horas: 4, dias: 30, precio: 0.22 }));
console.log(C.salidas("aire", { m2: 20 }));
console.log("OK: todas las pruebas pasan");
