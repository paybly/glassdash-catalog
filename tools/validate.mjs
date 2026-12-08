// Revisa catalog.json. Lo usa sign.mjs y la revisión automática de cada pull request.
import { readFileSync } from 'node:fs';

export function validate(c) {
  const errors = [];
  const isText = (v) => typeof v === 'string' ? v.trim() !== '' : v && typeof v === 'object' && Object.values(v).every((s) => typeof s === 'string' && s.trim());
  const isBase = (u) => typeof u === 'string' && /^https:\/\/[^\s]+\/$/.test(u);
  if (c.version !== 1) errors.push('version debe ser 1');
  if (typeof c.config !== 'object') errors.push('falta config');
  if (c.config?.sites && Object.values(c.config.sites).some((u) => !/^https:\/\//.test(u))) errors.push('config.sites: todas las direcciones deben ser https');
  const a = c.config?.announcement;
  if (a && (!a.id || !isText(a.text))) errors.push('config.announcement necesita id (cámbialo para volver a mostrarlo) y text');
  const cats = new Set((c.categories || []).map((x) => x.id));
  const ids = new Set();
  for (const [i, w] of (c.widgets || []).entries()) {
    const at = `widgets[${i}] (${w.id || '?'})`;
    if (!/^[a-z0-9-]+$/.test(w.id || '')) errors.push(`${at}: id en minúsculas, números y guiones`);
    if (ids.has(w.id)) errors.push(`${at}: id repetido`); ids.add(w.id);
    if (!isBase(w.url)) errors.push(`${at}: url debe ser https y terminar en / (la carpeta del widget)`);
    if (!isText(w.name)) errors.push(`${at}: falta name`);
    if (!isText(w.description)) errors.push(`${at}: falta description`);
    if (!w.author) errors.push(`${at}: falta author`);
    if (!cats.has(w.category)) errors.push(`${at}: category "${w.category}" no existe en categories`);
    if (w.minPanelVersion && !/^\d+(\.\d+)*$/.test(w.minPanelVersion)) errors.push(`${at}: minPanelVersion inválida`);
  }
  if (!Array.isArray(c.blocklist) || !c.blocklist.every(isBase)) errors.push('blocklist: lista de direcciones https de carpetas de widgets (terminan en /)');
  return errors;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const errors = validate(JSON.parse(readFileSync(new URL('../catalog.json', import.meta.url))));
  if (errors.length) { console.error('✗ catalog.json tiene errores:\n- ' + errors.join('\n- ')); process.exit(1); }
  console.log('✓ catalog.json es válido');
}
