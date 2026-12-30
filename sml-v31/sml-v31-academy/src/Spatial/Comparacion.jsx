import React from 'react';
import { existingPlans } from '../Data/Programs.js';

// LOS PRECIOS, UNO AL LADO DE OTRO: una sesión individual, una clase en grupo o un plan mensual. Las dos primeras se prueban sueltas; `ademas`, lo que cuesta al mes si se repite. Los tres se leen de un vistazo en el móvil.
// Lo que vale para los tres (material, sin permanencia) va una sola vez, encima de la tabla. Los importes salen de Programs.js.
const plan = (id) => existingPlans.find((p) => p.id === id);
const euros = (n) => `${n.toLocaleString('es-ES', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}\u00a0€`;
const [suelta, grupo, mensual] = [plan('1-1'), plan('grupo'), plan('arsenal')];

export const formas = [
  { id: 'probar', nombre: 'Individual', que: 'Una sesión, tú y yo', precio: euros(suelta.precio), unidad: '/ sesión' },
  { id: 'grupo', nombre: 'En grupo', que: 'Una clase, hasta 4 personas', precio: euros(grupo.precio), unidad: '/ clase', ademas: `o ${euros(grupo.alMes[0])} al mes` },
  { id: 'meses', nombre: 'Plan mensual', que: 'Tú y yo, cada semana', desde: 'desde ', precio: euros(mensual.precio), unidad: '/ mes' },
];
const filas = [
  ['Para ti si…', 'Quieres probar con toda la atención', 'Quieres probar y te motiva la gente', 'Quieres avanzar con un plan tuyo'],
  ['Cada clase te sale a', euros(suelta.precio), <>{euros(grupo.precio)}<small>al mes, {euros(grupo.alMes[0] / 4)}</small></>, euros(mensual.precio / (mensual.sesionesSemana * 4))],
  ['El día y el sitio', 'Los eliges tú', 'Los del grupo de tu barrio', 'Los eliges tú'],
  ['Te comprometes a', 'Solo esa clase', 'Solo esa clase, o un mes si quieres', 'Un mes, y tú decides si sigues'],
];

// Los papeles van escritos porque, con la rejilla puesta, algunos lectores de pantalla dejan de ver una tabla.
export default function Comparacion({ onReservar, onGrupos, onPlanes, onParejas }) {
  const botones = [['Reservar', '#calendario', onReservar], ['Ver grupos', '#grupos', onGrupos], ['Ver planes', '#planes-mensuales', onPlanes]];
  return <div className="comparar">
    <table role="table" aria-label="Sesión individual, clase en grupo o plan mensual">
      <thead role="rowgroup"><tr role="row"><td role="cell" className="comparar__hueco" />{formas.map((f) => <th key={f.id} role="columnheader" scope="col"><strong>{f.nombre}</strong><span>{f.que}</span><b><small>{f.desde}</small>{f.precio}<small> {f.unidad}</small></b></th>)}</tr></thead>
      <tbody role="rowgroup">
        {filas.map(([titulo, ...celdas]) => <tr key={titulo} role="row"><th role="rowheader" scope="row">{titulo}</th>{celdas.map((celda, i) => <td key={formas[i].id} role="cell">{celda}</td>)}</tr>)}
        <tr role="row" className="comparar__botones"><td role="cell" className="comparar__hueco" />{botones.map(([texto, href, hacer], i) => <td key={texto} role="cell"><a href={href} onClick={hacer} aria-label={`${texto}: ${formas[i].nombre.toLowerCase()}`}>{texto}</a></td>)}</tr>
      </tbody>
    </table>
    <p>¿No lo tienes claro? Prueba una sesión individual o una clase en grupo: al acabar te digo qué te encaja.</p>
    <p>¿Venís dos? Son {euros(plan('duo').precio)} cada persona. <a href="#parejas" onClick={onParejas}>Ver parejas</a></p>
  </div>;
}
