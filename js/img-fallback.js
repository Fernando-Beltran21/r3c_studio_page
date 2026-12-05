/**
 * img-fallback.js
 * Reemplaza el uso de onerror="" inline (bloqueado por la Content-Security-Policy
 * del sitio) por un listener en JS externo. Si una <img data-fallback="URL">
 * falla al cargar, la cambia por la URL de respaldo.
 */
document.addEventListener('error', function (e) {
    var img = e.target;
    if (img.tagName === 'IMG' && img.dataset.fallback && img.src !== img.dataset.fallback) {
        img.src = img.dataset.fallback;
    }
}, true); // capture: true, porque el evento "error" no hace bubbling
