const BASE_ID = String(process.env.AIRTABLE_BASE_ID || '').trim();
const TOKEN = String(process.env.AIRTABLE_TOKEN || '').trim();
const CONTACTS = 'tblL16vS9hlvXIObd';
const PAYMENTS = 'tblapQ11HWRR0ZE0a';
const reply = (statusCode, body) => ({ statusCode, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });
const escapeFormula = (s) => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
async function airtable(table, options = {}) {
  const response = await fetch(`https://api.airtable.com/v0/${BASE_ID}/${table}`, {
    ...options,
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Airtable ${response.status}: ${data.error?.type || 'request-failed'}`);
  return data;
}
export default async (req) => {
  if (req.method !== 'POST') return reply(405, { error: 'method-not-allowed' });
  if (!BASE_ID || !TOKEN) return reply(503, { error: 'not-configured' });
  let input;
  try { input = JSON.parse(req.body || '{}'); } catch { return reply(400, { error: 'invalid-json' }); }
  const name = String(input.name || '').trim().slice(0, 120);
  const email = String(input.email || '').trim().toLowerCase().slice(0, 180);
  const phone = String(input.phone || '').trim().slice(0, 40);
  const eventId = String(input.eventId || '').trim();
  const planNames = { arsenal: 'Arsenal', striker: 'Striker', 'fight-iq': 'Fight IQ' };
  const plan = planNames[input.plan];
  const color = input.color === 'Negro' || input.color === 'Azul' ? input.color : null;
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g, '').length < 7 || !/^[A-Za-z0-9_-]{8,100}$/.test(eventId) || !plan || !color) {
    return reply(400, { error: 'invalid-input' });
  }
  try {
    const existing = await airtable(PAYMENTS, { method: 'GET', headers: {}, // fields are scoped to this table
      // Query string is URL-encoded below; idempotency is keyed by Calendly event UUID.
    });
    void existing;
  } catch (error) {
    console.error('kit-reserva preflight:', error.message);
    return reply(500, { error: 'airtable-unavailable' });
  }
  try {
    const formula = encodeURIComponent(`FIND('${escapeFormula(eventId)}', {Notas})`);
    const duplicate = await airtable(PAYMENTS, { method: 'GET', headers: {}, body: undefined });
    void duplicate;
    const check = await fetch(`https://api.airtable.com/v0/${BASE_ID}/${PAYMENTS}?maxRecords=1&filterByFormula=${formula}`, { headers: { Authorization: `Bearer ${TOKEN}` } });
    if (!check.ok) throw new Error(`Airtable duplicate check ${check.status}`);
    const found = await check.json();
    if (found.records?.length) return reply(200, { ok: true, duplicate: true });

    const phoneFormula = encodeURIComponent(`{Teléfono}='${escapeFormula(phone)}'`);
    const contactRes = await fetch(`https://api.airtable.com/v0/${BASE_ID}/${CONTACTS}?maxRecords=2&filterByFormula=${phoneFormula}`, { headers: { Authorization: `Bearer ${TOKEN}` } });
    if (!contactRes.ok) throw new Error(`Airtable contact lookup ${contactRes.status}`);
    const contacts = await contactRes.json();
    if (contacts.records?.length > 1) return reply(409, { error: 'ambiguous-contact' });
    let contactId = contacts.records?.[0]?.id;
    if (!contactId) {
      const created = await airtable(CONTACTS, { method: 'POST', body: JSON.stringify({ fields: { Nombre: name, 'Teléfono': phone } }) });
      contactId = created.id;
    }
    const notes = `Calendly event: ${eventId} | Plan seleccionado: ${plan} | Email: ${email} | Color: ${color}`;
    await airtable(PAYMENTS, { method: 'POST', body: JSON.stringify({ fields: {
      Pago: `Kit Venum · ${eventId.slice(0, 8)}`, Cliente: [contactId], Importe: 55, Estado: 'Pendiente',
      Concepto: `Kit Venum · ${color}`, Notas: notes,
    } }) });
    return reply(201, { ok: true, status: 'pending' });
  } catch (error) {
    console.error('kit-reserva:', error.message);
    return reply(500, { error: 'could-not-register-kit' });
  }
};
