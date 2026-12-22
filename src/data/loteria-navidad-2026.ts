// Resultados del Sorteo Extraordinario de Navidad del 22 de diciembre de 2026.
// Se rellenan A MANO el día del sorteo: Loterías y Apuestas del Estado (SELAE) no ofrece
// los resultados en un formato que un robot pueda leer y bloquea las consultas automáticas.
// Números siempre con 5 cifras y entre comillas ('00123').
//   estado: 'pendiente' antes del sorteo · 'en-curso' mientras salen premios · 'final' cuando ha terminado
//   pedrea: los 1.794 números de 1.000 € al billete (100 € al décimo), si se cargan; si está vacía,
//           la página avisa de que la pedrea hay que mirarla en la lista oficial.
export const SORTEO = {
  nombre: 'Sorteo Extraordinario de Navidad',
  fecha: '2026-12-22',
  fechaTexto: 'martes 22 de diciembre de 2026',
  caducidad: '23 de marzo de 2027',
};

export type Resultados = {
  estado: 'pendiente' | 'en-curso' | 'final';
  actualizado: string | null; // ISO, hora de la última comprobación
  gordo: string | null;
  segundo: string | null;
  tercero: string | null;
  cuartos: string[];
  quintos: string[];
  pedrea: string[];
};

export const RESULTADOS: Resultados = {
  estado: 'final',
  actualizado: '2026-12-22T13:15:00+01:00',
  gordo: '11076',
  segundo: '41078',
  tercero: '65539',
  cuartos: ['83256', '63042'],
  quintos: ['46081', '80438', '94529', '91256', '09445', '54028', '68127', '42599'],
  pedrea: [],
};
