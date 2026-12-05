/**
 * meta-tracking.js
 * - Inicializa el Meta Pixel y trackea el PageView.
 * - Trackea cada click en los botones de WhatsApp (clase .js-wa-btn) como
 *   evento "Contact" tanto en el Pixel (navegador) como en el servidor
 *   (Conversions API vía /capi.php), usando el mismo event_id en ambos
 *   para que Meta los deduplique en un solo evento.
 *
 * Este archivo vive en un dominio propio ("self"), por eso el .htaccess
 * permite cargarlo bajo la Content-Security-Policy del sitio.
 */

(function () {
    var PIXEL_ID = '1633599971665571';

    /* ---------- 1) Cargar el SDK del Pixel (fbevents.js) ---------- */
    !function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
            n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
        t = b.createElement(e); t.async = true; t.src = v;
        s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

    fbq('init', PIXEL_ID);

    /* ---------- 2) Utilidad: genera un event_id único ---------- */
    function generateEventId(prefix) {
        return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2);
    }

    /* ---------- 3) Utilidad: manda el evento también al servidor ---------- */
    function sendServerEvent(eventName, eventId, extra) {
        try {
            fetch('/capi.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                keepalive: true, // permite que la petición termine aunque el usuario navegue a WhatsApp
                body: JSON.stringify(Object.assign({
                    event_name: eventName,
                    event_id: eventId,
                    event_source_url: window.location.href
                }, extra || {}))
            }).catch(function () { /* si falla, no interrumpe al usuario */ });
        } catch (e) { /* noop */ }
    }

    /* ---------- 4) PageView ---------- */
    var pageViewEventId = generateEventId('pv');
    fbq('track', 'PageView', {}, { eventID: pageViewEventId });
    sendServerEvent('PageView', pageViewEventId);

    /* ---------- 5) Clicks en botones de WhatsApp -> evento "Contact" ---------- */
    function bindWhatsAppTracking() {
        var buttons = document.querySelectorAll('.js-wa-btn');
        buttons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var location = btn.getAttribute('data-wa-location') || 'unknown';
                var eventId = generateEventId('wa');

                fbq('track', 'Contact', { content_name: 'whatsapp_' + location }, { eventID: eventId });
                sendServerEvent('Contact', eventId, {
                    content_name: 'whatsapp_' + location
                });
                // No hacemos preventDefault: el link sigue abriendo WhatsApp normalmente,
                // los eventos se mandan en paralelo (keepalive) sin bloquear la navegación.
            });
        });
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindWhatsAppTracking);
    } else {
        bindWhatsAppTracking();
    }
})();
