"use strict";
(function () {
    var b = document.getElementById('vk-install'), dp = null;
    if (matchMedia('(display-mode: standalone)').matches || navigator.standalone)
        return;
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); dp = e; if (b)
        b.hidden = false; });
    if (b)
        b.onclick = function () { if (!dp)
            return; dp.prompt(); dp.userChoice.then(function () { dp = null; b.hidden = true; }); };
    window.addEventListener('appinstalled', function () { if (b)
        b.hidden = true; });
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
        window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
    }
})();
