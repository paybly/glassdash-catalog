// Crea la llave de firma del catálogo (una sola vez). La privada queda FUERA del repositorio.
import { generateKeyPairSync } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const dir = join(homedir(), '.iglassdash');
const file = join(dir, 'catalog-signing-key.pem');
if (existsSync(file)) { console.error(`Ya existe ${file}. No se sobrescribe: perderla impediría publicar el catálogo.`); process.exit(1); }
const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
mkdirSync(dir, { recursive: true, mode: 0o700 });
writeFileSync(file, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
const spki = publicKey.export({ type: 'spki', format: 'der' }).toString('base64');
writeFileSync(new URL('./public-key.txt', import.meta.url), spki + '\n');
console.log(`Llave privada: ${file} (guárdala con respaldo y nunca la subas)\nLlave pública (va en la extensión): ${spki}`);
