import React from 'react';
import { existingPlans } from '../Data/Programs.js';
import { planDe, queReserva, siSigue } from '../Data/Reserva.js';

// TU RESERVA: lo que ha elegido más arriba llega aquí ya puesto, con lo que cuesta ahora y lo que viene después. Se cambia sin volver a subir.
const precio = (id) => existingPlans.find((p) => p.id === id).precio;
const planes = existingPlans.filter((p) => p.tipo === 'mensual');
const SESION = precio('1-1');
const Opcion = ({ puesta, onClick, children }) => <button type="button" aria-pressed={puesta} onClick={onClick}>{children}</button>;

export default function ResumenReserva({ plan, onCambiar, onGrupos }) {
  const elPlan = planDe(plan);
  const cuenta = elPlan && siSigue(elPlan);
  return <section className="resumen" aria-label="Qué vas a reservar">
    <h3>Tu reserva</h3>
    <div className="resumen__opciones" role="group" aria-label="Cambiar lo que reservas">
      <Opcion puesta={!elPlan} onClick={() => onCambiar(null)}><strong>Una sesión</strong><small>{SESION}{'\u00a0'}€</small></Opcion>
      <Opcion puesta={Boolean(elPlan)} onClick={() => { if (!elPlan) onCambiar(planes[0].id); }}><strong>Plan mensual</strong><small>desde {planes[0].precio}{'\u00a0'}€</small></Opcion>
    </div>
    {elPlan && <div className="resumen__opciones resumen__planes" role="group" aria-label="Qué plan">
      {planes.map((p) => <Opcion key={p.id} puesta={p.id === elPlan.id} onClick={() => onCambiar(p.id)}><strong>{p.nombre}</strong><small>{p.sesionesSemana} por semana</small></Opcion>)}
    </div>}
    <dl aria-live="polite">
      <div><dt>Reservas</dt><dd><strong>{queReserva({ plan })}</strong>60 minutos, tú y yo solos</dd></div>
      <div><dt>Cuesta</dt><dd><strong>{SESION}{'\u00a0'}€</strong>Ahora no pagas nada</dd></div>
      <div><dt>Después</dt><dd>{elPlan
        ? <><strong>Si sigues, {cuenta.resto}{'\u00a0'}€ más</strong>y te quedan {cuenta.quedan} sesiones. {elPlan.nombre} son {elPlan.precio}{'\u00a0'}€ al mes por {cuenta.total} sesiones, y esta ya es la primera</>
        : <><strong>Nada más</strong>Si sigues con un plan, esta sesión ya cuenta como la primera y pagas solo la diferencia</>}</dd></div>
    </dl>
    <p>¿Prefieres en grupo? Puedes probar una clase suelta por {precio('grupo')}{'\u00a0'}€. <a href="#grupos" onClick={onGrupos}>Ver grupos</a></p>
  </section>;
}
