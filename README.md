# Invitación digital — XV años de Samira Olivia Carballo Guzmán

Página estática (HTML + CSS + JS), sin instalación ni dependencias. Se abre con doble clic en `index.html`
o con la extensión **Live Server** de VS Code. Las tipografías se cargan desde Google Fonts, así que necesita internet.

## Estructura
```
index.html          Contenido de la invitación (textos, secciones, enlaces)
css/styles.css      Estilos, brillos, animaciones y diseño para celular
js/main.js          Sobre, contador, música, formulario de WhatsApp y pases
assets/img/         Ilustraciones, fondos, sobre y siluetas
assets/qr-sobres.jpg  QR de Lluvia de sobres
assets/og-samira.jpg  Imagen de vista previa para WhatsApp (1200×630)
assets/fotos/       Fotos de la galería: 1.jpg a 5.jpg
assets/musica.mp3   Canción de fondo
```

## Qué editar y dónde
| Qué | Dónde |
|---|---|
| Número de WhatsApp para recibir confirmaciones | `js/main.js`, línea `var WA_NUMBER = ""` → con código de país y sin signos, ej. `"59171234567"` |
| Fecha y hora de la cuenta regresiva | `js/main.js`, busca `2027-01-22T17:00:00-04:00` |
| Fecha en pantalla (ENERO / VIERNES 22 / 17:00) | `index.html`, sección de la fecha |
| Botón "Agendar" (Google Calendar) | `index.html`, enlace con `calendar.google.com` (fechas en UTC) |
| Botón "Ver ubicación" | `index.html`, enlace con `google.com/maps` (puedes poner la dirección exacta) |
| Textos de padres, pergamino, regalos | `index.html` |
| Mensaje de WhatsApp | `js/main.js`, función del formulario (`var msg = ...`) |

## Pases e invitado por enlace
- Por defecto cada invitación reserva **1 pase**.
- Para otro número: `index.html?pases=2` (de 1 a 10).
- Para mostrar el nombre del invitado: `index.html?invitado=Nombre+Apellido`.
- Se pueden combinar: `index.html?invitado=Mateo+Arriaran&pases=2`.
- El mensaje de WhatsApp incluye ese número de personas.

## Vista previa en WhatsApp (Open Graph)
En el `<head>` de `index.html` hay etiquetas `og:*`. WhatsApp exige **enlaces absolutos**: reemplaza las 3 apariciones de
`https://TU-DOMINIO-O-NETLIFY.app/` (en `og:url`, `og:image` y `og:image:secure_url`) por la dirección real donde publiques la
invitación, por ejemplo `https://tu-usuario.github.io/xv-samira/`. Si usas una subcarpeta, la imagen queda en
`…/xv-samira/assets/og-samira.jpg`. Después de publicar, si WhatsApp muestra una vista previa antigua, prueba con el enlace + `?v=2`.

## Cambiar archivos (mismos nombres)
- **Fotos:** reemplaza `assets/fotos/1.jpg` … `5.jpg` (la 3 va en la corona del centro). Ideal: verticales, menos de 1 MB.
- **QR de Lluvia de sobres:** reemplaza `assets/qr-sobres.jpg` (fondo blanco, sin filtros, mínimo 500 px).
- **Música:** reemplaza `assets/musica.mp3`.

## Publicar
Sube la carpeta a GitHub. Para tener un enlace público: en el repositorio, **Settings → Pages →
Deploy from a branch → `main` / `(root)`**. `index.html` debe estar en la raíz del repositorio.
