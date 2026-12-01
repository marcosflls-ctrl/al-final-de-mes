// Premios del Sorteo de Navidad por décimo (20 €) y su impuesto.
// Programa de premios de Loterías y Apuestas del Estado: importes al billete de 10 décimos ÷ 10.
// Impuesto: gravamen especial sobre premios de loterías (Ley 35/2006, disp. adic. 33.ª):
// exentos los primeros 40.000 € por décimo y el 20 % del resto; en participaciones,
// la exención es proporcional a lo jugado.
import type { Resultados } from '../data/loteria-navidad-2026';

export const PRECIO_DECIMO = 20;
export const EXENTO_DECIMO = 40000;
export const TIPO = 0.2;

export const PREMIOS = {
  primero: 400000,
  segundo: 125000,
  tercero: 50000,
  cuarto: 20000,
  quinto: 6000,
  pedrea: 100,
  aproxPrimero: 2000,
  aproxSegundo: 1250,
  aproxTercero: 960,
  centena: 100,
  terminacion: 100,
  reintegro: 20,
};

export type Linea = { concepto: string; importe: number };

const n5 = (s: string) => s.replace(/\D/g, '').padStart(5, '0').slice(-5);
const vecinos = (s: string): [string, string] => {
  const v = parseInt(s, 10);
  return [String((v + 99999) % 100000).padStart(5, '0'), String((v + 1) % 100000).padStart(5, '0')];
};

/** Premios de un número, por décimo. Se suman todos los que le correspondan. */
export function premiosDe(numero: string, r: Resultados): Linea[] {
  const x = n5(numero);
  const out: Linea[] = [];
  const add = (concepto: string, importe: number) => out.push({ concepto, importe });
  const grandes: [string | null, string, number, number | null][] = [
    [r.gordo, 'Primer premio (el Gordo)', PREMIOS.primero, PREMIOS.aproxPrimero],
    [r.segundo, 'Segundo premio', PREMIOS.segundo, PREMIOS.aproxSegundo],
    [r.tercero, 'Tercer premio', PREMIOS.tercero, PREMIOS.aproxTercero],
  ];
  for (const [p, nombre, importe] of grandes) if (p && x === p) add(nombre, importe);
  r.cuartos.forEach((p) => { if (x === p) add('Cuarto premio', PREMIOS.cuarto); });
  r.quintos.forEach((p) => { if (x === p) add('Quinto premio', PREMIOS.quinto); });
  if (r.pedrea.includes(x)) add('Pedrea', PREMIOS.pedrea);
  // Aproximaciones: número anterior y posterior al primero, segundo y tercero
  const ord = ['primer', 'segundo', 'tercer'];
  grandes.forEach(([p, , , aprox], i) => {
    if (p && aprox && vecinos(p).includes(x)) add(`Aproximación al ${ord[i]} premio`, aprox);
  });
  // Centenas: los otros 99 números de la centena del 1.º, 2.º, 3.º y de cada 4.º
  const conCentena: [string | null, string][] = [[r.gordo, 'primer'], [r.segundo, 'segundo'], [r.tercero, 'tercer'], ...r.cuartos.map((c) => [c, 'cuarto'] as [string, string])];
  conCentena.forEach(([p, nombre]) => {
    if (p && x !== p && x.slice(0, 3) === p.slice(0, 3)) add(`Centena del ${nombre} premio`, PREMIOS.centena);
  });
  // Dos últimas cifras del 1.º, 2.º y 3.º
  grandes.forEach(([p], i) => {
    if (p && x !== p && x.slice(3) === p.slice(3)) add(`Dos últimas cifras del ${ord[i]} premio`, PREMIOS.terminacion);
  });
  // Reintegro: última cifra del Gordo
  if (r.gordo && x !== r.gordo && x.slice(4) === r.gordo.slice(4)) add('Reintegro', PREMIOS.reintegro);
  return out;
}

/** Impuesto y neto de un premio por décimo, según lo jugado (20 € = un décimo entero). */
export function neto(premioDecimo: number, jugado = PRECIO_DECIMO) {
  const parte = jugado / PRECIO_DECIMO;
  const bruto = premioDecimo * parte;
  const exento = EXENTO_DECIMO * parte;
  const impuesto = Math.max(0, bruto - exento) * TIPO;
  return { bruto, exento, impuesto, neto: bruto - impuesto };
}
