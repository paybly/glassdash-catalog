# Catálogo de widgets de GlassDash

Este repositorio decide qué widgets aparecen en **＋ Agregar widget › Explorar widgets** de GlassDash, sin publicar una versión nueva de la extensión.

- `catalog.json`: lo que editas.
- `catalog.signed.json`: lo que lee la extensión. Solo se genera con la llave privada del dueño; si alguien lo altera, la extensión lo rechaza y sigue usando el último bueno.
- `widgets/`: widgets alojados aquí (opcional; un widget puede vivir en cualquier hosting https).

## Para autores: publicar un widget

1. Crea tu widget siguiendo la guía `WIDGETS.md` de la extensión y súbelo a un hosting https (GitHub Pages, Netlify, Vercel) o a la carpeta `widgets/` de este repositorio.
2. Abre un pull request que agregue tu entrada en `widgets` de `catalog.json`:

```json
{
  "id": "clima",
  "url": "https://tu-usuario.github.io/clima/",
  "name": { "es": "Clima", "en": "Weather" },
  "description": { "es": "El clima de tu ciudad.", "en": "Weather for your city." },
  "author": "tu-usuario",
  "category": "productivity",
  "featured": false,
  "minPanelVersion": "0.8"
}
```

`url` es la carpeta donde está tu `widget.json` y termina en `/`. `category` es una de las de `categories`.
La revisión automática comprueba el formato. El dueño revisa el código y los permisos antes de aceptarlo.

## Para el dueño

Una sola vez, en tu computadora (ya hecho): `node tools/keygen.mjs`. Crea la llave privada en `~/.iglassdash/catalog-signing-key.pem`. **Haz un respaldo**: sin ella no puedes volver a publicar el catálogo, y si alguien la obtiene puede publicar uno falso. Nunca la subas.

Cada vez que cambies `catalog.json` (aceptar un widget, bloquear, anuncios):

```bash
node tools/sign.mjs && git add -A && git commit -m "Catálogo" && git push
```

La extensión lo toma en menos de 30 minutos.

### Botón de emergencia

Agrega la `url` del widget a `blocklist` y firma. Desaparece del catálogo, no se puede instalar y **se apaga en todos los paneles donde ya está instalado**. Para reactivarlo, quítalo de la lista.

### Configuración remota (`config`)

| Campo | Qué hace |
|---|---|
| `allowInstallFromUrl` | `false` = solo se instalan widgets del catálogo (los de `localhost` siguen funcionando para desarrollar). |
| `announcement` | `{ "id": "2026-12-envio", "title": {…}, "text": {…} }` se muestra una vez a cada usuario. Cambia `id` para mostrar otro. `null` = nada. |
| `sites` | Corrige, agrega o quita (`null`) sitios de "Elige una página", ej. `{ "Instagram": "https://www.instagram.com/", "TikTok": null }`. |
| `engines` | Agrega, corrige o quita (`null`) buscadores. `{ "Kagi": { "url": "https://kagi.com/search?q=", "home": "https://kagi.com", "icon": "https://…/kagi.png" } }`. `home` e `icon` son opcionales (sin `icon` usa el favicon). Google no se puede quitar. |
| `backgrounds` | Agrega o quita (`null`) fondos. `{ "nieve": { "name": { "es": "Nieve", "en": "Snow" }, "url": "https://raw.githubusercontent.com/paybly/glassdash-catalog/main/bgs/nieve.jpg", "color": "#1b2a3a" } }`. Conviene subir la imagen a este repo (sirve con CORS y el vidrio queda bien). |

Todo esto son **datos**: cambian sin actualizar la extensión. El comportamiento (código) sí requiere publicar una versión nueva.
