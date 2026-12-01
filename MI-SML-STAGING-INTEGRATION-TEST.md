# MI SML — prueba de integración en staging

## Objetivo

Verificar el primer acceso real de un alumno a MI SML con Auth0 y Airtable, usando exclusivamente un entorno de pruebas. Esta prueba complementa `npm run test:mi-sml`: no la sustituye y no debe ejecutarse contra producción.

## Condiciones previas

- [ ] Desplegar la rama `fix/p0-production-readiness` en un Deploy Preview de Netlify. No publicar en producción.
- [ ] Usar una aplicación/tenant de Auth0 de pruebas y una base de Airtable de pruebas.
- [ ] Configurar en el entorno de staging las variables de servidor `AUTH0_DOMAIN` y `AUTH0_AUDIENCE`; comprobar que el dominio y la audiencia coinciden con la configuración de la API.
- [ ] Configurar el namespace de claims de Auth0 para que coincida con `AUTH0_CLAIMS_NAMESPACE` o, si no se define, con `https://strikingmotionlab.com`.
- [ ] Configurar las credenciales y los identificadores de Airtable únicamente como variables de entorno de Netlify. No incluir tokens ni secretos en el repositorio, navegador, capturas o mensajes.
- [ ] En la tabla de Contactos de staging, crear un único contacto ficticio con un email que coincida exactamente con el email de la cuenta Auth0 de pruebas. Dejar vacío el campo de vínculo Auth0.
- [ ] Confirmar que el campo de email usado por la integración es `Email Mi SML` o el valor configurado en `AIRTABLE_EMAIL_FIELD`.

## Prueba positiva: primer acceso

1. Crear/iniciar sesión con una cuenta Auth0 de pruebas cuyo email esté verificado.
2. Abrir `/mi-sml` en el Deploy Preview.
3. Confirmar que Auth0 emite un token válido para la audiencia de MI SML y que contiene `sub`, email y `email_verified: true` (o los claims equivalentes dentro del namespace configurado).
4. Confirmar que MI SML identifica el contacto de Airtable por email verificado y muestra la ficha de ese contacto.
5. En Airtable de staging, comprobar que el campo de identificador Auth0 del contacto se ha rellenado con el `sub` exacto del token.
6. Cerrar sesión y volver a entrar. Confirmar que ahora se encuentra primero por `sub` y que no se crea ni vincula otro contacto.
7. Recargar la página y comprobar que la sesión y la ficha siguen siendo correctas.

**Resultado esperado:** primer acceso conectado, un único vínculo Auth0 persistido y accesos posteriores resueltos por `sub`.

## Pruebas negativas

Ejecutar cada caso con contactos/cuentas ficticios separados y verificar que no se escribe ningún vínculo:

| Caso | Preparación | Resultado esperado |
|---|---|---|
| Email no verificado | Token válido con `email_verified: false` | Acceso denegado; Airtable sin cambios |
| Contacto inexistente | Email verificado sin contacto coincidente | Acceso denegado; no crear contacto |
| Email duplicado | Dos contactos con el mismo email | Acceso denegado; no elegir uno arbitrariamente |
| `sub` ya asignado a otra persona | El contacto por email tiene otro `sub` | Acceso denegado; no sobrescribir |
| Contacto ya vinculado | El mismo `sub` ya está guardado | Acceso permitido al mismo contacto, sin duplicar vínculo |

## Evidencias que guardar

- URL del Deploy Preview y SHA del commit probado.
- Resultado de cada caso (aprobado/fallido), sin emails personales ni tokens.
- Captura redactada de la ficha ficticia en Airtable antes y después.
- Confirmación de que el segundo acceso se resolvió por `sub`.
- Logs de servidor redactados, sin JWT, tokens, claves ni datos personales.

## Criterio de aceptación

La prueba positiva y todos los casos negativos deben comportarse como se indica. No debe haber escrituras en producción, vínculos ambiguos, cambios de `sub` existentes ni exposición de credenciales.

## Limpieza

Eliminar los contactos y cuentas ficticias cuando termine la prueba, o marcarlos claramente como datos de QA si se van a reutilizar. Mantener el Deploy Preview separado de producción.

## Límite de la prueba automatizada actual

Las pruebas de `server/miSml.test.mjs` usan un doble de `verify`: validan la lógica de autorización y la propagación de identidad, pero no hacen una validación criptográfica contra Auth0 ni una escritura real en Airtable. Esta guía describe la comprobación externa necesaria para cerrar esa brecha.
