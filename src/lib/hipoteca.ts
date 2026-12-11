/**
 * Calculadora de hipoteca: cuota mensual (sistema francés), intereses, ahorro necesario y cuánto te prestan.
 *
 * - Los bancos suelen financiar como mucho el 80 % del valor de la vivienda (el menor entre precio y tasación);
 *   el resto, más los gastos de compra, se paga con ahorros.
 * - Gastos de compra: el impuesto (ITP en vivienda usada, entre el 6 % y el 10 % según la comunidad; IVA del 10 %
 *   y AJD en obra nueva), notaría, registro y gestoría de la compraventa. Desde la Ley 5/2019, los gastos de la
 *   propia hipoteca (notaría, registro, gestoría e impuesto) los paga el banco; el comprador paga la tasación.
 * - Esfuerzo recomendado: que la cuota no pase del 30-35 % de los ingresos netos.
 */

export const FINANCIACION_MAX = 0.8;
export const ESFUERZO_RECOMENDADO = 0.35;

/** Cuota mensual de un préstamo francés. */
export function cuotaMensual(capital: number, tipoAnual: number, meses: number): number {
  if (capital <= 0 || meses <= 0) return 0;
  const i = tipoAnual / 100 / 12;
  if (Math.abs(i) < 1e-9) return capital / meses;
  return (capital * i) / (1 - Math.pow(1 + i, -meses));
}

/** Capital máximo que se puede pedir con una cuota dada. */
export function capitalPara(cuota: number, tipoAnual: number, meses: number): number {
  if (cuota <= 0 || meses <= 0) return 0;
  const i = tipoAnual / 100 / 12;
  if (Math.abs(i) < 1e-9) return cuota * meses;
  return (cuota * (1 - Math.pow(1 + i, -meses))) / i;
}

export interface Entrada {
  precio: number;
  ahorro: number;
  anios: number;
  /** tipo de interés anual en % (en variable: euríbor + diferencial) */
  tipo: number;
  /** gastos de compra en % del precio */
  gastosPct: number;
  /** ingresos netos al mes de todos los titulares (0 si no se indican) */
  ingresosNetos: number;
}

export interface Resultado {
  gastos: number;
  entrada: number;
  prestamo: number;
  financiacion: number;
  cuota: number;
  totalIntereses: number;
  totalPagado: number;
  esfuerzo: number | null;
  faltaAhorro: number;
  /** precio máximo de vivienda con tus ahorros y con una cuota del 35 % de tus ingresos */
  precioMaximo: number | null;
  prestamoMaximo: number | null;
  primerAnio: { intereses: number; capital: number };
}

export function calcularHipoteca(e: Entrada): Resultado {
  const precio = Math.max(0, e.precio), ahorro = Math.max(0, e.ahorro);
  const meses = Math.round(Math.max(1, e.anios) * 12);
  const gastos = precio * Math.max(0, e.gastosPct) / 100;
  // con los ahorros se pagan primero los gastos y el resto va de entrada
  const entrada = Math.max(0, Math.min(precio, ahorro - gastos));
  const prestamo = Math.max(0, precio - entrada);
  const financiacion = precio > 0 ? prestamo / precio : 0;
  const cuota = cuotaMensual(prestamo, e.tipo, meses);
  const totalPagado = cuota * meses;
  const totalIntereses = Math.max(0, totalPagado - prestamo);
  // ahorro que falta para no pasar del 80 % de financiación
  const faltaAhorro = Math.max(0, precio * (1 - FINANCIACION_MAX) + gastos - ahorro);
  const esfuerzo = e.ingresosNetos > 0 ? cuota / e.ingresosNetos : null;

  // Primer año: cuánto de lo pagado son intereses y cuánto capital
  const i = e.tipo / 100 / 12;
  let pendiente = prestamo, intereses = 0, capital = 0;
  for (let m = 0; m < Math.min(12, meses); m++) {
    const im = pendiente * i;
    intereses += im; capital += cuota - im; pendiente -= cuota - im;
  }

  // Precio máximo: limitado por la cuota (35 % de ingresos) y por los ahorros (20 % + gastos)
  let precioMaximo: number | null = null, prestamoMaximo: number | null = null;
  if (e.ingresosNetos > 0) {
    prestamoMaximo = capitalPara(e.ingresosNetos * ESFUERZO_RECOMENDADO, e.tipo, meses);
    const g = Math.max(0, e.gastosPct) / 100;
    const porAhorro = ahorro / (1 - FINANCIACION_MAX + g); // ahorro = precio·(20 % + gastos)
    // con el préstamo máximo: precio = préstamo + (ahorro − gastos) → precio·(1+g) = préstamo + ahorro
    const porCuota = (prestamoMaximo + ahorro) / (1 + g);
    precioMaximo = Math.min(porAhorro, porCuota);
  }
  return {
    gastos, entrada, prestamo, financiacion, cuota, totalIntereses, totalPagado, esfuerzo, faltaAhorro,
    precioMaximo, prestamoMaximo, primerAnio: { intereses, capital },
  };
}
