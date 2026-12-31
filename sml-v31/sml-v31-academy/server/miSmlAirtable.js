// MI SML · fuente privada Airtable. El navegador nunca recibe AIRTABLE_TOKEN.
import { PRIORIDADES } from '../src/Data/Prioridades.js';
const BASE_ID = () => String(process.env.AIRTABLE_BASE_ID || '').trim();
const TOKEN = () => String(process.env.AIRTABLE_TOKEN || '').trim();
const CONTACTOS = 'Contactos';
const PLANES = 'Bonos y planes';
const PAGOS = 'Pagos';
const SESIONES = 'Sesiones';
const ANALISIS = 'SML — Movement Analysis';
const RUTINAS = 'Rutinas Mi SML';
const ID_CONTACTO = /^rec[A-Za-z0-9]{14}$/;
const SESSION_REPORT_PREFIX = 'SML_SESSION_REPORT_V1:';
const AUTH0_FIELD = () =>
  String(process.env.AIRTABLE_AUTH0_FIELD || 'Auth0 ID').trim();
const EMAIL_FIELD = () =>
  String(process.env.AIRTABLE_EMAIL_FIELD || 'Email Mi SML').trim();
const api = (table, params = '') =>
  `https://api.airtable.com/v0/${encodeURIComponent(BASE_ID())}/${encodeURIComponent(table)}${params ? `?${params}` : ''}`;
const espera = (ms) => new Promise((sigue) => setTimeout(sigue, ms));
// El campo que falta, cuando lo que contesta Airtable es que ese nombre no existe.
const campoQueFalta = (respuesta) => {
  try { return /^Unknown field name: "(.+)"$/.exec(JSON.parse(respuesta).error.message)?.[1]; } catch { return undefined; }
};
// Dos cosas que pasan en Airtable no pueden dejar a un alumno sin su espacio:
// · que se le cambie el nombre a un campo: se sigue con los demás y queda escrito en el registro cuál falta;
// · que pida esperar (admite cinco lecturas por segundo) o falle un momento: se repite.
async function airtableFetch(table, params = '') {
  const token = TOKEN();
  const base = BASE_ID();
  if (!token || !base) {
    throw Object.assign(new Error('Airtable no configurado'), {
      code: 'AIRTABLE_NOT_CONFIGURED',
    });
  }
  const query = new URLSearchParams(params);
  for (let repetidas = 0; ;) {
    const res = await fetch(api(table, query.toString()), {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });
    const body = await res.text();
    if (res.ok) return JSON.parse(body);
    const campos = query.getAll('fields[]');
    const falta = res.status === 422 && campoQueFalta(body);
    if (falta && campos.includes(falta)) {
      console.error(`MI SML: «${table}» ya no tiene el campo «${falta}» en Airtable. Se sigue sin él.`);
      query.delete('fields[]');
      campos.filter((campo) => campo !== falta).forEach((campo) => query.append('fields[]', campo));
      continue;
    }
    if ((res.status === 429 || res.status >= 500) && repetidas < 2) {
      repetidas += 1;
      await espera(1000 * repetidas);
      continue;
    }
    console.error('MI SML Airtable diagnostic:', {
      status: res.status,
      table,
      response: body.slice(0, 1500),
    });
    throw Object.assign(new Error('Airtable request failed'), {
      code: `AIRTABLE_HTTP_${res.status}`,
    });
  }
}
async function airtableUpdate(table, recordId, fields) {
  const token = TOKEN();
  const base = BASE_ID();
  if (!token || !base) {
    throw Object.assign(new Error('Airtable no configurado'), {
      code: 'AIRTABLE_NOT_CONFIGURED',
    });
  }
  const res = await fetch(
    `https://api.airtable.com/v0/${encodeURIComponent(base)}/${encodeURIComponent(table)}/${encodeURIComponent(recordId)}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fields }),
    }
  );
  if (!res.ok) {
    const response = await res.text();
    console.error('MI SML Airtable UPDATE diagnostic:', {
      status: res.status,
      table,
      response: response.slice(0, 1500),
    });
    throw Object.assign(new Error('Airtable update failed'), {
      code: `AIRTABLE_HTTP_${res.status}`,
    });
  }
  return res.json();
}
async function airtableCreate(table, payload) {
  const token = TOKEN();
  const base = BASE_ID();
  if (!token || !base) {
    throw Object.assign(new Error('Airtable no configurado'), {
      code: 'AIRTABLE_NOT_CONFIGURED',
    });
  }
  const res = await fetch(api(table), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const response = await res.text();
    console.error('MI SML Airtable CREATE diagnostic:', {
      status: res.status,
      table,
      response: response.slice(0, 1500),
    });
    throw Object.assign(new Error('Airtable create failed'), {
      code: `AIRTABLE_HTTP_${res.status}`,
    });
  }
  return res.json();
}
const esc = (value) =>
  String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const linkedIds = (x) =>
  Array.isArray(x)
    ? x.map(v => typeof v === 'string' ? v : v?.id).filter(Boolean)
    : [];
const num = (x) =>
  typeof x === 'number'
    ? x
    : Number(String(x ?? '').replace(',', '.')) || 0;
async function listByIds(table, ids, fields, fetcher = airtableFetch) {
  if (!ids.length) return [];
  const unique = [...new Set(ids)];
  const rows = [];
  for (let i = 0; i < unique.length; i += 20) {
    const batch = unique.slice(i, i + 20);
    const formula = `OR(${batch.map(id => `RECORD_ID()='${esc(id)}'`).join(',')})`;
    const params = new URLSearchParams({
      filterByFormula: formula,
      pageSize: '100',
    });
    for (const field of fields) {
      params.append('fields[]', field);
    }
    const data = await fetcher(table, params.toString());
    rows.push(...(data.records || []));
  }
  return rows;
}
export function configurado(env = process.env) {
  return Boolean(
    String(env.AIRTABLE_BASE_ID || '').trim() &&
    String(env.AIRTABLE_TOKEN || '').trim()
  );
}
// Quien renueva tiene varios bonos en Airtable. El que se enseña: antes el suyo que el que comparte con su grupo,
// antes el que aún tiene clases que el terminado y, entre los que queden, el último que se creó.
export function bonoVigente(planes) {
  const mejor = (lista, vale) => { const si = lista.filter(vale); return si.length ? si : lista; };
  const abiertos = mejor(planes, ({ fields }) => !['cancelado', 'finalizado'].includes(String(fields?.['Estado pago'] ?? '').toLowerCase()));
  const suyos = mejor(abiertos, ({ fields }) => linkedIds(fields?.Cliente).length === 1);
  const conClases = mejor(suyos, ({ fields }) => num(fields?.['Clases contratadas']) > num(fields?.['Clases realizadas']));
  return [...conClases].sort((a, b) => String(b.createdTime || '').localeCompare(String(a.createdTime || '')))[0];
}
// Quien compra Mi SML para aprender a distancia: en «Bonos y planes», un registro suyo con el Tipo «Mi SML digital». Abre los manuales cuando su Estado pago es «Pagado».
const esDigital = ({ fields }) => /mi\s*sml/i.test(String(fields?.Tipo ?? ''));
const estadoPago = ({ fields }) => String(fields?.['Estado pago']?.name ?? fields?.['Estado pago'] ?? '').trim().toLowerCase();
export function acceso(planes) {
  const comprado = planes.some((p) => esDigital(p) && estadoPago(p) === 'pagado'), deClases = planes.filter((p) => !esDigital(p) && estadoPago(p) !== 'cancelado');
  return { manuales: comprado || deClases.length > 0, aDistancia: comprado && !deClases.length };
}
async function buildClient(
  contacto,
  get = airtableFetch,
  { includeAdmin = false } = {}
) {
  const cf = contacto.fields || {};
  const planIds = linkedIds(cf['Bonos y planes']);
  const pagoIds = linkedIds(cf['Pagos']);
  const sesionIds = linkedIds(cf['Sesiones']);
  const analisisIds = linkedIds(cf['SML — Movement Analysis']);
  const rutinaIds = linkedIds(cf['Rutinas Mi SML']);
  const [
    planes,
    pagos,
    sesiones,
    analisis,
    rutinas,
  ] = await Promise.all([
    listByIds(PLANES, planIds, [
      'Registro',
      'Cliente',
      'Tipo',
      'Clases contratadas',
      'Clases realizadas',
      'Precio',
      'Estado pago',
      'Frecuencia',
      'Notas',
      'Sesiones restantes (auto)',
    ], get),
    listByIds(PAGOS, pagoIds, [
      'Pago',
      'Fecha',
      'Importe',
      'Estado',
      'Método',
      'Concepto',
      'Notas',
    ], get),
    listByIds(SESIONES, sesionIds, [
      'Sesión',
      'Fecha',
      'Disciplina',
      'Formato',
      'Precio cobrado',
      'Notas',
      'Plan asociado',
    ], get),
    listByIds(ANALISIS, analisisIds, [
      'Análisis',
      'Fecha evaluación',
      'Disciplina',
      'Objetivo del cliente',
      'Observación',
      'Evidencia',
      'Interpretación',
      'Hipótesis entrenador',
      'Prioridad',
      'Intervención',
      'Qué buscamos cambiar',
      'Respuesta',
      'Transferencia',
      'Antes',
      'Ahora',
      'Cambio observado',
      'Siguiente prueba',
      'Visible al cliente',
      'Texto cliente — Observación',
      'Texto cliente — Por qué importa',
      'Texto cliente — Qué trabajamos',
      'Texto cliente — Evolución',
      'Texto cliente — Siguiente objetivo',
      'Estado',
      'Fecha revisión',
    ], get),
    listByIds(RUTINAS, rutinaIds, ['Rutina','Semana inicio','Semana fin','Estado','Objetivo','Nivel','Sesiones por semana','Contenido rutina','Visible al cliente','Fecha publicación','Origen'], get),
  ]);
  const plan = bonoVigente(planes.filter((p) => !esDigital(p)))?.fields || {};
  // El saldo es «Clases realizadas»; las sesiones enlazadas al bono no sirven, porque en un grupo hay una por persona.
  const contratadas = num(plan['Clases contratadas']);
  const restantes = plan['Sesiones restantes (auto)'] != null
    ? num(plan['Sesiones restantes (auto)'])
    : Math.max(0, contratadas - num(plan['Clases realizadas']));
  const realizadas = plan['Clases realizadas'] != null
    ? num(plan['Clases realizadas'])
    : Math.max(0, contratadas - restantes);
  const pendingPayments = pagos.filter(record => {
    const estado = String(
      record.fields?.['Estado'] ?? ''
    ).toLowerCase();
    return estado.includes('pend') ||
      estado.includes('adeud') ||
      estado.includes('no pag');
  });
  const importePendiente = pendingPayments.reduce(
    (sum, record) => sum + num(record.fields?.['Importe']),
    0
  );
  const sessionReports = sesiones.flatMap(record => {
    const raw = String(record.fields?.['Notas'] || '');
    if (!raw.startsWith(SESSION_REPORT_PREFIX)) return [];
    try {
      const report = JSON.parse(raw.slice(SESSION_REPORT_PREFIX.length));
      return [{ id: record.id, fecha: record.fields?.['Fecha'] || report.fecha || null, disciplina: record.fields?.['Disciplina'] || report.disciplina || null, formato: record.fields?.['Formato'] || report.formato || null, ...report }];
    } catch { return []; }
  }).sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));
  const visibleAnalysis = analisis.filter(record => {
    const visible = record.fields?.['Visible al cliente'];
    return visible === true ||
      String(visible ?? '').toLowerCase() === 'sí' ||
      String(visible ?? '').toLowerCase() === 'si';
  });
  const publicAnalysisFields = [
    'Fecha evaluación',
    'Disciplina',
    'Fecha revisión',
    'Texto cliente — Observación',
    'Texto cliente — Por qué importa',
    'Texto cliente — Qué trabajamos',
    'Texto cliente — Evolución',
    'Texto cliente — Siguiente objetivo',
  ];
  const movementAnalysis = visibleAnalysis.map(record => {
    const fields = record.fields || {};
    const safe = Object.fromEntries(
      publicAnalysisFields
        .filter(key => fields[key] !== undefined && fields[key] !== null)
        .map(key => [key, fields[key]])
    );
    return { id: record.id, ...safe };
  });
  const rutinasPublicadas = rutinas.filter(record => {
    const fields = record.fields || {};
    const visible = fields['Visible al cliente'] === true || ['sí', 'si', 'true'].includes(String(fields['Visible al cliente'] ?? '').toLowerCase());
    const estado = typeof fields['Estado'] === 'object' ? fields['Estado']?.name : fields['Estado'];
    return visible && String(estado || '').toLowerCase() === 'publicada';
  }).sort((a, b) => String(b.fields?.['Semana inicio'] || '').localeCompare(String(a.fields?.['Semana inicio'] || '')));
  const client = {
    nombre: String(cf['Nombre'] ?? '').trim(),
    ...acceso(planes), // si tiene los manuales, y si ve la zona de quien aprende a distancia
    enGrupo: /grupo/i.test(JSON.stringify(cf['Formato'] ?? '')), // su próxima clase no se reserva en el calendario: el grupo tiene su día
    plan: {
      tipo: plan['Tipo'] ?? plan['Registro'] ?? null,
      frecuencia: plan['Frecuencia'] ?? null,
      precio: plan['Precio'] ?? null,
    },
    pago: {
      estado: plan['Estado pago'] ?? null,
      importePendiente,
    },
    clases: {
      contratadas,
      realizadas,
      restantes,
    },
    movementAnalysis,
    sessionReports,
    rutinas: rutinasPublicadas.map(record => {
      const fields = record.fields || {};
      return { id: record.id, titulo: fields['Rutina'] || 'Rutina semanal', semanaInicio: fields['Semana inicio'] || null, semanaFin: fields['Semana fin'] || null, objetivo: fields['Objetivo'] || null, nivel: fields['Nivel'] || null, sesionesPorSemana: fields['Sesiones por semana'] ?? null, contenido: fields['Contenido rutina'] || '', fechaPublicacion: fields['Fecha publicación'] || null, origen: fields['Origen'] || null };
    }),
  };
  if (includeAdmin) {
    client._meta = { contactoId: contacto.id };
    client._admin = {
      telefono: cf['Teléfono'] ?? null,
      estado: cf['Estado'] ?? null,
      zona: cf['Zona'] ?? null,
      formato: cf['Formato'] ?? null,
      frecuencia: cf['Frecuencia'] ?? null,
      disponibilidad: cf['Disponibilidad'] ?? null,
      notas: cf['Notas'] ?? null,
    };
    client.adminMovementAnalysis = visibleAnalysis.map(record => ({
      id: record.id,
      ...(record.fields || {}),
    }));
  }
  return client;
}
export async function obtener(identidad, deps = {}) {
  const sub = String(identidad?.sub || '').trim();
  if (!sub) {
    return { estado: 'forbidden' };
  }
  const get = deps.fetchTable || airtableFetch;
  const field = AUTH0_FIELD();
  if (!configurado()) {
    throw Object.assign(new Error('Airtable no configurado'), {
      code: 'AIRTABLE_NOT_CONFIGURED',
    });
  }
  const formula = `{${field}}='${esc(sub)}'`;
  const contactos = await get(
    CONTACTOS,
    new URLSearchParams({
      filterByFormula: formula,
      maxRecords: '2',
    }).toString()
  );
  let records = contactos.records || [];
  if (records.length > 1) {
    throw Object.assign(new Error('Identidad Auth0 duplicada'), {
      code: 'AUTH0_ID_NOT_UNIQUE',
    });
  }
  if (records.length === 0 && identidad.email && identidad.email_verified) {
    const emailField = EMAIL_FIELD();
    const emailNormalizado = String(identidad.email).trim().toLowerCase();
    const emailFormula =
      `LOWER({${emailField}})='${esc(emailNormalizado)}'`;
    const byEmail = await get(
      CONTACTOS,
      new URLSearchParams({
        filterByFormula: emailFormula,
        maxRecords: '2',
      }).toString()
    );
    records = byEmail.records || [];
    if (records.length > 1) {
      throw Object.assign(new Error('Email Mi SML duplicado'), {
        code: 'EMAIL_NOT_UNIQUE',
      });
    }
    if (records.length === 1) {
      const record = records[0];
      const existingSub = String(
        record.fields?.[field] ?? ''
      ).trim();
      if (existingSub && existingSub !== sub) {
        throw Object.assign(
          new Error('Contacto ya vinculado a otra cuenta'),
          { code: 'AUTH0_ID_CONFLICT' }
        );
      }
      await (deps.updateRecord || airtableUpdate)(
        CONTACTOS,
        record.id,
        { [field]: sub }
      );
      records = [{
        ...record,
        fields: { ...record.fields, [field]: sub },
      }];
    }
  }
  if (records.length === 0) {
    return { estado: 'forbidden' };
  }
  return {
    estado: 'connected',
    client: await buildClient(records[0], get),
  };
}
export async function listarClientes(deps = {}) {
  const get = deps.fetchTable || airtableFetch;
  if (!configurado()) {
    throw Object.assign(new Error('Airtable no configurado'), {
      code: 'AIRTABLE_NOT_CONFIGURED',
    });
  }
  const params = new URLSearchParams({ pageSize: '100' });
  for (const field of [
    'Nombre',
    'Estado',
    'Zona',
    'Formato',
    'Frecuencia',
    'Bonos y planes',
    'Auth0 ID',
    'Email Mi SML',
  ]) {
    params.append('fields[]', field);
  }
  // Airtable da 100 fichas por página: con las solicitudes de la web pueden pasar de ahí y no debe quedarse nadie fuera.
  const records = [];
  let offset;
  do {
    if (offset) params.set('offset', offset);
    const data = await get(CONTACTOS, params.toString());
    records.push(...(data.records || []));
    offset = data.offset;
  } while (offset && records.length < 1000);
  const clients = records.map(record => ({
    id: record.id,
    nombre: String(record.fields?.Nombre ?? '').trim(),
    estado: record.fields?.Estado ?? null,
    zona: record.fields?.Zona ?? null,
    formato: record.fields?.Formato ?? null,
    frecuencia: record.fields?.Frecuencia ?? null,
    tieneCuenta: Boolean(
      String(record.fields?.['Auth0 ID'] ?? '').trim()
    ),
  }));
  return { clients };
}
export async function obtenerPorContactoId(contactoId, deps = {}) {
  const id = String(contactoId || '').trim();
  if (!id) {
    return { estado: 'not-found' };
  }
  const get = deps.fetchTable || airtableFetch;
  if (!configurado()) {
    throw Object.assign(new Error('Airtable no configurado'), {
      code: 'AIRTABLE_NOT_CONFIGURED',
    });
  }
  const rows = await listByIds(CONTACTOS, [id], [
    'Nombre',
    'Teléfono',
    'Estado',
    'Zona',
    'Formato',
    'Frecuencia',
    'Disponibilidad',
    'Notas',
    'Auth0 ID',
    'Email Mi SML',
    'Bonos y planes',
    'Pagos',
    'Sesiones',
    'SML — Movement Analysis',
    'Rutinas Mi SML',
  ], get);
  if (!rows.length) {
    return { estado: 'not-found' };
  }
  return {
    estado: 'connected',
    client: await buildClient(
      rows[0],
      get,
      { includeAdmin: true }
    ),
    sub: String(rows[0].fields?.['Auth0 ID'] ?? '').trim(), // solo para el servidor: al navegador va `client`
  };
}
export async function crearBorradorRutina(input, deps = {}) {
  const contactId = String(input?.contactId || '').trim();
  if (!ID_CONTACTO.test(contactId)) return { estado: 'not-found' };
  if (!configurado()) throw Object.assign(new Error('Airtable no configurado'), { code: 'AIRTABLE_NOT_CONFIGURED' });
  const get = deps.fetchTable || airtableFetch;
  const contacts = await listByIds(CONTACTOS, [contactId], ['Nombre'], get);
  if (!contacts.length) return { estado: 'not-found' };
  const fields = {
    'Rutina': String(input.titulo || 'Rutina semanal').slice(0, 120),
    'Cliente': [contactId],
    'Semana inicio': input.semanaInicio,
    'Semana fin': input.semanaFin,
    'Estado': 'Pendiente revisión',
    'Objetivo': String(input.objetivo || '').slice(0, 1000),
    'Nivel': input.nivel,
    'Sesiones por semana': Number(input.sesionesPorSemana),
    'Contenido rutina': String(input.contenido || '').slice(0, 18000),
    'Visible al cliente': false,
  };
  const createRecord = deps.createRecord || airtableCreate;
  const created = await createRecord(RUTINAS, { fields });
  return { estado: 'created', rutina: { id: created.id, ...fields, estado: 'Pendiente revisión', visible: false } };
}

export async function publicarRutina(input, deps = {}) {
  const contactId = String(input?.contactId || '').trim();
  const routineId = String(input?.routineId || '').trim();
  if (!ID_CONTACTO.test(contactId) || !/^rec[A-Za-z0-9]{14}$/.test(routineId)) return { estado: 'invalid-input' };
  if (!configurado()) throw Object.assign(new Error('Airtable no configurado'), { code: 'AIRTABLE_NOT_CONFIGURED' });
  const get = deps.fetchTable || airtableFetch;
  const contacts = await listByIds(CONTACTOS, [contactId], ['Rutinas Mi SML'], get);
  if (!contacts.length || !linkedIds(contacts[0].fields?.['Rutinas Mi SML']).includes(routineId)) return { estado: 'not-found' };
  const routines = await listByIds(RUTINAS, [routineId], ['Cliente'], get);
  if (!routines.length || !linkedIds(routines[0].fields?.['Cliente']).includes(contactId)) return { estado: 'not-found' };
  const updateRecord = deps.updateRecord || airtableUpdate;
  const fechaPublicacion = new Date().toISOString().slice(0, 10);
  const fields = { 'Estado': 'Publicada', 'Visible al cliente': true, 'Fecha publicación': fechaPublicacion };
  await updateRecord(RUTINAS, routineId, fields);
  return { estado: 'published', rutina: { id: routineId, ...fields } };
}

export async function crearAnalisisMovimiento(input, deps = {}) {
  const contactId = String(input?.contactId || '').trim();
  if (!ID_CONTACTO.test(contactId)) return { estado: 'invalid-input' };
  const fecha = String(input?.fecha || '').trim();
  const disciplina = String(input?.disciplina || '').trim();
  const observacion = String(input?.observacion || '').trim();
  const siguiente = String(input?.siguienteObjetivo || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !disciplina || disciplina.length > 80 || !observacion || observacion.length > 2000 || !siguiente || siguiente.length > 500) return { estado: 'invalid-input' };
  const clean = (v, max = 1000) => String(v || '').trim().slice(0, max);
  if (!configurado()) throw Object.assign(new Error('Airtable no configurado'), { code: 'AIRTABLE_NOT_CONFIGURED' });
  const get = deps.fetchTable || airtableFetch;
  const contacts = await listByIds(CONTACTOS, [contactId], ['Nombre', 'SML — Movement Analysis'], get);
  if (!contacts.length) return { estado: 'not-found' };
  const contact = contacts[0];
  const fields = {
    'Análisis': `Evaluación técnica · ${fecha}`,
    'Cliente': [contactId],
    'Fecha evaluación': fecha,
    'Disciplina': disciplina,
    'Observación': observacion,
    'Hipótesis entrenador': clean(input.hipotesis, 1200),
    ...(PRIORIDADES.includes(input.prioridad) && { 'Prioridad': input.prioridad }),
    'Intervención': clean(input.intervencion, 1200),
    'Siguiente prueba': clean(input.siguientePrueba, 500),
    'Texto cliente — Observación': clean(input.textoObservacion, 1000),
    'Texto cliente — Por qué importa': clean(input.porQueImporta, 1000),
    'Texto cliente — Qué trabajamos': clean(input.queTrabajamos, 1000),
    'Texto cliente — Evolución': clean(input.evolucion, 1000),
    'Texto cliente — Siguiente objetivo': siguiente,
    'Visible al cliente': false,
  };
  const createRecord = deps.createRecord || airtableCreate;
  const updateRecord = deps.updateRecord || airtableUpdate;
  const created = await createRecord(ANALISIS, { fields });
  const linked = [...new Set([...linkedIds(contact.fields?.['SML — Movement Analysis']), created.id])];
  await updateRecord(CONTACTOS, contactId, { 'SML — Movement Analysis': linked });
  return { estado: 'created', analisis: { id: created.id, ...fields } };
}

export async function publicarAnalisisMovimiento(input, deps = {}) {
  const contactId = String(input?.contactId || '').trim();
  const analysisId = String(input?.analysisId || '').trim();
  if (!ID_CONTACTO.test(contactId) || !/^rec[A-Za-z0-9]{14}$/.test(analysisId)) return { estado: 'invalid-input' };
  const clean = (v, max = 1000) => String(v || '').trim().slice(0, max);
  const siguiente = clean(input.siguienteObjetivo, 500);
  if (!siguiente) return { estado: 'invalid-input' };
  if (!configurado()) throw Object.assign(new Error('Airtable no configurado'), { code: 'AIRTABLE_NOT_CONFIGURED' });
  const get = deps.fetchTable || airtableFetch;
  const contacts = await listByIds(CONTACTOS, [contactId], ['SML — Movement Analysis'], get);
  if (!contacts.length) return { estado: 'not-found' };
  const ids = linkedIds(contacts[0].fields?.['SML — Movement Analysis']);
  if (!ids.includes(analysisId)) return { estado: 'not-found' };
  const updateRecord = deps.updateRecord || airtableUpdate;
  const fields = {
    'Texto cliente — Observación': clean(input.textoObservacion),
    'Texto cliente — Por qué importa': clean(input.porQueImporta),
    'Texto cliente — Qué trabajamos': clean(input.queTrabajamos),
    'Texto cliente — Evolución': clean(input.evolucion),
    'Texto cliente — Siguiente objetivo': siguiente,
    'Visible al cliente': true,
  };
  await updateRecord(ANALISIS, analysisId, fields);
  return { estado: 'published', analisis: { id: analysisId, ...fields } };
}

export async function crearInformeSesion(input, deps = {}) {
  const contactId = String(input?.contactId || '').trim();
  if (!ID_CONTACTO.test(contactId)) return { estado: 'invalid-input' };
  const fecha = String(input?.fecha || '').trim();
  const disciplina = String(input?.disciplina || '').trim();
  const contenido = String(input?.contenido || '').trim();
  const siguienteObjetivo = String(input?.siguienteObjetivo || '').trim();
  const duracionMinutos = Number(input?.duracionMinutos);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || !disciplina || disciplina.length > 80 || !contenido || contenido.length > 2000 || !siguienteObjetivo || siguienteObjetivo.length > 500 || !Number.isInteger(duracionMinutos) || duracionMinutos < 10 || duracionMinutos > 240) return { estado: 'invalid-input' };
  const clean = (value, max = 1000) => String(value || '').trim().slice(0, max);
  if (!configurado()) throw Object.assign(new Error('Airtable no configurado'), { code: 'AIRTABLE_NOT_CONFIGURED' });
  const get = deps.fetchTable || airtableFetch;
  const contacts = await listByIds(CONTACTOS, [contactId], ['Nombre', 'Sesiones'], get);
  if (!contacts.length) return { estado: 'not-found' };
  const contact = contacts[0];
  const report = { version: 1, fecha, duracionMinutos, disciplina, formato: clean(input.formato, 80), contenido, tecnicas: clean(input.tecnicas, 1000), puntosFuertes: clean(input.puntosFuertes, 1000), correcciones: clean(input.correcciones, 1000), siguienteObjetivo };
  const fields = { 'Sesión': `Informe de sesión · ${fecha}`, Fecha: fecha, Disciplina: disciplina, Formato: report.formato || 'Personalizado', Notas: SESSION_REPORT_PREFIX + JSON.stringify(report) };
  const createRecord = deps.createRecord || airtableCreate;
  const created = await createRecord(SESIONES, { fields });
  const existing = linkedIds(contact.fields?.['Sesiones']);
  const updateRecord = deps.updateRecord || airtableUpdate;
  await updateRecord(CONTACTOS, contactId, { Sesiones: [...new Set([...existing, created.id])] });
  return { estado: 'created', informe: { id: created.id, ...report } };
}

export const _internals = {
  airtableFetch,
  listByIds,
  buildClient,
};

