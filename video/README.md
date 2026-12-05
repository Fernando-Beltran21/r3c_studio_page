# Carpeta de Videos — Sección Audiovisual (`#audiovisual`)

Esta carpeta organiza los videos verticales (`9:16`) de la sección **Audiovisual** en `index.html`.

## Estructura por categoría

Cada subcarpeta dentro de `video/audiovisual/<categoria>/` debe contener **3 archivos ligeros**:

| Archivo | Uso | Recomendación |
| :--- | :--- | :--- |
| `poster.webp` | Portada estática (carga instantánea antes del video) | `720×1280`, WebP, ~30–60 KB |
| `preview.mp4` | Loop corto sin sonido en la tarjeta (hover en PC / visible en móvil) | `4–5 s`, `540×960`, sin audio, H.264, ~350–600 KB |
| `full.mp4` | Video completo con sonido al abrir el modal | `720×1280`, H.264 + AAC + `faststart`, ~3–6 MB |

Categorías creadas:
- `video/audiovisual/reels/`
- `video/audiovisual/gastronomia/`
- `video/audiovisual/hoteleria/`
- `video/audiovisual/eventos/`
- `video/audiovisual/drone/`
- `video/audiovisual/producto/`
- `video/audiovisual/mixologia/`
- `video/audiovisual/inmobiliaria/`

## Cómo generar los 3 archivos automáticamente

1. Coloca tus videos originales (`.mp4` o `.mov`) en `video/originales/` con el nombre exacto de la categoría (por ejemplo: `reels.mp4`, `hoteleria.mov`, `drone.mp4`).
   *(La carpeta `video/originales/` está ignorada en `.gitignore` para no subir archivos pesados sin comprimir).*
2. Ejecuta desde PowerShell en la raíz del proyecto (requiere `ffmpeg` instalado, ej. `winget install Gyan.FFmpeg`):

```powershell
.\scripts\procesar-videos.ps1
```

3. Activa cada tarjeta en `index.html` buscando `id="audiovisual-<categoria>"`:
   - Reemplaza el bloque placeholder por `<img src="video/audiovisual/<categoria>/poster.webp" ...>` (ya dejado comentado en el HTML).
   - Rellena los atributos del botón `.js-video-open`:
     - `data-video-preview="video/audiovisual/<categoria>/preview.mp4"`
     - `data-video-full="video/audiovisual/<categoria>/full.mp4"`
     - `data-video-poster="video/audiovisual/<categoria>/poster.webp"`
     - `data-video-social="https://www.instagram.com/reel/..."` *(opcional)*
     - `data-video-social-label="Ver en Instagram"` *(o `"Ver en TikTok"`)*
