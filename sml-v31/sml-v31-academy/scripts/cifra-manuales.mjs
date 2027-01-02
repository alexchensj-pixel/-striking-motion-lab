// Cifra los cinco manuales en PDF y los deja en public/manuales. El repositorio y la web son públicos: sin la clave, el archivo no sirve de nada.
// Uso: SML_MANUALES_CLAVE=<32 bytes en base64> node scripts/cifra-manuales.mjs <carpeta con los MiSML-*.pdf>
// La misma clave va en Netlify con ese mismo nombre. Formato: 12 bytes de IV y después AES-256-GCM (con su firma al final), lo que abre WebCrypto en el navegador.
import { createCipheriv, randomBytes } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const clave = Buffer.from(process.env.SML_MANUALES_CLAVE || '', 'base64'), de = process.argv[2];
if (clave.length !== 32 || !de) { console.error('Falta la clave (32 bytes en base64) o la carpeta de los PDF.'); process.exit(1); }
for (const f of (await readdir(de)).filter((x) => /^MiSML-[1-5]-.*\.pdf$/.test(x)).sort()) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', clave, iv), pdf = await readFile(join(de, f));
  await writeFile(new URL(`../public/manuales/${f[6]}.bin`, import.meta.url), Buffer.concat([iv, c.update(pdf), c.final(), c.getAuthTag()]));
  console.log(f, pdf.length);
}
