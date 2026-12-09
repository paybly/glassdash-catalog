// Revisa catalog.json. Lo usa sign.mjs y la revisión automática de cada pull request.
import { readFileSync } from 'node:fs';

export function validate(c) {
  const errors = [];
  const isText = (v) => typeof v === 'string' ? v.trim() !== '' : v && typeof v === 'object' && Object.values(v).every((s) => typeof s === 'string' && s.trim());
  const isBase = (u) => typeof u === 'string' && /^https:\/\/[^\s]+\/$/.test(u);
  if (c.version !== 1) errors.push('version debe ser 1');
  if (typeof c.config !== 'object') errors.push('falta config');
  const https = (u) => typeof u === 'string' && /^https:\/\//.test(u);
  if (c.config?.sites && Object.values(c.config.sites).some((u) => u !== null && !https(u))) errors.push('config.sites: cada sitio es una dirección https, o null para quitarlo');
  for (const [k, e] of Object.entries(c.config?.engines || {})) {
    if (e === null) { if (k === 'Google') errors.push('config.engines: Google no se puede quitar (es el buscador de respaldo)'); continue; }
    if (!https(e?.url)) errors.push(`config.engines.${k}: url https (la búsqueda va al final, ej. https://ejemplo.com/search?q=)`);
    for (const f of ['home', 'icon']) if (e?.[f] !== undefined && !https(e[f])) errors.push(`config.engines.${k}.${f}: debe ser https`);
  }
  for (const [k, b] of Object.entries(c.config?.backgrounds || {})) {
    if (b === null) continue;
    if (!/^[a-z0-9-]+$/.test(k)) errors.push(`config.backgrounds.${k}: clave en minúsculas, números y guiones`);
    if (!https(b?.url)) errors.push(`config.backgrounds.${k}: url https de la imagen`);
    if (!isText(b?.name)) errors.push(`config.backgrounds.${k}: falta name`);
    if (b?.color !== undefined && !/^#[0-9a-f]{3,8}$/i.test(b.color)) errors.push(`config.backgrounds.${k}.color: color hex, ej. #0b2a20`);
  }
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
