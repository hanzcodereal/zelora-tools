"use strict";
document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest('button,summary,a,label,[role=tab],[role=button],input[type=file],input[type=color],input[type=checkbox],input[type=radio]');
    if (!el || el.disabled)
        return;
    el.classList.add('pencet');
    function lepas() { setTimeout(function () { el.classList.remove('pencet'); }, 220); removeEventListener('pointerup', lepas); removeEventListener('pointercancel', lepas); }
    addEventListener('pointerup', lepas);
    addEventListener('pointercancel', lepas);
}, true);
