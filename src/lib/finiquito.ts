/**
 * Finiquito e indemnización por despido en 2026 (Estatuto de los Trabajadores).
 *
 * - Despido improcedente: 33 días de salario por año trabajado, máximo 24 mensualidades (art. 56.1 ET).
 *   Contratos anteriores al 12 de febrero de 2012: 45 días por año hasta esa fecha y 33 desde entonces; el total
 *   no puede pasar de 720 días de salario salvo que el tramo anterior a 2012 ya los supere, con un máximo de
 *   42 mensualidades (disposición transitoria 11.ª ET).
 * - Despido objetivo o colectivo (ERE): 20 días por año, máximo 12 mensualidades (arts. 53.1.b y 51.4 ET).
 * - Fin de un contrato temporal: 12 días por año (art. 49.1.c ET).
 * - Los periodos de menos de un año se prorratean por meses, y el mes empezado cuenta como completo
 *   (criterio del Tribunal Supremo).
 * - Salario diario: sueldo bruto anual con las pagas extra entre 365.
 * - Vacaciones: 30 días naturales al año como mínimo (art. 38 ET).
 *
 * Si cambia la normativa (hay una reforma del despido en negociación), solo hay que tocar este archivo.
 */

export const FECHA_REFORMA_2012 = '2012-02-12';

export type Motivo = 'improcedente' | 'objetivo' | 'temporal' | 'sin';

export const MOTIVOS: Record<Motivo, { nombre: string; dias: number; topeMeses: number }> = {
  improcedente: { nombre: 'Despido improcedente', dias: 33, topeMeses: 24 },
  objetivo: { nombre: 'Despido objetivo o ERE', dias: 20, topeMeses: 12 },
  temporal: { nombre: 'Fin de contrato temporal', dias: 12, topeMeses: Infinity },
  sin: { nombre: 'Baja voluntaria o despido disciplinario procedente', dias: 0, topeMeses: 0 },
};

export interface Entrada {
  /** sueldo bruto anual, con las pagas extra */
  brutoAnual: number;
  /** fecha de alta en la empresa (AAAA-MM-DD) */
  inicio: string;
  /** último día trabajado (AAAA-MM-DD) */
  fin: string;
  motivo: Motivo;
  /** días de vacaciones de este año que ya has disfrutado */
  vacacionesDisfrutadas: number;
  /** días de vacaciones al año según tu convenio (30 como mínimo) */
  vacacionesAnuales?: number;
  /** pagas extra prorrateadas en la nómina mensual */
  pagasProrrateadas: boolean;
  /** número de pagas extra al año si no están prorrateadas (normalmente 2) */
  numPagas?: number;
}

export interface Resultado {
  valido: boolean;
  salarioDiario: number;
  antiguedadMeses: number;
  antiguedadTexto: string;
  // finiquito
  diasMesFin: number;
  sueldoMes: number;
  vacacionesPendientes: number;
  importeVacaciones: number;
  pagasPendientes: number;
  finiquito: number;
  // indemnización
  diasIndemnizacion: number;
  indemnizacion: number;
  topada: boolean;
  tramoAnterior2012: number;
  total: number;
}

const DIA = 864e5;
const fecha = (s: string) => {
  const [a, m, d] = s.split('-').map(Number);
  return Date.UTC(a, (m || 1) - 1, d || 1);
};
const diasEntre = (a: number, b: number) => Math.round((b - a) / DIA) + 1; // ambos incluidos

/** Meses de antigüedad, contando como completo el mes empezado. */
export function mesesEntre(inicio: number, fin: number): number {
  if (fin < inicio) return 0;
  const a = new Date(inicio), b = new Date(fin + DIA); // el día siguiente al último trabajado
  let m = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth());
  if (b.getUTCDate() > a.getUTCDate()) m += 1; // mes empezado
  return Math.max(m, 0);
}

function textoMeses(m: number) {
  const a = Math.floor(m / 12), r = m % 12;
  const pa = a ? `${a} ${a === 1 ? 'año' : 'años'}` : '';
  const pm = r ? `${r} ${r === 1 ? 'mes' : 'meses'}` : '';
  return [pa, pm].filter(Boolean).join(' y ') || '0 meses';
}

export function calcularFiniquito(e: Entrada): Resultado {
  const ini = fecha(e.inicio), fin = fecha(e.fin);
  const valido = Number.isFinite(ini) && Number.isFinite(fin) && fin >= ini && e.brutoAnual > 0;
  const salarioDiario = Math.max(0, e.brutoAnual) / 365;
  const base: Resultado = {
    valido, salarioDiario, antiguedadMeses: 0, antiguedadTexto: '', diasMesFin: 0, sueldoMes: 0,
    vacacionesPendientes: 0, importeVacaciones: 0, pagasPendientes: 0, finiquito: 0,
    diasIndemnizacion: 0, indemnizacion: 0, topada: false, tramoAnterior2012: 0, total: 0,
  };
  if (!valido) return base;

  const finD = new Date(fin);
  const anio = finD.getUTCFullYear();
  const numPagas = e.pagasProrrateadas ? 0 : Math.max(0, e.numPagas ?? 2);
  // sueldo mensual sin pagas extra
  const mensual = e.brutoAnual / (12 + numPagas);

  // 1. Días trabajados del último mes (sobre 30, como en la nómina)
  const inicioMes = Math.max(Date.UTC(anio, finD.getUTCMonth(), 1), ini);
  const ultimoDelMes = new Date(fin + DIA).getUTCDate() === 1;
  const mesEntero = ultimoDelMes && inicioMes === Date.UTC(anio, finD.getUTCMonth(), 1);
  const diasMesFin = mesEntero ? 30 : Math.min(30, diasEntre(inicioMes, fin));
  const sueldoMes = mensual / 30 * diasMesFin;

  // 2. Vacaciones generadas este año y no disfrutadas
  const vacAnuales = Math.max(30, e.vacacionesAnuales ?? 30);
  const inicioAnio = Math.max(Date.UTC(anio, 0, 1), ini);
  const diasAnio = diasEntre(inicioAnio, fin);
  const diasDelAnio = (anio % 4 === 0 && (anio % 100 !== 0 || anio % 400 === 0)) ? 366 : 365;
  const generadas = vacAnuales * diasAnio / diasDelAnio;
  const vacacionesPendientes = Math.max(0, generadas - Math.max(0, e.vacacionesDisfrutadas));
  const importeVacaciones = vacacionesPendientes * salarioDiario;

  // 3. Parte de las pagas extra que no has cobrado (devengo semestral: la de junio de enero a junio,
  //    la de Navidad de julio a diciembre). Con más o menos pagas, se reparte el año a partes iguales.
  let pagasPendientes = 0;
  if (numPagas > 0) {
    const mesesPorPaga = 12 / numPagas;
    const mesFin = finD.getUTCMonth(); // 0-11
    const inicioPeriodoMes = Math.floor(mesFin / mesesPorPaga) * mesesPorPaga;
    const inicioPeriodo = Math.max(Date.UTC(anio, inicioPeriodoMes, 1), ini);
    const finPeriodo = Date.UTC(anio, inicioPeriodoMes + mesesPorPaga, 1) - DIA;
    const diasPeriodo = diasEntre(Date.UTC(anio, inicioPeriodoMes, 1), finPeriodo);
    pagasPendientes = mensual * diasEntre(inicioPeriodo, fin) / diasPeriodo;
  }
  const finiquito = sueldoMes + importeVacaciones + pagasPendientes;

  // 4. Indemnización
  const antiguedadMeses = mesesEntre(ini, fin);
  const m = MOTIVOS[e.motivo];
  let diasIndemnizacion = 0, topada = false, tramoAnterior2012 = 0;
  if (m.dias > 0) {
    const reforma = fecha(FECHA_REFORMA_2012);
    if (e.motivo === 'improcedente' && ini < reforma) {
      // Tramo anterior al 12/02/2012 a 45 días y el resto a 33 (DT 11.ª ET)
      const mesesAntes = mesesEntre(ini, Math.min(fin, reforma - DIA));
      const mesesDespues = fin >= reforma ? mesesEntre(reforma, fin) : 0;
      const dAntes = 45 * mesesAntes / 12;
      const dDespues = 33 * mesesDespues / 12;
      tramoAnterior2012 = dAntes;
      if (dAntes > 720) {
        // el tramo anterior a 2012 ya pasa de 720 días: se cobra ese tramo, con un máximo de 42 mensualidades
        diasIndemnizacion = Math.min(dAntes, 42 * 30);
        topada = dAntes > 42 * 30;
      } else {
        diasIndemnizacion = Math.min(dAntes + dDespues, 720);
        topada = dAntes + dDespues > 720;
      }
    } else {
      const d = m.dias * antiguedadMeses / 12;
      const tope = m.topeMeses * 30;
      diasIndemnizacion = Math.min(d, tope);
      topada = d > tope;
    }
  }
  const indemnizacion = diasIndemnizacion * salarioDiario;
  return {
    ...base, antiguedadMeses, antiguedadTexto: textoMeses(antiguedadMeses), diasMesFin, sueldoMes,
    vacacionesPendientes, importeVacaciones, pagasPendientes, finiquito,
    diasIndemnizacion, indemnizacion, topada, tramoAnterior2012, total: finiquito + indemnizacion,
  };
}
