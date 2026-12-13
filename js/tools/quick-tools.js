"use strict";
(function () {
    var $ = function (i) { return document.getElementById(i); };
    var fx = function (n, d) { return (+n).toLocaleString('id-ID', { maximumFractionDigits: d == null ? 4 : d }); }, p2 = function (n) { return ('0' + n).slice(-2); };
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    function tb(n) { var s = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas']; if (n < 12)
        return s[n]; if (n < 20)
        return tb(n - 10) + ' belas'; if (n < 100)
        return tb(Math.floor(n / 10)) + ' puluh' + (n % 10 ? ' ' + tb(n % 10) : ''); if (n < 200)
        return 'seratus' + (n > 100 ? ' ' + tb(n - 100) : ''); if (n < 1e3)
        return tb(Math.floor(n / 100)) + ' ratus' + (n % 100 ? ' ' + tb(n % 100) : ''); if (n < 2e3)
        return 'seribu' + (n > 1e3 ? ' ' + tb(n - 1e3) : ''); if (n < 1e6)
        return tb(Math.floor(n / 1e3)) + ' ribu' + (n % 1e3 ? ' ' + tb(n % 1e3) : ''); if (n < 1e9)
        return tb(Math.floor(n / 1e6)) + ' juta' + (n % 1e6 ? ' ' + tb(n % 1e6) : ''); if (n < 1e12)
        return tb(Math.floor(n / 1e9)) + ' miliar' + (n % 1e9 ? ' ' + tb(n % 1e9) : ''); return tb(Math.floor(n / 1e12)) + ' triliun' + (n % 1e12 ? ' ' + tb(n % 1e12) : ''); }
    function lum(h) { var c = [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
    var U = { km: ['p', 1000], m: ['p', 1], cm: ['p', .01], mm: ['p', .001], inci: ['p', .0254], kaki: ['p', .3048], mil: ['p', 1609.344], kg: ['b', 1000], g: ['b', 1], mg: ['b', .001], ons: ['b', 100], lb: ['b', 453.592], oz: ['b', 28.3495], B: ['d', 1], KB: ['d', 1024], MB: ['d', 1048576], GB: ['d', 1073741824], TB: ['d', 1099511627776], '°C': ['t'], '°F': ['t'], K: ['t'] };
    var MO = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
    var LW = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur'.split(' ');
    var NUM = function (t) { return (t || '').split(/[\s,;]+/).map(parseFloat).filter(function (x) { return !isNaN(x); }); };
    var T = [
        ['unit', 'Konversi Satuan', '', 'Ubah panjang, berat, data, dan suhu ke semua satuan sejenis.', [['v', 'Nilai', 'number', 1], ['u', 'Dari satuan', 'select', Object.keys(U), 'm']], function (v) {
                var e = U[v.u], o = [];
                if (e[0] === 't') {
                    var c = v.u === '°C' ? v.v : v.u === '°F' ? (v.v - 32) * 5 / 9 : v.v - 273.15;
                    return fx(c) + ' °C\n' + fx(c * 9 / 5 + 32) + ' °F\n' + fx(c + 273.15) + ' K';
                }
                Object.keys(U).forEach(function (k) { if (U[k][0] === e[0])
                    o.push(fx(v.v * e[1] / U[k][1], 6) + ' ' + k); });
                return o.join('\n');
            }],
        ['persen', 'Hitung Persen', '％', 'Persen dari angka, tambah atau kurang persen, dan perbandingan.', [['a', 'Persen (%)', 'number', 20], ['b', 'Angka', 'number', 500]], function (v) { return v.a + '% dari ' + v.b + ' = ' + fx(v.a * v.b / 100) + '\n' + v.b + ' + ' + v.a + '% = ' + fx(v.b * (1 + v.a / 100)) + '\n' + v.b + ' − ' + v.a + '% = ' + fx(v.b * (1 - v.a / 100)) + '\n' + v.b + ' adalah ' + fx(v.a ? v.b / v.a * 100 : 0) + '% dari ' + v.a; }],
        ['umur', 'Hitung Umur', '', 'Umur lengkap dan hitung mundur ke ulang tahun berikutnya.', [['d', 'Tanggal lahir', 'date', '2000-01-01']], function (v) {
                if (!v.d)
                    return 'Pilih tanggal lahir.';
                var b = new Date(v.d), n = new Date(), y = n.getFullYear() - b.getFullYear(), m = n.getMonth() - b.getMonth(), d = n.getDate() - b.getDate();
                if (d < 0) {
                    m--;
                    d += new Date(n.getFullYear(), n.getMonth(), 0).getDate();
                }
                if (m < 0) {
                    y--;
                    m += 12;
                }
                var nb = new Date(n.getFullYear(), b.getMonth(), b.getDate());
                if (nb < new Date(n.getFullYear(), n.getMonth(), n.getDate()))
                    nb.setFullYear(n.getFullYear() + 1);
                return y + ' tahun ' + m + ' bulan ' + d + ' hari\nTotal: ' + fx(Math.floor((n - b) / 864e5)) + ' hari\nUlang tahun berikutnya: ' + Math.ceil((nb - n) / 864e5) + ' hari lagi';
            }],
        ['selisih', 'Selisih Tanggal', '', 'Hitung jarak hari antara dua tanggal.', [['a', 'Tanggal awal', 'date', '2026-01-01'], ['b', 'Tanggal akhir', 'date', '2026-12-31']], function (v) { if (!v.a || !v.b)
                return 'Isi kedua tanggal.'; var d = Math.abs(new Date(v.b) - new Date(v.a)) / 864e5; return fx(d, 0) + ' hari\n≈ ' + fx(d / 7, 1) + ' minggu\n≈ ' + fx(d / 30.4375, 1) + ' bulan\n≈ ' + fx(d / 365.25, 2) + ' tahun'; }],
        ['frame', 'Frame ↔ Waktu', '', 'Ubah detik ke jumlah frame dan sebaliknya (berguna di Alight Motion).', [['f', 'FPS', 'number', 30], ['s', 'Detik', 'number', 2.5], ['n', 'Frame', 'number', 75]], function (v) { var t = v.n / v.f; return v.s + ' detik = ' + fx(v.s * v.f, 2) + ' frame\nFrame ' + v.n + ' = ' + fx(t, 3) + ' detik (' + p2(Math.floor(t / 60)) + ':' + p2(Math.floor(t % 60)) + ':' + p2(Math.round((t % 1) * v.f)) + ')'; }],
        ['rasio', 'Rasio Aspek', '', 'Sederhanakan rasio dan hitung tinggi dari lebar baru.', [['w', 'Lebar', 'number', 1920], ['h', 'Tinggi', 'number', 1080], ['n', 'Lebar baru', 'number', 1280]], function (v) { var g = gcd(Math.round(v.w), Math.round(v.h)) || 1; return 'Rasio: ' + Math.round(v.w) / g + ':' + Math.round(v.h) / g + '\nLebar ' + v.n + ' → tinggi ' + fx(v.n * v.h / v.w, 1) + '\nMegapiksel: ' + fx(v.w * v.h / 1e6, 2) + ' MP'; }],
        ['json', 'JSON Formatter', '', 'Rapikan atau padatkan JSON, sekaligus cek valid.', [['t', 'JSON', 'textarea', '{"nama":"Zelora Tools","fitur":[1,2,3]}'], ['m', 'Mode', 'select', ['Rapikan', 'Padatkan']]], function (v) { try {
                var o = JSON.parse(v.t);
                return v.m === 'Rapikan' ? JSON.stringify(o, null, 2) : JSON.stringify(o);
            }
            catch (e) {
                return 'JSON tidak valid: ' + e.message;
            } }],
        ['urlb', 'URL & Base64 Teks', '', 'Encode atau decode URL dan Base64 untuk teks.', [['t', 'Teks', 'textarea', 'halo dunia & kawan'], ['m', 'Mode', 'select', ['URL encode', 'URL decode', 'Base64 encode', 'Base64 decode']]], function (v) { try {
                return v.m === 'URL encode' ? encodeURIComponent(v.t) : v.m === 'URL decode' ? decodeURIComponent(v.t) : v.m === 'Base64 encode' ? btoa(unescape(encodeURIComponent(v.t))) : decodeURIComponent(escape(atob(v.t.trim())));
            }
            catch (e) {
                return 'Input tidak valid untuk mode ini.';
            } }],
        ['sha', 'Hash Teks (SHA)', '#', 'Buat hash SHA-1, SHA-256, atau SHA-512 dari teks.', [['t', 'Teks', 'textarea', 'zelora'], ['m', 'Algoritma', 'select', ['SHA-256', 'SHA-1', 'SHA-512']]], function (v) { return crypto.subtle.digest(v.m, new TextEncoder().encode(v.t)).then(function (b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }],
        ['lorem', 'Lorem Ipsum', '', 'Buat teks contoh untuk desain dan layout.', [['n', 'Jumlah paragraf', 'number', 3]], function (v) { var o = []; for (var p = 0; p < Math.min(20, Math.max(1, v.n | 0)); p++) {
                var ps = [];
                for (var s2 = 0; s2 < 3; s2++) {
                    var w = [];
                    for (var i = 0; i < 8 + Math.floor(Math.random() * 7); i++)
                        w.push(LW[Math.floor(Math.random() * LW.length)]);
                    var t = w.join(' ');
                    ps.push(t[0].toUpperCase() + t.slice(1) + '.');
                }
                o.push(ps.join(' '));
            } return o.join('\n\n'); }],
        ['acak', 'Pengacak & Undian', '', 'Pilih satu dari daftar, acak urutan, dadu, koin, atau angka acak.', [['t', 'Daftar (satu per baris)', 'textarea', 'Budi\nSiti\nAndi'], ['m', 'Mode', 'select', ['Pilih 1 pemenang', 'Acak urutan', 'Dadu 6 sisi', 'Lempar koin', 'Angka 1-100']]], function (v) {
                var L = v.t.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
                function sh(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) {
                    var j = Math.floor(Math.random() * (i + 1)), t = a[i];
                    a[i] = a[j];
                    a[j] = t;
                } return a; }
                if (v.m === 'Dadu 6 sisi')
                    return '' + (1 + Math.floor(Math.random() * 6));
                if (v.m === 'Lempar koin')
                    return Math.random() < .5 ? 'Gambar' : 'Angka';
                if (v.m === 'Angka 1-100')
                    return '' + (1 + Math.floor(Math.random() * 100));
                if (!L.length)
                    return 'Isi daftar dulu.';
                return v.m === 'Acak urutan' ? sh(L).map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') : '' + L[Math.floor(Math.random() * L.length)];
            }],
        ['uuid', 'Generator UUID', '', 'Buat UUID v4 acak.', [['n', 'Jumlah', 'number', 5]], function (v) { var o = []; for (var i = 0; i < Math.min(100, Math.max(1, v.n | 0)); i++)
                o.push(crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : r & 3 | 8).toString(16); })); return o.join('\n'); }],
        ['kontras', 'Cek Kontras Warna', '', 'Rasio kontras WCAG antara warna teks dan latar.', [['a', 'Warna teks', 'color', '#ffffff'], ['b', 'Warna latar', 'color', '#ff2d46']], function (v) { var l1 = lum(v.a), l2 = lum(v.b), r = (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05); return 'Rasio kontras: ' + r.toFixed(2) + ' : 1\nTeks normal AA (4.5): ' + (r >= 4.5 ? 'LULUS' : 'gagal') + '\nTeks besar AA (3): ' + (r >= 3 ? 'LULUS' : 'gagal') + '\nAAA (7): ' + (r >= 7 ? 'LULUS' : 'gagal'); }],
        ['terbilang', 'Terbilang', '', 'Ubah angka jadi tulisan bahasa Indonesia.', [['n', 'Angka', 'number', 1250000]], function (v) { var n = Math.floor(Math.abs(v.n)); if (!isFinite(n) || n > 9e15)
                return 'Angka terlalu besar.'; var r = n === 0 ? 'nol' : tb(n); return (v.n < 0 ? 'minus ' : '') + r.charAt(0).toUpperCase() + r.slice(1) + ' rupiah'; }],
        ['basis', 'Konversi Basis Bilangan', '', 'Biner, oktal, desimal, dan heksadesimal.', [['t', 'Angka', 'text', '255'], ['b', 'Basis asal', 'select', ['10', '2', '8', '16'], '10']], function (v) { var n = parseInt(v.t, +v.b); if (isNaN(n))
                return 'Angka tidak valid untuk basis ' + v.b + '.'; return 'Biner: ' + n.toString(2) + '\nOktal: ' + n.toString(8) + '\nDesimal: ' + n + '\nHeksa: ' + n.toString(16).toUpperCase(); }],
        ['split', 'Bagi Tagihan', '', 'Bagi total tagihan ke beberapa orang dengan tip.', [['t', 'Total tagihan', 'number', 350000], ['o', 'Jumlah orang', 'number', 4], ['p', 'Tip / service (%)', 'number', 10]], function (v) { var tot = v.t * (1 + v.p / 100); return 'Total + tip: Rp ' + fx(tot, 0) + '\nPer orang: Rp ' + fx(tot / Math.max(1, v.o), 0); }],
        ['bmi', 'Hitung BMI', '', 'Indeks massa tubuh dan kategorinya.', [['w', 'Berat (kg)', 'number', 65], ['h', 'Tinggi (cm)', 'number', 170]], function (v) { var b = v.w / Math.pow(v.h / 100, 2); return 'BMI: ' + b.toFixed(1) + '\nKategori: ' + (b < 18.5 ? 'Kurus' : b < 25 ? 'Normal' : b < 30 ? 'Gemuk' : 'Obesitas') + '\nIni perkiraan umum, bukan diagnosis.'; }],
        ['cicilan', 'Simulasi Cicilan', '', 'Cicilan bulanan metode flat dan anuitas.', [['p', 'Pokok pinjaman', 'number', 10000000], ['r', 'Bunga per tahun (%)', 'number', 12], ['n', 'Lama (bulan)', 'number', 12]], function (v) { var i = v.r / 1200, n = Math.max(1, v.n | 0), flat = v.p * (1 + v.r / 100 * n / 12) / n, an = i ? v.p * i / (1 - Math.pow(1 + i, -n)) : v.p / n; return 'Flat: Rp ' + fx(flat, 0) + ' / bulan (total Rp ' + fx(flat * n, 0) + ')\nAnuitas: Rp ' + fx(an, 0) + ' / bulan (total Rp ' + fx(an * n, 0) + ')'; }],
        ['baris', 'Olah Daftar Baris', '', 'Hapus duplikat, urutkan, balik, acak, atau beri nomor.', [['t', 'Teks (satu item per baris)', 'textarea', 'pisang\napel\npisang\njeruk'], ['m', 'Mode', 'select', ['Hapus duplikat', 'Urutkan A-Z', 'Urutkan Z-A', 'Hapus baris kosong', 'Balik urutan', 'Acak urutan', 'Beri nomor']]], function (v) { var L = v.t.split('\n'); switch (v.m) {
                case 'Hapus duplikat': return L.filter(function (x, i) { return L.indexOf(x) === i; }).join('\n');
                case 'Urutkan A-Z': return L.slice().sort(function (a, b) { return a.localeCompare(b); }).join('\n');
                case 'Urutkan Z-A': return L.slice().sort(function (a, b) { return b.localeCompare(a); }).join('\n');
                case 'Hapus baris kosong': return L.filter(function (x) { return x.trim(); }).join('\n');
                case 'Balik urutan': return L.reverse().join('\n');
                case 'Acak urutan': return L.sort(function () { return Math.random() - .5; }).join('\n');
                default: return L.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n');
            } }],
        ['caesar', 'Sandi Caesar / ROT13', '', 'Geser huruf dengan jumlah tertentu (13 = ROT13).', [['t', 'Teks', 'textarea', 'Halo Dunia'], ['k', 'Geser', 'number', 13]], function (v) { var k = ((v.k | 0) % 26 + 26) % 26; return v.t.replace(/[a-z]/gi, function (c) { var b = c <= 'Z' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + k) % 26 + b); }); }],
        ['morse', 'Kode Morse', '', 'Teks ke Morse atau sebaliknya.', [['t', 'Teks / Morse', 'textarea', 'SOS HALO'], ['m', 'Mode', 'select', ['Teks ke Morse', 'Morse ke Teks']]], function (v) { if (v.m === 'Teks ke Morse')
                return v.t.toUpperCase().split('').map(function (c) { return c === ' ' ? '/' : (MO[c] || ''); }).filter(Boolean).join(' '); var R = {}; Object.keys(MO).forEach(function (k) { R[MO[k]] = k; }); return v.t.trim().split(/\s*\/\s*/).map(function (w) { return w.split(/\s+/).map(function (c) { return R[c] || '?'; }).join(''); }).join(' '); }],
        ['slug', 'Slug & Gaya Penulisan', '', 'Ubah teks ke slug URL, snake_case, camelCase, dan lainnya.', [['t', 'Teks', 'text', 'Judul Video Keren 2026!']], function (v) { var w = v.t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean); return 'slug-url: ' + w.join('-') + '\nsnake_case: ' + w.join('_') + '\ncamelCase: ' + w.map(function (x, i) { return i ? x[0].toUpperCase() + x.slice(1) : x; }).join('') + '\nPascalCase: ' + w.map(function (x) { return x[0].toUpperCase() + x.slice(1); }).join(''); }],
        ['jmlwaktu', 'Jumlahkan Waktu', '', 'Total dari daftar durasi (jj:mm:dd atau mm:dd).', [['t', 'Durasi (satu per baris)', 'textarea', '01:30\n02:45\n1:00:10']], function (v) { var tot = 0; v.t.split('\n').forEach(function (l) { var p = l.trim().split(':').map(Number); if (l.trim() && p.every(function (x) { return !isNaN(x); }))
                tot += p.reduce(function (a, x) { return a * 60 + x; }, 0); }); return p2(Math.floor(tot / 3600)) + ':' + p2(Math.floor(tot / 60) % 60) + ':' + p2(tot % 60) + '  (' + tot + ' detik)'; }],
        ['unix', 'Unix Timestamp', '', 'Ubah timestamp ke tanggal. Kosongkan untuk waktu sekarang.', [['t', 'Timestamp (detik atau milidetik)', 'text', '']], function (v) { var n = v.t.trim() ? +v.t : Date.now() / 1000; if (isNaN(n))
                return 'Angka tidak valid.'; var d = new Date(n > 1e11 ? n : n * 1000); return 'Lokal: ' + d.toLocaleString('id-ID') + '\nISO: ' + d.toISOString() + '\nDetik: ' + Math.floor(d / 1000) + '\nMilidetik: ' + d.getTime(); }],
        ['ppn', 'Hitung PPN', '', 'Tambah PPN ke harga, atau pecah harga yang sudah termasuk PPN.', [['h', 'Harga', 'number', 100000], ['p', 'PPN (%)', 'number', 11]], function (v) { return 'Harga + PPN: Rp ' + fx(v.h * (1 + v.p / 100), 0) + '\nPPN-nya: Rp ' + fx(v.h * v.p / 100, 0) + '\nJika harga sudah termasuk PPN → DPP: Rp ' + fx(v.h / (1 + v.p / 100), 0) + ', PPN: Rp ' + fx(v.h - v.h / (1 + v.p / 100), 0); }],
        ['palet', 'Palet Warna Acak', '', 'Lima warna acak. Tekan Hitung ulang untuk yang baru.', [['n', 'Jumlah warna', 'number', 5]], function (v) { var o = []; for (var i = 0; i < Math.min(12, Math.max(1, v.n | 0)); i++)
                o.push('#' + ('00000' + Math.floor(Math.random() * 16777216).toString(16)).slice(-6).toUpperCase()); return o.join('\n'); }],
        ['stat', 'Statistik Angka', '', 'Jumlah, rata-rata, median, dan simpangan dari daftar angka.', [['t', 'Angka (pisah spasi/koma/baris)', 'textarea', '10, 20, 30, 40, 50']], function (v) { var a = NUM(v.t).sort(function (x, y) { return x - y; }), n = a.length; if (!n)
                return 'Isi beberapa angka.'; var s = a.reduce(function (x, y) { return x + y; }, 0), m = s / n, md = n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2, sd = Math.sqrt(a.reduce(function (x, y) { return x + (y - m) * (y - m); }, 0) / n); return 'Banyak: ' + n + '\nJumlah: ' + fx(s) + '\nRata-rata: ' + fx(m) + '\nMedian: ' + fx(md) + '\nMin: ' + fx(a[0]) + '\nMaks: ' + fx(a[n - 1]) + '\nSimpangan baku: ' + fx(sd); }],
        ['bpm', 'BPM ke Frame', '', 'Hitung jarak beat dalam milidetik dan frame untuk sinkron musik.', [['b', 'BPM', 'number', 120], ['f', 'FPS', 'number', 30]], function (v) { var ms = 60000 / v.b; return '1 beat = ' + fx(ms, 1) + ' ms\n1 beat = ' + fx(ms / 1000 * v.f, 2) + ' frame\n1 bar (4 beat) = ' + fx(ms * 4 / 1000, 2) + ' detik = ' + fx(ms * 4 / 1000 * v.f, 1) + ' frame'; }],
        ['batas', 'Cek Batas Karakter', '', 'Cek panjang teks terhadap batas tiap platform.', [['t', 'Teks', 'textarea', 'Tulis caption kamu di sini']], function (v) { var n = [].concat(v.t).join('').length, L = [['X / Twitter', 280], ['Instagram caption', 2200], ['TikTok caption', 2200], ['YouTube judul', 100], ['YouTube deskripsi', 5000], ['Meta description', 160]]; return 'Panjang: ' + n + ' karakter\n\n' + L.map(function (x) { return x[0] + ': ' + n + '/' + x[1] + (n > x[1] ? '  ✕ lebih ' + (n - x[1]) : '  ✓ sisa ' + (x[1] - n)); }).join('\n'); }],
        ['diskonb', 'Diskon Bertingkat', '', 'Harga akhir setelah dua diskon berurutan.', [['h', 'Harga awal', 'number', 200000], ['a', 'Diskon 1 (%)', 'number', 20], ['b', 'Diskon 2 (%)', 'number', 10]], function (v) { var f = v.h * (1 - v.a / 100) * (1 - v.b / 100); return 'Harga akhir: Rp ' + fx(f, 0) + '\nHemat: Rp ' + fx(v.h - f, 0) + ' (' + fx((1 - f / v.h) * 100, 2) + '% total)'; }],
        ['romawi', 'Angka Romawi', '', 'Ubah angka (1-3999) ke Romawi atau sebaliknya.', [['t', 'Angka atau Romawi', 'text', '2026']], function (v) {
                var t = v.t.trim().toUpperCase(), V = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
                if (/^\d+$/.test(t)) {
                    var n = +t;
                    if (n < 1 || n > 3999)
                        return 'Isi angka 1 sampai 3999.';
                    var r = '';
                    V.forEach(function (x) { while (n >= x[0]) {
                        r += x[1];
                        n -= x[0];
                    } });
                    return r;
                }
                if (/^[MDCLXVI]+$/.test(t)) {
                    var M = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, tot = 0;
                    for (var i = 0; i < t.length; i++) {
                        var c = M[t[i]], nx = M[t[i + 1]] || 0;
                        tot += c < nx ? -c : c;
                    }
                    return '' + tot;
                }
                return 'Masukkan angka atau huruf Romawi.';
            }],
        ['kecepatan', 'Kecepatan & Pace', '', 'Hitung kecepatan dan pace dari jarak dan waktu.', [['d', 'Jarak (km)', 'number', 5], ['m', 'Waktu (menit)', 'number', 30]], function (v) { if (!v.m || !v.d)
                return 'Isi jarak dan waktu.'; var pc = v.m / v.d; return fx(v.d / (v.m / 60), 2) + ' km/jam\n' + fx(v.d * 1000 / (v.m * 60), 2) + ' m/detik\nPace: ' + Math.floor(pc) + ':' + p2(Math.round((pc % 1) * 60)) + ' menit/km'; }],
        ['rupiah', 'Format Rupiah', '', 'Format angka jadi Rupiah dan singkatan.', [['n', 'Angka', 'number', 1234567]], function (v) { var n = v.n, a = Math.abs(n); return 'Rp ' + fx(n, 2) + '\nSingkat: ' + (a >= 1e12 ? fx(n / 1e12, 2) + ' T' : a >= 1e9 ? fx(n / 1e9, 2) + ' M' : a >= 1e6 ? fx(n / 1e6, 2) + ' jt' : a >= 1e3 ? fx(n / 1e3, 2) + ' rb' : fx(n)); }]
    ];
    var tabsAfter = $('t-gmp'), secBefore = $('p-his');
    if (!tabsAfter || !secBefore)
        return;
    function wire(tab, sec) {
        tab.addEventListener('click', function () { [].forEach.call(document.querySelectorAll('main>section'), function (x) { x.hidden = true; }); [].forEach.call(document.querySelectorAll('[role=tab]'), function (t) { t.setAttribute('aria-selected', 'false'); }); sec.hidden = false; tab.setAttribute('aria-selected', 'true'); });
        document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[role=tab]'); if (!t || t === tab)
            return; sec.hidden = true; tab.setAttribute('aria-selected', 'false'); }, true);
    }
    var last = tabsAfter;
    T.forEach(function (x) {
        var id = x[0], tb2 = document.createElement('button');
        tb2.setAttribute('role', 'tab');
        tb2.id = 't-q-' + id;
        tb2.setAttribute('aria-selected', 'false');
        tb2.dataset.kw = (x[1] + ' ' + x[3]).toLowerCase() + ' alat cepat';
        tb2.innerHTML = '<span aria-hidden="true" style="font-size:18px;line-height:18px">' + x[2] + '</span><span>' + x[1] + '</span>';
        last.insertAdjacentElement('afterend', tb2);
        last = tb2;
        var sec = document.createElement('section');
        sec.id = 'p-q-' + id;
        sec.hidden = true;
        var h = '<div class="iq-hero"><div><small>▰ ALAT CEPAT</small><h2>' + x[1] + '</h2><p>' + x[3] + '</p></div><span class="iq-ic" aria-hidden="true">' + x[2] + '</span></div>';
        x[4].forEach(function (f) {
            var fid = 'q-' + id + '-' + f[0];
            h += '<label for="' + fid + '">' + f[1] + '</label>';
            if (f[2] === 'textarea')
                h += '<textarea id="' + fid + '" spellcheck="false" style="min-height:90px">' + f[3].replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</textarea>';
            else if (f[2] === 'select')
                h += '<select id="' + fid + '">' + f[3].map(function (o) { return '<option' + (o === f[4] ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>';
            else
                h += '<input id="' + fid + '" type="' + f[2] + '" value="' + f[3] + '" autocomplete="off"' + (f[2] === 'number' ? ' step="any" inputmode="decimal"' : '') + '>';
        });
        h += '<div class="xo" id="q-' + id + '-o" aria-live="polite"></div><div class="row"><button type="button" class="alt" id="q-' + id + '-r">Hitung ulang</button><button type="button" id="q-' + id + '-c">Salin hasil</button></div>';
        sec.innerHTML = h;
        secBefore.parentNode.insertBefore(sec, secBefore);
        function run() {
            var v = {};
            x[4].forEach(function (f) { var e = $('q-' + id + '-' + f[0]); v[f[0]] = f[2] === 'number' ? (parseFloat(e.value) || 0) : e.value; });
            var o;
            try {
                o = x[5](v);
            }
            catch (e) {
                o = 'Terjadi kesalahan pada input.';
            }
            Promise.resolve(o).then(function (r) { $('q-' + id + '-o').textContent = r; }, function () { $('q-' + id + '-o').textContent = 'Terjadi kesalahan.'; });
        }
        sec.addEventListener('input', run);
        sec.addEventListener('change', run);
        $('q-' + id + '-r').onclick = run;
        $('q-' + id + '-c').onclick = function () { var b = this, t = $('q-' + id + '-o').textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = 'Tersalin ✓'; setTimeout(function () { b.textContent = 'Salin hasil'; }, 1500); }, function () { b.textContent = 'Gagal menyalin'; }); };
        run();
        wire(tb2, sec);
    });
})();
