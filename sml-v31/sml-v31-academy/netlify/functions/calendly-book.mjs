const EVENT_TYPE = "https://api.calendly.com/event_types/f186c458-fd6d-46cc-bcc3-9992e7d7e3c5";
const API = "https://api.calendly.com";

const redactDiagnosticText = (value, limit = 500) =>
  typeof value === "string"
    ? value
        .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[correo oculto]")
        .replace(/\b\+?[\d\s().-]{9,}\b/g, "[teléfono oculto]")
        .slice(0, limit)
    : null;

export default async (request) => {
  if (request.method !== "POST") return Response.json({ error: "Método no permitido." }, { status: 405 });
  const token = Netlify.env.get("CALENDLY_API_TOKEN");
  if (!token) return Response.json({ error: "La conexión de reservas no está configurada." }, { status: 503 });

  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "Solicitud no válida." }, { status: 400 }); }
  // Honeypot: ignore automated submissions without creating a real booking.
  if (String(body?.website || "").trim()) return Response.json({ ok: true }, { status: 202 });
  if (body?.privacyAccepted !== true) return Response.json({ error: "Debes aceptar la política de privacidad para continuar." }, { status: 400 });
  const name = String(body?.name || "").trim();
  const email = String(body?.email || "").trim().toLowerCase();
  const start = new Date(body?.start_time || "");
  if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !Number.isFinite(start.getTime()) || start <= new Date()) {
    return Response.json({ error: "Revisa tu nombre, correo y hora seleccionada." }, { status: 400 });
  }

  let response;
  let payload;
  try {
    response = await fetch(`${API}/invitees`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        event_type: EVENT_TYPE,
        start_time: start.toISOString(),
        invitee: { name, email, timezone: "Europe/Madrid" }
      })
    });
    payload = await response.json().catch(() => ({}));
  } catch (error) {
    console.error("[calendly-book] Calendly connection failure", {
      error_name: typeof error?.name === "string" ? error.name.slice(0, 80) : "Error"
    });
    return Response.json({ error: "No se ha podido conectar con el servicio de reservas. Inténtalo de nuevo." }, { status: 502 });
  }

  if (!response.ok) {
    const details = Array.isArray(payload?.details)
      ? payload.details.slice(0, 5).map((item) => ({
          code: typeof item?.code === "string" ? item.code.slice(0, 80) : null,
          message: redactDiagnosticText(item?.message, 240),
          parameter: typeof item?.parameter === "string" ? item.parameter.slice(0, 100) : null
        }))
      : [];
    const safeMessage = redactDiagnosticText(payload?.message || payload?.title, 500)
      || "No se ha podido confirmar la reserva. Prueba con otra hora.";
    const detailSummary = details
      .map((item) => [item.code, item.parameter, item.message].filter(Boolean).join(" / "))
      .filter(Boolean)
      .join(" | ");
    // Log only status and structural identifiers; never free-text messages, names,
    // email addresses, request bodies, headers, or credentials.
    console.error("[calendly-book] Calendly API rejected invitee", {
      status: response.status,
      detail_codes: details.map((item) => item.code).filter(Boolean),
      detail_parameters: details.map((item) => item.parameter).filter(Boolean)
    });

    // Include sanitized diagnostics in the error string so the existing booking UI
    // can display the actual Calendly rejection even if it ignores the details field.
    const diagnosticSuffix = ` [Calendly HTTP ${response.status}${detailSummary ? `: ${detailSummary}` : ""}]`;
    return Response.json(
      { error: `${safeMessage}${diagnosticSuffix}`, details, diagnostic: { provider: "Calendly", status: response.status } },
      { status: response.status >= 500 ? 502 : response.status, headers: { "Cache-Control": "no-store" } }
    );
  }

  let kitPayment = null;
  const kit = body?.kit;
  const planNames = { arsenal: "Arsenal", striker: "Striker", "fight-iq": "Fight IQ" };
  if (kit?.add === true && planNames[body?.selectedMonthlyPlan] && ["black", "blue"].includes(kit.color)) {
    const airtableToken = Netlify.env.get("AIRTABLE_TOKEN");
    const baseId = Netlify.env.get("AIRTABLE_BASE_ID");
    const phone = String(body?.phone || "").trim();
    if (!airtableToken || !baseId || phone.length < 6 || phone.length > 30) {
      return Response.json({ error: "La reserva se ha confirmado, pero no se pudo registrar el kit. Contacta conmigo para dejarlo anotado." }, { status: 201, headers: { "Cache-Control": "no-store" } });
    }
    try {
      const headers = { Authorization: `Bearer ${airtableToken}`, "Content-Type": "application/json" };
      const eventUri = payload?.resource?.event || "";
      if (!eventUri) throw new Error("Calendly no devolvió el identificador del evento; se evita crear un pago sin clave de control.");

      // Idempotency guard: one pending kit payment per confirmed Calendly event.
      // The event URI is persisted in Pagos.Notas and checked before any new record.
      const escapedEventUri = eventUri.replace(/'/g, "\\'");
      const existingPaymentUrl = `https://api.airtable.com/v0/${baseId}/Pagos?filterByFormula=${encodeURIComponent(`FIND('${escapedEventUri}',{Notas})`)}&maxRecords=1`;
      const existingPaymentResponse = await fetch(existingPaymentUrl, { headers });
      const existingPaymentData = await existingPaymentResponse.json();
      if (!existingPaymentResponse.ok) throw new Error("No se pudo comprobar si el kit ya estaba registrado.");
      if (existingPaymentData.records?.length) {
        kitPayment = { status: "Pendiente", amount: 55, alreadyRegistered: true };
      } else {
      const contactsUrl = `https://api.airtable.com/v0/${baseId}/Contactos?filterByFormula=${encodeURIComponent(`{Teléfono}='${phone.replace(/'/g, "\\'")}'`)}&maxRecords=2`;
      const contactResponse = await fetch(contactsUrl, { headers });
      const contactData = await contactResponse.json();
      if (!contactResponse.ok || contactData.records?.length > 1) throw new Error("No se pudo identificar el contacto de forma única.");
      let contact = contactData.records?.[0];
      if (!contact) {
        const createContact = await fetch(`https://api.airtable.com/v0/${baseId}/Contactos`, { method: "POST", headers, body: JSON.stringify({ fields: { Nombre: name, Teléfono: phone } }) });
        const created = await createContact.json();
        if (!createContact.ok) throw new Error("No se pudo crear el contacto.");
        contact = created;
      }
      const payment = await fetch(`https://api.airtable.com/v0/${baseId}/Pagos`, { method: "POST", headers, body: JSON.stringify({ fields: { Importe: 55, Estado: "Pendiente", Concepto: `Kit Venum · ${kit.color === "black" ? "negro" : "azul"}`, Cliente: [contact.id], Notas: `Reserva Calendly: ${eventUri} · Plan seleccionado: ${planNames[body.selectedMonthlyPlan]} · Email: ${email}` } }) });
      const paymentData = await payment.json();
      if (!payment.ok) throw new Error("No se pudo registrar el pago pendiente.");
      kitPayment = { status: "Pendiente", amount: 55 };
      }
    } catch (error) {
      console.error("[calendly-book] Kit payment registration failed", { message: String(error?.message || "error").slice(0, 120) });
      return Response.json({ ok: true, event: payload?.resource?.event || null, invitee: payload?.resource?.uri || null, kitPayment: null, message: "Tu sesión está reservada. El kit quedó pendiente de registro; te contactaré para confirmarlo." }, { status: 201, headers: { "Cache-Control": "no-store" } });
    }
  }

  return Response.json({
    ok: true,
    event: payload?.resource?.event || null,
    invitee: payload?.resource?.uri || null,
    kitPayment,
    message: kitPayment ? (kitPayment.alreadyRegistered ? "Tu sesión está reservada y el kit ya estaba anotado como pago pendiente." : "Tu sesión está reservada y el kit ha quedado anotado como pago pendiente.") : "Tu sesión está reservada. Recibirás la confirmación en tu correo."
  }, { status: 201, headers: { "Cache-Control": "no-store" } });
};
