"use strict";
(function () {
    var DEFAULT = 'dark', t = null;
    try {
        t = localStorage.getItem('vk_theme');
    }
    catch (e) { }
    if (t !== 'light' && t !== 'dark') {
        t = DEFAULT === 'system' ? (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : (DEFAULT === 'light' ? 'light' : 'dark');
    }
    document.documentElement.dataset.theme = t;
    var m = document.querySelector('meta[name=theme-color]');
    if (m)
        m.content = t === 'light' ? '#eef3fc' : '#03060f';
})();
