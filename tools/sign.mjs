// Firma catalog.json → catalog.signed.json. Solo quien tiene la llave privada puede publicar el catálogo.
import { sign } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { validate } from './validate.mjs';

const keyFile = process.env.IGLASSDASH_KEY || join(homedir(), '.iglassdash', 'catalog-signing-key.pem');
const catalog = JSON.parse(readFileSync(new URL('../catalog.json', import.meta.url)));
const errors = validate(catalog);
if (errors.length) { console.error('✗ No se firma, catalog.json tiene errores:\n- ' + errors.join('\n- ')); process.exit(1); }
catalog.updated = new Date().toISOString(); // la extensión rechaza catálogos más viejos que el que ya tiene
const data = JSON.stringify(catalog);
const sig = sign('sha256', Buffer.from(data), { key: readFileSync(keyFile), dsaEncoding: 'ieee-p1363' }).toString('base64');
writeFileSync(new URL('../catalog.signed.json', import.meta.url), JSON.stringify({ data, sig }) + '\n');
console.log(`✓ catalog.signed.json firmado (${catalog.widgets.length} widgets, ${catalog.blocklist.length} bloqueados, ${catalog.updated})`);
