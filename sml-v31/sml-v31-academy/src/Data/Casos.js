// ¿CUÁL ES TU CASO? · quien entra dice de dónde parte y la portada le enseña lo suyo en su orden. Nadie está obligado a elegir: sin elegir se ve «cero».
// `enlace`: lo que va en la dirección para mandarle a alguien su recorrido, «/?caso=ya-entreno».
import { existingPlans } from './Programs.js';

export const CASOS = {
  cero: {
    enlace: 'empiezo', nombre: 'Nunca he entrenado', nota: 'O lo dejé hace tiempo',
  },
  nivel: {
    enlace: 'ya-entreno', nombre: 'Ya entreno', nota: 'Y quiero mejorar',
    titulo: ['Mejora tu Muay\u00a0Thai', 'en cada sesión.'],
    subtitulo: 'Para quien ya entrena y quiere corregir, sumar recursos o prepararse para competir.',
  },
  empresas: {
    enlace: 'empresas', nombre: 'Empresas y eventos',
    titulo: ['Muay\u00a0Thai para tu', 'empresa o evento.'],
    subtitulo: 'Experiencias a medida en Madrid para empresas, hoteles, eventos y marcas.',
    contexto: 'Yo pongo el entrenador, el material y la coordinación. Tú pones el espacio y el público.',
  },
};

export const casoDe = (enlace) => Object.keys(CASOS).find((id) => CASOS[id].enlace === enlace) ?? null;

// La dirección con el caso puesto. Conserva lo demás que llevara (de qué campaña viene, el formato).
export function conCaso(direccion, id) {
  const url = new URL(direccion);
  url.searchParams.set('caso', CASOS[id].enlace);
  return `${url.pathname}${url.search}${url.hash}`;
}

// Con quién se entrena: el nombre corto del selector y lo que cuesta. Los importes salen de Programs.js.
const precio = (id) => existingPlans.find((p) => p.id === id).precio;
export const FORMATOS = [
  { id: 'individual', nombre: 'Solo', precio: precio('1-1'), unidad: '' },
  { id: 'parejas', nombre: 'En pareja', precio: precio('duo'), unidad: 'por persona' },
  { id: 'grupos', nombre: 'En grupo', precio: precio('grupo'), unidad: '' },
];
