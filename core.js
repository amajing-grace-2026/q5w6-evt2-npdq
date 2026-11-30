/*
 * core.js - master data + pengurai laporan Daily Sellout (teks WhatsApp) menjadi baris tabel.
 * Tidak menyentuh DOM, jadi bisa dites di Node:  node -e "require('./core.js')"
 */
(function (global) {
  'use strict';

  /* ================= MASTER DATA ================= */
  var STORES = [
    { code: 'EJ44B-1419', name: 'Alibaba Store Original - Kawi - Malang', branch: 'East Java' },
    { code: 'EJ44A-1404', name: 'Bitcom - Sudirman - Jember', branch: 'East Java' },
    { code: 'EJ44A-4270', name: 'Calosa Laptop & Gadget Store - Gajayana - Malang', branch: 'East Java' },
    { code: 'EJ44A-1405', name: 'Calosa Laptop & Gadget Store - Panjaitan - Malang', branch: 'East Java' },
    { code: 'EJ41B-1400', name: 'Griya Utama Computer - Cybermall - Malang', branch: 'East Java' },
    { code: 'EJ34B-1047', name: 'Hartono Elektronika - S.Parman - Malang', branch: 'East Java' },
    { code: 'EJ44B-1470', name: 'Ijen Computer - Ijen - Malang', branch: 'East Java' },
    { code: 'EJ43C-1475', name: 'Kharisma Kencana - Cybermall - malang', branch: 'East Java' },
    { code: 'EJ44B-1427', name: 'Level 99 - Sutami - Malang', branch: 'East Java' },
    { code: 'EJ44B-1410', name: 'Lumajang Computer Center - Sujai - Lumajang', branch: 'East Java' },
    { code: 'EJ44B-1406', name: 'Sentracom - Sudirman - Banyuwangi', branch: 'East Java' }
  ];
  var AM_NAME = 'Victor Novan';

  var BRANDS = ['Asus', 'Acer', 'Lenovo', 'HP', 'MSI', 'Local Brand'];
  var SEGMENTS = {
    'Asus': ['Vivobook', 'Vivobook S', 'Zenbook', 'TUF', 'ROG', 'Pro Art', 'Flip', 'ACCY'],
    'Acer': ['Aspire', 'Swift', 'Nitro', 'Predator Helios'],
    'Lenovo': ['IdeaPad Slim 3', 'IdeaPad Slim 5', 'Yoga', 'LOQ', 'Legion'],
    'HP': ['14S', 'OmniBook', 'Omen', 'Victus'],
    'MSI': ['Modern', 'Gaming'],
    'Local Brand': ['Mainstream', 'Gaming']
  };
  var MAIN_CPU = ['Celeron', 'i3', 'i5', 'i7', 'R3', 'R5', 'R7', 'Athlon'];
  var CPUGPU = {
    'Asus|Vivobook': ['Celeron', 'i3', 'i5', 'i7', 'R3', 'R5', 'R7', 'Qualcomm', 'Athlon'],
    'Asus|Vivobook S': ['N/A'], 'Asus|Zenbook': ['N/A'],
    'Asus|TUF': ['3050', '4050', '5050', '5060', '5070'],
    'Asus|ROG': ['5050', '5060', '5070Ti', '5080', '5090'],
    'Asus|Pro Art': ['N/A'], 'Asus|Flip': ['N/A'], 'Asus|ACCY': ['N/A'],
    'Acer|Aspire': MAIN_CPU, 'Acer|Swift': ['N/A'],
    'Acer|Nitro': ['3050', '4050', '5050', '5060', '5070 & Above'],
    'Acer|Predator Helios': ['5050', '5060', '5070 & Above'],
    'Lenovo|IdeaPad Slim 3': MAIN_CPU, 'Lenovo|IdeaPad Slim 5': ['N/A'], 'Lenovo|Yoga': ['N/A'],
    'Lenovo|LOQ': ['3050', '4050', '5050', '5060'],
    'Lenovo|Legion': ['5050', '5060', '5070 & Above'],
    'HP|14S': ['Celeron', 'i3', 'i5', 'i7', 'R3', 'R5', 'Athlon'], 'HP|OmniBook': ['N/A'],
    'HP|Omen': ['3050', '4050', '5050', '5060'], 'HP|Victus': ['3050', '4050', '5050', '5060'],
    'MSI|Modern': ['N/A', 'R5', 'R7'],
    'MSI|Gaming': ['3050', '4050', '5050', '5060', '5070 & Above'],
    'Local Brand|Mainstream': ['Celeron', 'Athlon', 'i3', 'i5', 'i7', 'i9', 'R3', 'R5', 'R7', 'R9'],
    'Local Brand|Gaming': ['RTX3050', 'RTX4050', 'RTX5050', 'RTX5060', 'RTX5070', 'RTX5070Ti', 'RTX5080', 'RTX5090', 'Radeon']
  };
  // nama merek yang dikenal -> Brand di tabel (sisanya = Local Brand)
  var BIG = { ASUS: 'Asus', ROG: 'Asus', ACER: 'Acer', LENOVO: 'Lenovo', HP: 'HP', MSI: 'MSI' };
  var LOCAL_KNOWN = ['AXIOO', 'ADVAN', 'INFINIX', 'ZYREX', 'TECNO', 'HUAWEI', 'XIAOMI', 'REDMI', 'DELL', 'APPLE', 'MACBOOK',
    'SAMSUNG', 'CHUWI', 'ITEL', 'GIGABYTE', 'AVITA', 'EVERCOSS', 'LG', 'TOSHIBA', 'HONOR', 'MICROSOFT', 'SURFACE', 'POLYTRON', 'SPC'];

  /* ================= UTIL ================= */
  var MONTHS = { JAN: 1, JANUARI: 1, JANUARY: 1, FEB: 2, FEBRUARI: 2, FEBRUARY: 2, MAR: 3, MARET: 3, MARCH: 3, APR: 4, APRIL: 4,
    MEI: 5, MAY: 5, JUN: 6, JUNI: 6, JUNE: 6, JUL: 7, JULI: 7, JULY: 7, AGU: 8, AGS: 8, AGT: 8, AGUSTUS: 8, AUG: 8, AUGUST: 8,
    SEP: 9, SEPT: 9, SEPTEMBER: 9, OKT: 10, OKTOBER: 10, OCT: 10, OCTOBER: 10, NOV: 11, NOPEMBER: 11, NOVEMBER: 11, DES: 12, DESEMBER: 12, DEC: 12, DECEMBER: 12 };
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(y, m, d) { if (y < 100) y += 2000; if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return ''; return y + '-' + pad(m) + '-' + pad(d); }

  function parseDate(s) {
    var u = String(s || '').toUpperCase(), m;
    if ((m = u.match(/(\d{1,2})\s*[ \-\/.]?\s*([A-Z]{3,9})\s*[ \-\/.,]?\s*(\d{2,4})/)) && MONTHS[m[2]]) return iso(+m[3], MONTHS[m[2]], +m[1]);
    if ((m = u.match(/(\d{4})[\-\/.](\d{1,2})[\-\/.](\d{1,2})/))) return iso(+m[1], +m[2], +m[3]);
    if ((m = u.match(/(\d{1,2})[\-\/.](\d{1,2})[\-\/.](\d{2,4})/))) return iso(+m[3], +m[2], +m[1]);
    return '';
  }

  function clean(line) {
    return String(line).replace(/\t/g, ' ').replace(/[*_~`]/g, '').replace(/\s+/g, ' ').trim();
  }
  function stripBullet(s) { return s.replace(/^(\d{1,2}\s*[.)]\s+|[-•·>]\s*)/, '').trim(); }

  /* ---------- pembacaan spesifikasi dari teks ---------- */
  function readSpec(text) {
    var u = ' ' + String(text).toUpperCase().replace(/[_]/g, ' ') + ' ', r = {}, m;
    // prosesor
    if ((m = u.match(/CORE\s*ULTRA\s*([3579])|\bULTRA\s*([3579])\b|\bU([579])[\s-]\d{3}/))) {
      var un = m[1] || m[2] || m[3]; r.cpu = 'i' + un; r.cpuText = 'Intel Core Ultra ' + un; r.cpuNote = 'Core Ultra ' + un + ' dipetakan ke i' + un;
    } else if ((m = u.match(/\bCORE\s*I?\s*([3579])\b|\bI\s?([3579])\b|\bI([3579])[\s-]?\d{4,5}[A-Z]{0,2}\b/))) {
      var n = m[1] || m[2] || m[3]; r.cpu = 'i' + n;
      r.cpuText = /CORE\s*([3579])\b/.test(u) && !/CORE\s*I/.test(u) ? 'Intel Core ' + n : 'Intel Core i' + n;
      if (r.cpuText === 'Intel Core ' + n) r.cpuNote = 'Core ' + n + ' dipetakan ke i' + n;
      var g = u.match(/\bGEN\s?(\d{1,2})\b|\b(\d{1,2})(?:TH|ST|ND|RD)\s?GEN\b|\bI[3579]\s+G(1[0-4]|[89])\b|\bI[3579][\s-]?(?:(1[0-4])\d{2}|([89])\d{3})[A-Z]/);
      if (g) r.gen = g[1] || g[2] || g[3] || g[4] || g[5];
    } else if ((m = u.match(/\bRYZEN\s*(?:AI\s*)?([3579])\b|\bR([3579])\b|\bR([3579])[\s-]?\d{4}/))) {
      var rn = m[1] || m[2] || m[3]; r.cpu = 'R' + rn; r.cpuText = 'AMD Ryzen ' + rn;
    } else if (/CELERON|\bN4500\b|\bN4020\b|\bN4120\b|\bN5100\b|\bN4100\b/.test(u)) { r.cpu = 'Celeron'; m = u.match(/\b(N\d{4})\b/); r.cpuText = 'Intel Celeron' + (m ? ' ' + m[1] : ''); }
    else if (/ATHLON/.test(u)) { r.cpu = 'Athlon'; r.cpuText = 'AMD Athlon'; }
    else if (/SNAPDRAGON|QUALCOMM|X\s?ELITE|X\s?PLUS/.test(u)) { r.cpu = 'Qualcomm'; r.cpuText = 'Qualcomm Snapdragon'; }
    else if ((m = u.match(/\bC([3579])\b/))) { r.cpu = 'i' + m[1]; r.cpuText = 'Intel Core ' + m[1]; r.cpuNote = 'C' + m[1] + ' = Core ' + m[1] + ', dipetakan ke i' + m[1]; }
    else if (/PENTIUM/.test(u)) { m = u.match(/\b([NJ]\d{4})\b/); r.cpu = 'Celeron'; r.cpuText = 'Intel Pentium' + (/SILVER/.test(u) ? ' Silver' : '') + (m ? ' ' + m[1] : ''); r.cpuNote = 'Pentium tidak ada di daftar, dipetakan ke Celeron (kelas entry Intel)'; }
    else if ((m = u.match(/\b(N\d{3,4})\b/))) { r.cpu = 'Celeron'; r.cpuText = 'Intel ' + m[1]; r.cpuNote = 'Intel ' + m[1] + ' tidak ada di daftar, dipetakan ke Celeron (kelas entry Intel)'; }
    // GPU
    if ((m = u.match(/\b(?:RTX|GTX)\s?(\d{4})\s?(TI)?\b/)) || (m = u.match(/\b([2345]0[5-9]0)\s?(TI)?\b/))) {
      r.gpu = m[1] + (m[2] ? 'Ti' : '');
    } else if (/RADEON\s?RX|\bRX\s?\d{4}/.test(u)) r.gpu = 'Radeon';
    // RAM / storage
    if ((m = u.match(/\b(\d{1,2})\s*(?:GB)?\s*\/\s*(\d{3,4}|[12]\s?TB?)\s*(GB|TB)?\b/))) {
      r.ram = +m[1]; r.storage = /T/.test(m[2] + (m[3] || '')) ? parseInt(m[2], 10) + 'TB' : parseInt(m[2], 10) + 'GB';
    } else {
      if ((m = u.match(/\b(?:RAM\s*)?(\d{1,2})\s*GB\b(?!\s*(?:SSD|HDD|EMMC))/))) r.ram = +m[1];
      if ((m = u.match(/\b(\d{3,4})\s*GB\s*(?:SSD|HDD|EMMC)?|\b([12])\s*TB\b/))) r.storage = m[1] ? m[1] + 'GB' : m[2] + 'TB';
    }
    // kode model pabrikan (mis. A1404VA, FX507ZC4, AN15-51, 14S-DQ5122TU, 83E5)
    if ((m = u.match(/\b([A-Z]{1,3}\d{3,4}[A-Z]{0,4}\d?(?:-[A-Z0-9]{2,})?|[A-Z]{2,3}\d{2}-\d{2}[A-Z]?|\d{2}[A-Z]{3}\d{1,2})\b/)) && !/^(RTX|GTX|GEN|DDR|LPDDR|SSD)/.test(m[1]) && !/^[GIRNU]\d{1,4}$/.test(m[1]) &&
      !/^(RTX)?\d{4}$/.test(m[1])) r.code = m[1];
    return r;
  }

  /* ---------- tebak segmen per brand ---------- */
  function guessSegment(brand, text, spec) {
    brand = pusatBrand(brand);
    var u = ' ' + String(text).toUpperCase() + ' ';
    if (brand === 'Asus') {
      if (/MOUSE|\bTAS\b|\bBAG\b|BACKPACK|RANSEL|SLEEVE|KEYBOARD|HEADSET|EARPHONE|CHARGER|ADAPTOR|ADAPTER|MOUSEPAD|\bPAD\b|AKSESORIS|ACCY|ACCESSOR|KERIS|GLADIUS|HARPE|CETRA|CHAKRAM|MARSHMALLOW|STYLUS|\bPEN\b|HUB|DOCK/.test(u)) return 'ACCY';
      if (/\bROG\b|STRIX|ZEPHYRUS|SCAR|\bG[AUVX]?\d{3,4}[A-Z]/.test(u)) return 'ROG';
      if (/\bTUF\b|\bF[AX]\d{3}/.test(u)) return 'TUF';
      if (/PRO\s?ART|\bH\d{4}/.test(u)) return 'Pro Art';
      if (/ZENBOOK|\bU[XM]\d{4}/.test(u)) return 'Zenbook';
      if (/FLIP|\bTP\d{4}/.test(u)) return 'Flip';
      if (/VIVOBOOK\s?S\b|VIVOBOOK\s?S\s?1[3-6]|\bS\d{4}[A-Z]/.test(u)) return 'Vivobook S';
      if (/VIVO|\b[AXMEK]\d{4}[A-Z]/.test(u)) return 'Vivobook';
      return '';
    }
    if (brand === 'Acer') {
      if (/NITRO|\bANV?\d{2}/.test(u)) return 'Nitro';
      if (/PREDATOR|HELIOS|\bPH[NT]?\d{2}/.test(u)) return 'Predator Helios';
      if (/SWIFT|\bSF[GX]?\d{2}/.test(u)) return 'Swift';
      if (/ASPIRE|\bA[0-9]{3}-|\bAL\d{2}|\bA\d\s?\d{2}-/.test(u)) return 'Aspire';
      return '';
    }
    if (brand === 'Lenovo') {
      if (/\bLOQ\b/.test(u)) return 'LOQ';
      if (/LEGION/.test(u)) return 'Legion';
      if (/YOGA/.test(u)) return 'Yoga';
      if (/SLIM\s?5|IDEAPAD\s?5|\bIP\s?5\b/.test(u)) return 'IdeaPad Slim 5';
      if (/SLIM\s?3|IDEAPAD\s?3|\bIP\s?3\b/.test(u)) return 'IdeaPad Slim 3';
      return '';
    }
    if (brand === 'HP') {
      if (/OMEN/.test(u)) return 'Omen';
      if (/VICTUS/.test(u)) return 'Victus';
      if (/OMNIBOOK/.test(u)) return 'OmniBook';
      if (/\b1[45]S\b|\b1[45]S-|\b1[45]-[A-Z]{2}\d{4}/.test(u)) return '14S';   // HP 14-ep/em (penerus 14s) ikut 14S
      return '';
    }
    if (brand === 'MSI') {
      if (/MODERN/.test(u)) return 'Modern';
      if (spec.gpu || /KATANA|CYBORG|THIN|BRAVO|SWORD|STEALTH|RAIDER|VECTOR|CROSSHAIR|PULSE|TITAN|\bGF\s?\d{2}/.test(u)) return 'Gaming';
      return '';
    }
    // Local Brand
    return spec.gpu && spec.gpu !== '' ? 'Gaming' : 'Mainstream';
  }

  function pickCpuGpu(brand, segment, spec) {
    brand = pusatBrand(brand);
    var list = CPUGPU[brand + '|' + segment];
    if (!list) return '';
    if (list.length === 1 && list[0] === 'N/A') return 'N/A';
    var gaming = /^(RTX)?\d{4}|Radeon/.test(list[0]);
    if (gaming) {
      if (!spec.gpu) return '';
      var g = spec.gpu, cand = list.indexOf('RTX3050') >= 0 && g !== 'Radeon' ? 'RTX' + g : g;
      if (list.indexOf(cand) >= 0) return cand;
      var num = parseInt(g, 10);
      if (num >= 5070 && list.indexOf('5070 & Above') >= 0) return '5070 & Above';
      return '';
    }
    return spec.cpu && list.indexOf(spec.cpu) >= 0 ? spec.cpu : (list.indexOf('N/A') >= 0 ? 'N/A' : '');
  }

  function brandOf(word) {
    var w = String(word).toUpperCase().replace(/[^A-Z]/g, '');
    if (BIG[w]) return BIG[w];
    // merek lokal tetap pakai namanya sendiri (Axioo, Advan, Infinix, SPC ...)
    return w.length <= 3 ? w : w.charAt(0) + w.slice(1).toLowerCase();
  }
  // format pusat: selain 5 merek besar digabung jadi "Local Brand"
  var BIG5 = ['Asus', 'Acer', 'Lenovo', 'HP', 'MSI'];
  function pusatBrand(b) { return BIG5.indexOf(b) >= 0 ? b : 'Local Brand'; }
  function segmentsOf(b) { return SEGMENTS[pusatBrand(b)] || []; }
  function cpuGpuOf(b, seg) { return CPUGPU[pusatBrand(b) + '|' + seg] || []; }
  var LOCAL_NAMES = LOCAL_KNOWN.filter(function (x) { return ['MACBOOK', 'REDMI', 'SURFACE'].indexOf(x) < 0; }).map(brandOf);

  /* ---------- Remarks ---------- */
  function buildRemarks(brandRaw, model, spec, brand, segment) {
    var B = String(brandRaw || '').toUpperCase();
    var base = (model.toUpperCase().indexOf(B) === 0 || (B === 'ASUS' && /^ROG\b/i.test(model)) ? model : (B + ' ' + model)).trim();
    if (segment === 'ACCY') return { text: base, flag: false, full: true };
    if (!model) return { text: (brandRaw ? brandRaw.toUpperCase() + ' - ' : '') + 'Tipe tidak disebutkan di laporan. ⚠ Spesifikasi kurang lengkap, tidak bisa memberikan spesifikasi lengkap', flag: true, full: false };
    var parts = [], tipe = typeName(model);
    if (tipe && tipe.toUpperCase() !== model.toUpperCase()) parts.push('Tipe ' + tipe);
    if (spec.fromDict) {
      var d = spec.fromDict;
      var dp = ['CPU ' + (d.cpuText || '-'), ('GPU ' + (d.gpuType === 'dedicated' ? 'dedicated ' : 'integrated ') + (d.gpuText || '')).trim()];
      if (spec.ram) dp.push('RAM ' + spec.ram + 'GB'); if (spec.storage) dp.push('SSD ' + spec.storage);
      if (spec.cpuNote) dp.push('catatan: ' + spec.cpuNote);
      if (d.note) dp.push('catatan: ' + d.note);
      return { text: base + ' | Dicek dari ' + (d.source || 'kamus tipe') + ': ' + dp.join(', '), flag: false, full: true };
    }
    if (spec.cpuText) parts.push('CPU ' + spec.cpuText + (spec.gen ? ' Gen ' + spec.gen : ''));
    if (spec.gpu) parts.push('GPU ' + (spec.gpu === 'Radeon' ? 'Radeon' : 'RTX ' + spec.gpu));
    if (spec.ram) parts.push('RAM ' + spec.ram + 'GB');
    if (spec.storage) parts.push('SSD ' + spec.storage);
    if (spec.code) parts.push('kode ' + spec.code);
    if (spec.cpuNote) parts.push('catatan: ' + spec.cpuNote);
    var missing = [];
    if (!spec.cpuText) missing.push('prosesor');
    if (!spec.ram) missing.push('RAM');
    if (!spec.storage) missing.push('storage');
    // lengkap = ada kode model pabrikan, atau prosesor+RAM+storage tertulis
    var full = !!spec.code || missing.length === 0;
    var text = base + (parts.length ? ' | Terbaca: ' + parts.join(', ') : '');
    if (!full) text += ' | ⚠ Spesifikasi kurang lengkap (' + missing.join(', ') + ' tidak disebutkan), tidak bisa memberikan spesifikasi lengkap';
    return { text: text, flag: !full, full: full };
  }

  /* ---------- kamus tipe: tipe tanpa spesifikasi -> CPU/GPU yang sudah dicek ---------- */
  // gpuType: integrated -> isi CPU; dedicated -> isi GPU. Tambahan dari user/Gemini disimpan di app (localStorage).
  var TYPE_SEED = {
    'AXIOO|HYPEP2': { model: 'Axioo Hype P2', cpuText: 'Intel Pentium Silver N5000', gpuType: 'integrated', gpuText: 'Intel UHD Graphics 605',
      spec: 'Axioo Hype P2 | Intel Pentium Silver N5000 | GPU integrated Intel UHD Graphics 605 | Layar 14" FHD IPS | Sumber: selular.id (Nov 2026)', source: 'selular.id' },
    'LENOVO|SLIM3BWID': { model: 'Lenovo IdeaPad Slim 3 14IRH10 (BWID)', segment: 'IdeaPad Slim 3', cpuText: 'Intel Core i5-13420H', gpuType: 'integrated', gpuText: 'Intel UHD Graphics',
      spec: 'Lenovo IdeaPad Slim 3 14IRH10 BWID | Intel Core i5-13420H | RAM 8GB | SSD 512GB | GPU integrated Intel UHD | 14" WUXGA IPS, keyboard backlit | Sumber: blibli.com (listing BYID/BWID)', source: 'blibli.com' },
    'LENOVO|YOGASLIM714ILL11': { model: 'Lenovo Yoga Slim 7 14ILL11', segment: 'Yoga', cpuText: 'Intel Core Ultra Series 2 (Lunar Lake), varian 1PID belum pasti', gpuType: 'integrated', gpuText: 'Intel Arc 140V',
      spec: 'Lenovo Yoga Slim 7 14ILL11 | Intel Core Ultra 5/7 Series 2 (Lunar Lake), varian 1PID belum bisa dipastikan | GPU integrated Intel Arc 140V | 14" 2.8K 120Hz | Sumber: psref.lenovo.com', source: 'psref.lenovo.com' },
    'HP|EP0321TU': { model: 'HP Laptop 14-ep0321TU (BD0Y7PA)', segment: '14S', cpuText: 'Intel Core i3-1315U', gpuType: 'integrated', gpuText: 'Intel UHD Graphics', note: 'seri HP 14-ep dimasukkan ke segmen 14S',
      spec: 'HP Laptop 14-ep0321TU (BD0Y7PA) | Intel Core i3-1315U | RAM 4GB DDR4 | SSD 512GB | GPU integrated Intel UHD | 14" FHD | Sumber: hp.com/id-id', source: 'hp.com/id-id' },
    'HP|EM0530AU': { model: 'HP Laptop 14-em0530AU (BD0Y1PA)', segment: '14S', cpuText: 'AMD Ryzen 5', gpuType: 'integrated', gpuText: 'AMD Radeon Graphics', note: 'seri HP 14-em dimasukkan ke segmen 14S',
      spec: 'HP Laptop 14-em0530AU (BD0Y1PA) | AMD Ryzen 5 (seri pastinya tidak tercantum) | RAM 8GB DDR4 | SSD 512GB | GPU integrated AMD Radeon | 14" FHD | Sumber: hp.com/id-en', source: 'hp.com/id-en' }
  };
  function normKey(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function typeName(model) {
    return String(model || '').split(/\s+(?=(?:CORE\s|RYZEN|CELERON|PENTIUM|ATHLON|INTEL|AMD|[IRC][3579]\b|[IR][3579][\s-]?\d{4}|N\d{3,4}\b|RTX|GTX|\d{1,2}\s*(?:GB)?\s*\/\s*\d|\d{1,2}\s*GB))/i)[0].trim();
  }
  function findType(brandRaw, model, dict) {
    var b = normKey(brandRaw), t = normKey(typeName(model)), best = null, bestLen = 0;
    [TYPE_SEED, dict || {}].forEach(function (src) {
      Object.keys(src).forEach(function (k) {
        var p = k.split('|');
        if (p[0] !== b || !p[1]) return;
        // cocok jika sama, diawali kunci, atau (kunci >= 6 huruf) terkandung: "14-EP0321TU", "IdeaPad Slim 3 BWID"
        if ((t === p[1] || t.indexOf(p[1]) === 0 || (p[1].length >= 6 && t.indexOf(p[1]) >= 0)) && p[1].length >= bestLen) { best = src[k]; bestLen = p[1].length; }
      });
    });
    return best;
  }
  function typeKey(brandRaw, model) { return normKey(brandRaw) + '|' + normKey(typeName(model)); }

  /* hasil cek (kamus/Gemini) -> spec yang dipakai untuk CPU/GPU */
  function specFromInfo(info) {
    var s = {};
    if (info.gpuType === 'dedicated') { var g = readSpec(info.gpuText || ''); s.gpu = g.gpu || (/RADEON/i.test(info.gpuText) ? 'Radeon' : ''); }
    var c = readSpec(info.cpuText || ''); s.cpu = c.cpu; s.cpuNote = c.cpuNote;
    return s;
  }
  function applyInfo(row, info) {
    var s = specFromInfo(info);
    if (pusatBrand(row.brand) === 'Local Brand') row.segment = info.gpuType === 'dedicated' ? 'Gaming' : 'Mainstream';
    else if (!row.segment) row.segment = guessSegment(row.brand, row.src + ' ' + (info.model || ''), { gpu: s.gpu });
    var spec = info.gpuType === 'dedicated' ? { gpu: s.gpu } : { cpu: s.cpu };
    var cg = pickCpuGpu(row.brand, row.segment, spec);
    if (cg) row.cpugpu = cg;
    return row;
  }

  /* ---------- ASUS: cek tipe di data Katalog Pricelist AP (asus-db.js) ---------- */
  // item = [model, series, cpu, gpu, ram, ssd, layar, kategori N/R/A]
  function nrm(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function asusIntegrated(g) { return !g || /^(UMA|INTEL|IRIS|RADEON(?!\s?RX))/i.test(String(g).trim()); }
  function asusSegment(it) {
    var t = (it[1] + ' ' + it[0]).toUpperCase();
    if (it[7] === 'A') return { seg: 'ACCY' };
    if (/FLIP/.test(t)) return { seg: 'Flip' };
    if (/\bROG\b|ZEPHYRUS|STRIX|\bALLY\b/.test(t)) return { seg: 'ROG' };
    if (/\bTUF\b/.test(t)) return { seg: 'TUF' };
    if (/PRO\s?ART/.test(t) || (/CREATOR/.test(t) && /^(H\d{4}|PX|PZ|P\d)/.test(it[0]))) return { seg: 'Pro Art' };
    if (/ZENBOOK/.test(t)) return { seg: 'Zenbook' };
    if (/VIVOBOOK PRO|ASUS GAMING|CREATOR/.test(t)) return { seg: '', note: 'seri "' + it[1] + '" tidak ada di daftar segmen, pilih manual' };
    if (/VIVOBOOK\s?S(\s|\d|$)/.test(t)) return { seg: 'Vivobook S' };
    var g = guessSegment('Asus', it[0] + ' ' + it[1], {});
    return g ? { seg: g } : { seg: '', note: 'seri "' + it[1] + '" belum dikenali, pilih segmen manual' };
  }
  function asusCalc(it) {
    var sg = asusSegment(it), integ = asusIntegrated(it[3]);
    var sp = readSpec(it[2] + ' ' + it[1]);
    var gpu = integ ? '' : (readSpec(it[3]).gpu || (/RX\s?\d{4}/i.test(it[3]) ? 'Radeon' : ''));
    var cg = sg.seg ? pickCpuGpu('Asus', sg.seg, { cpu: sp.cpu, gpu: gpu }) : '';
    var note = sg.note || '';
    if (sg.seg && !cg) note = (integ ? 'CPU ' + it[2] : 'GPU ' + it[3]) + ' tidak ada di daftar CPU/GPU ' + sg.seg + ', pilih manual';
    return { seg: sg.seg, cg: cg, note: note, cpuNote: sp.cpuNote };
  }
  function asusSpecLine(it) {
    return 'ASUS ' + it[1] + ' ' + it[0] + ' | ' + it[2] + ' | GPU ' + (asusIntegrated(it[3]) ? 'integrated' + (/UMA/i.test(it[3]) ? '' : ' ' + it[3]) : it[3]) +
      (it[4] ? ' | RAM ' + it[4] + 'GB' : '') + (it[5] ? ' | SSD ' + it[5] + 'GB' : '') + (it[6] ? ' | ' + it[6] : '') + ' | Sumber: Pricelist AP';
  }
  function asusMatch(text, spec) {
    var DB = global.SO_ASUS_DB;
    if (!DB || !DB.items) return null;
    if (!DB._idx) DB._idx = DB.items.map(function (it) { return { it: it, full: nrm(it[0]), base: nrm(it[0].split(/[-\s\/]/)[0]) }; });
    var tn = nrm(text), toks = String(text).toUpperCase().split(/[^A-Z0-9]+/).filter(function (t) { return t.length >= 5 && /\d/.test(t) && /[A-Z]/.test(t); });
    // 1) kode lengkap, mis. E1404FA-FHD321
    var full = DB._idx.filter(function (x) { return x.full.length >= 8 && x.full !== x.base && tn.indexOf(x.full) >= 0; });
    if (full.length) { full.sort(function (a, b) { return b.full.length - a.full.length; }); return { items: [full[0].it], exact: true, key: full[0].it[0] }; }
    // 2) kode dasar, mis. A1404VA / FX507ZC4 / MW103 (atau awalannya, mis. A1404)
    var same = DB._idx.filter(function (x) { return toks.indexOf(x.base) >= 0; });
    var cand = same.length ? same : DB._idx.filter(function (x) { return toks.some(function (t) { return x.base.indexOf(t) === 0; }); });
    if (!cand.length) return null;
    var key = same.length ? same[0].base : toks.filter(function (t) { return cand[0].base.indexOf(t) === 0; })[0];
    var list = cand.map(function (x) { return x.it; });
    // persempit dengan spesifikasi yang tertulis di laporan (kalau ada)
    function narrow(fn) { var f = list.filter(fn); if (f.length) list = f; }
    if (spec.cpu) narrow(function (it) { return readSpec(it[2] + ' ' + it[1]).cpu === spec.cpu; });
    if (spec.gpu) narrow(function (it) { return readSpec(it[3]).gpu === spec.gpu; });
    if (spec.ram) narrow(function (it) { return +it[4] === spec.ram; });
    if (spec.storage) narrow(function (it) { return it[5] + 'GB' === spec.storage || (it[5] >= 1000 && Math.round(it[5] / 1000) + 'TB' === spec.storage); });
    return { items: list, exact: list.length === 1, key: key };
  }
  function uniq(a) { var o = []; a.forEach(function (x) { if (x !== '' && x != null && o.indexOf(x) < 0) o.push(x); }); return o; }
  function asusRow(brandRaw, model, qty, spec, am) {
    var calcs = am.items.map(asusCalc), segs = uniq(calcs.map(function (c) { return c.seg; })), cgs = uniq(calcs.map(function (c) { return c.cg; }));
    var seg = segs.length === 1 && calcs.every(function (c) { return c.seg; }) ? segs[0] : '';
    var cg = seg && cgs.length === 1 && calcs.every(function (c) { return c.cg; }) ? cgs[0] : '';
    var base = buildRemarks(brandRaw, model, {}, 'Asus', 'ACCY').text;
    var n = am.items.length, it0 = am.items[0], notes = uniq(calcs.map(function (c) { return c.note; }).concat(calcs.map(function (c) { return c.cpuNote; })));
    var rem = base + ' | Cocok Pricelist AP: ' + (n === 1 ? it0[0] + ' (' + it0[1] + ')' : n + ' varian ' + am.key);
    if (n > 1 && (!seg || !cg)) notes.unshift('varian berbeda segmen/CPU/GPU, pilih manual');
    if (notes.length) rem += ' | catatan: ' + notes.join('; ');
    var r2 = it0[7] === 'A' ? 'ASUS ' + it0[1] + ': ' + am.items.slice(0, 6).map(function (it) { return it[0]; }).join(', ') + (n > 6 ? ', …' : '') + ' | Sumber: Pricelist AP'
      : n === 1 ? asusSpecLine(it0) : 'Pricelist AP: ' + n + ' varian ' + am.key + ' (' + am.items.slice(0, 4).map(function (it) { return it[0]; }).join(', ') + (n > 4 ? ', …' : '') + ')' +
      ' | CPU: ' + uniq(am.items.map(function (it) { return it[2]; })).join(' / ') + ' | GPU: ' + uniq(am.items.map(function (it) { return asusIntegrated(it[3]) ? 'integrated' : it[3]; })).join(' / ') +
      ' | RAM: ' + uniq(am.items.map(function (it) { return it[4] && it[4] + 'GB'; })).join(' / ') + ' | SSD: ' + uniq(am.items.map(function (it) { return it[5] && it[5] + 'GB'; })).join(' / ');
    return { brand: 'Asus', segment: seg, cpugpu: cg, qty: qty, remarks: rem, remarks2: r2, flag: false, full: true, src: (brandRaw + ' ' + model).trim(),
      brandRaw: brandRaw, model: model, needsLookup: false, fromDict: false, fromCatalog: true };
  }

  /* ---------- semua merek: cek tipe di Pricelist ELS (els-db.js) ---------- */
  // item = [brand, tipe lengkap, spesifikasi, cpu singkat]
  var ALIAS = { IDEAPAD: 'IP', VB: 'VIVOBOOK', ZB: 'ZENBOOK' };
  // kata tipe harus muncul utuh: "2" tidak cocok ke "20"/"128GB"; "HYPE3" cocok ke "Hype 3"
  function tokRe(t) {
    var p = t.replace(/([A-Z])(?=\d)/g, '$1[^A-Z0-9]*').replace(/(\d)(?=[A-Z])/g, '$1[^A-Z0-9]*');
    return new RegExp('(^|[^A-Z0-9])' + p + (/\d$/.test(t) ? '(?![0-9])' : '(?![A-Z])'));
  }
  function elsMatch(brandRaw, model, spec) {
    var DB = global.SO_ELS_DB;
    if (!DB || !DB.items || !model) return null;
    var b = brandOf(brandRaw);
    var toks = typeName(model).toUpperCase().split(/[^A-Z0-9]+/).filter(function (t) { return t && ['LAPTOP', 'NOTEBOOK', 'NB'].indexOf(t) < 0 && t !== nrm(brandRaw); })
      .map(function (t) { return ALIAS[t] || t; });
    // minimal satu kata yang khas (>= 3 huruf/angka dan ada hurufnya)
    if (!toks.some(function (t) { return t.length >= 3 && /[A-Z]/.test(t); })) return null;
    // utamakan urutan kata yang sama persis ("HYPE 2" bukan "HYPE 5 X5-2"), baru kata-kata terpisah
    var phrase = new RegExp(tokRe(toks.join('\u0001')).source.split('\u0001').join('[^A-Z0-9]*'));
    var res = toks.map(tokRe);
    var mine = DB.items.filter(function (it) { return brandOf(it[0]) === b; });
    var hayOf = function (it) { return it[1].toUpperCase().replace(/IDEAPAD/g, 'IP'); };
    var list = mine.filter(function (it) { return phrase.test(hayOf(it)); });
    if (!list.length) list = mine.filter(function (it) { var h = hayOf(it); return res.every(function (re) { return re.test(h); }); });
    if (!list.length) return null;
    function narrow(fn) { var f = list.filter(fn); if (f.length) list = f; }
    var specOf = function (it) { return readSpec(it[3] + ' ' + it[2]); };
    if (spec.cpu) narrow(function (it) { return specOf(it).cpu === spec.cpu; });
    if (spec.gpu) narrow(function (it) { return specOf(it).gpu === spec.gpu || readSpec(it[1]).gpu === spec.gpu; });
    if (spec.ram) narrow(function (it) { return specOf(it).ram === spec.ram || new RegExp('\\(' + spec.ram + '/').test(it[1]); });
    if (spec.storage) narrow(function (it) { return it[1].replace(/\s/g, '').toUpperCase().indexOf('/' + spec.storage) >= 0; });
    var infos = list.map(function (it) {
      var g = readSpec(it[1] + ' ' + it[2]).gpu;
      return { model: brandOf(it[0]) + ' ' + it[1].split(/\s\(/)[0], cpuText: (it[2].split('|')[0] || it[3]).replace(/\s*\(.*$/, '').trim(),
        gpuType: g ? 'dedicated' : 'integrated', gpuText: g ? (g === 'Radeon' ? 'Radeon' : 'RTX ' + g) : '',
        spec: it[0] + ' ' + it[1] + ' | ' + it[2] + ' | Sumber: Pricelist ELS ' + DB.date, source: 'Pricelist ELS ' + DB.date };
    });
    var keys = uniq(infos.map(function (x) { var s = specFromInfo(x); return x.gpuType + ':' + (x.gpuType === 'dedicated' ? s.gpu : s.cpu); }));
    if (keys.length === 1 && keys[0].split(':')[1]) {
      var info = infos[0];
      if (infos.length > 1) {
        info = Object.assign({}, info, { note: infos.length + ' varian di ELS, CPU/GPU sama' });
        info.spec = 'Pricelist ELS ' + DB.date + ': ' + infos.length + ' varian (' + list.slice(0, 3).map(function (it) { return it[1]; }).join(' ; ') + (list.length > 3 ? ' ; …' : '') + ')';
      }
      return { info: info };
    }
    var lbl = function (it) { var g = readSpec(it[1] + ' ' + it[2]).gpu; return it[3] + (g ? ' + ' + (g === 'Radeon' ? 'Radeon' : 'RTX ' + g) : ''); };
    return { note: 'Pricelist ELS: ' + list.length + ' varian dengan CPU/GPU berbeda (' + uniq(list.map(lbl)).join(' / ') + '), pilih manual',
      spec: 'Pricelist ELS ' + DB.date + ': ' + list.slice(0, 4).map(function (it) { return it[1] + ' [' + it[3] + ']'; }).join(' ; ') + (list.length > 4 ? ' ; …' : '') };
  }

  function makeRow(brandRaw, model, qty, dict) {
    var brand = brandOf(brandRaw);
    if (brandRaw === 'ASUS') brand = 'Asus';
    var spec = readSpec(brandRaw + ' ' + model);
    if (brand === 'Asus' && model) { var am = asusMatch(model, spec); if (am) return asusRow(brandRaw, model, qty, spec, am); }
    var info = !spec.cpu && !spec.gpu && model ? findType(brandRaw, model, dict) : null;
    // belum ada di kamus -> cari di Pricelist ELS
    var elsR2 = '', elsNote = '';
    if (!info && model) {
      var els = elsMatch(brandRaw, model, spec);
      if (els && els.info) {
        if (!spec.cpu && !spec.gpu) info = els.info;
        else {
          // CPU sudah tertulis tapi GPU belum (atau sebaliknya): lengkapi dari ELS
          elsR2 = els.info.spec;
          var se = specFromInfo(els.info);
          if (els.info.gpuType === 'dedicated' && !spec.gpu && se.gpu) { spec.gpu = se.gpu; elsNote = 'GPU ' + els.info.gpuText + ' dari Pricelist ELS'; }
        }
      }
      else if (els) { elsNote = els.note; elsR2 = els.spec; }
    }
    if (info) {
      var s2 = specFromInfo(info);
      spec.fromDict = info; spec.cpuNote = s2.cpuNote;
      if (info.gpuType === 'dedicated') spec.gpu = s2.gpu; else spec.cpu = s2.cpu;
    }
    var seg = guessSegment(brand, brandRaw + ' ' + model + (info && info.model ? ' ' + info.model : ''), spec);
    if (info && info.segment && segmentsOf(brand).indexOf(info.segment) >= 0 && (!seg || pusatBrand(brand) !== 'Local Brand')) seg = info.segment;
    var cg = pickCpuGpu(brand, seg, spec);
    var rem = buildRemarks(brandRaw, model, spec, brand, seg);
    if (elsNote) rem.text += ' | catatan: ' + elsNote;
    return { brand: brand, segment: seg, cpugpu: cg, qty: qty, remarks: rem.text, remarks2: info && info.spec ? info.spec : elsR2, flag: rem.flag, full: rem.full,
      src: (brandRaw + ' ' + model).trim(), brandRaw: brandRaw, model: model, needsLookup: !!model && !info && !spec.cpu && !spec.gpu && seg !== 'ACCY' && cg !== 'N/A', fromDict: !!info };
  }

  /* ---------- qty di akhir baris model ---------- */
  function splitQty(s) {
    var m = s.match(/^(.*?)\s*(?:[=:]|(?:^|\s)x|\bqty)\s*(\d{1,3})\s*(?:unit|pcs|u)?\s*$/i) ||
      s.match(/^(.*?)\s+(\d{1,3})\s*(?:unit|pcs)\s*$/i) || s.match(/^(.*?)\s*\((\d{1,3})\s*(?:unit|pcs)?\)\s*$/i) ||
      s.match(/^(\d{1,3})\s*(?:unit|pcs|x)\s+(.*)$/i);
    if (!m) return { model: s, qty: null };
    if (/^\d/.test(m[1]) && m[2] && !/^\d/.test(m[2]) && /^(\d{1,3})\s*(?:unit|pcs|x)\s/i.test(s)) return { model: m[2].trim(), qty: +m[1] };
    return { model: m[1].trim(), qty: +m[2] };
  }

  /* ================= PENGURAI LAPORAN ================= */
  function parseReport(text) {
    var lines = String(text || '').split(/\r?\n/).map(clean);
    var out = { date: '', target: {}, achieve: {}, asus: [], comp: [], declaredComp: {}, totalUnit: null, warnings: [] };
    var section = '', curBrand = null;

    function knownBrandName(name) {
      var w = name.toUpperCase().replace(/[^A-Z ]/g, '').trim();
      return BIG[w.replace(/ /g, '')] || LOCAL_KNOWN.indexOf(w.replace(/ /g, '')) >= 0;
    }

    lines.forEach(function (ln) {
      if (!ln) return;
      var u = ln.toUpperCase(), m;
      if (!out.date && /^(TGL|TANGGAL|DATE|HARI)/.test(u)) { out.date = parseDate(ln); return; }
      if (/^TARGET\s+(UNIT|ACC)/.test(u)) { m = ln.match(/:\s*(\d+)/); out.target[/ACC/.test(u) ? 'accy' : 'unit'] = m ? +m[1] : null; return; }
      if (/^PENCAPAIAN\s+(UNIT|ACC)|^ACH/.test(u)) { m = ln.match(/:\s*(\d+)/); out.achieve[/ACC/.test(u) ? 'accy' : 'unit'] = m ? +m[1] : null; return; }
      if (/^SELL\s?OUT\s+(OFFLINE\s+)?COMPET|^COMPETITOR|^KOMPETITOR/.test(u)) { section = 'comp'; curBrand = null; return; }
      if (/^SELL\s?OUT\b/.test(u)) { section = 'asus'; return; }
      if (/^TOTAL\s+UNIT/.test(u)) { m = ln.match(/:\s*(\d+)/); out.totalUnit = m ? +m[1] : null; if (section === 'asus') section = 'after'; return; }
      if (!out.date && (m = parseDate(ln)) && section === '') { out.date = m; return; }

      if (section === 'asus') {
        if (/^(NO\s*SALE|NIHIL|KOSONG|TIDAK ADA|-+|0)$/.test(u)) return;
        var item = stripBullet(ln), q = splitQty(item);
        out.asus.push({ raw: ln, model: q.model, qty: q.qty == null ? 1 : q.qty, qtyGuessed: q.qty == null });
        return;
      }
      if (section === 'comp') {
        // baris brand: "Lenovo :0", "AXIOO :1 HYPE P2", "Acer 2"
        m = ln.match(/^([A-Za-z][A-Za-z .&-]{0,20}?)\s*[:=]\s*(\d{1,3})\b\s*(.*)$/) ||
          (knownBrandName((ln.match(/^([A-Za-z]+)/) || [])[1] || '') ? ln.match(/^([A-Za-z]+)\s+(\d{1,3})\s*(?:unit|pcs)?\s*$/i) : null);
        if (m && (knownBrandName(m[1]) || /[:=]/.test(ln.slice(0, m[1].length + 4)))) {
          curBrand = { name: m[1].trim().toUpperCase(), qty: +m[2], models: [] };
          out.comp.push(curBrand);
          out.declaredComp[curBrand.name] = (out.declaredComp[curBrand.name] || 0) + curBrand.qty;
          if (m[3] && m[3].trim()) curBrand.models.push(m[3].trim());
          return;
        }
        if (curBrand) { curBrand.models.push(stripBullet(ln)); return; }
        out.warnings.push('Baris tidak dikenali di bagian kompetitor: "' + ln + '"');
      }
    });
    return out;
  }

  /* hasil pengurai -> baris tabel */
  function toRows(parsed, dict) {
    var rows = [], warns = parsed.warnings.slice();
    parsed.asus.forEach(function (it) {
      var r = makeRow('ASUS', it.model.replace(/^ASUS\s+/i, ''), it.qty);
      if (it.qtyGuessed) r.note = 'Qty tidak tertulis, dianggap 1';
      rows.push(r);
    });
    parsed.comp.forEach(function (b) {
      if (!b.qty && !b.models.length) return;
      if (!b.qty && b.models.length) { warns.push(b.name + ' qty 0 tapi ada tipe tertulis: ' + b.models.join('; ') + ' (dilewati)'); return; }
      // "hype3 i3(2), hype2 n4500, hype5 i5(2)" -> 3 tipe; koma di dalam spesifikasi (mis. "i5, 8/512") tidak dipecah
      var pieces = [];
      b.models.forEach(function (x) {
        var parts = x.split(/\s*[,;]\s*/).filter(Boolean);
        var isType = function (p) { return /^[A-Za-z]/.test(p) && !/^(RTX|GTX|RAM|SSD|HDD|DDR|GEN|CORE|RYZEN|INTEL|AMD|[IRC][3579]\b|N\d{3,4}\b)/i.test(p); };
        if (parts.length > 1 && parts.every(isType)) pieces = pieces.concat(parts); else pieces.push(x);
      });
      var items = pieces.map(function (x) { var q = splitQty(x); return { model: q.model, qty: q.qty }; });
      if (!items.length) { rows.push(makeRow(b.name, '', b.qty, dict)); return; }
      if (items.length === 1 && items[0].qty == null) items[0].qty = b.qty;
      items.forEach(function (it) { if (it.qty == null) it.qty = 1; });
      var sum = items.reduce(function (a, x) { return a + x.qty; }, 0);
      items.forEach(function (it) { rows.push(makeRow(b.name, it.model, it.qty, dict)); });
      if (sum !== b.qty) warns.push(b.name + ': laporan menulis ' + b.qty + ' unit, tapi tipe yang tertulis berjumlah ' + sum + '. Cek qty per baris.');
    });
    var asusSum = rows.filter(function (r) { return r.brand === 'Asus' && r.segment !== 'ACCY'; }).reduce(function (a, x) { return a + x.qty; }, 0);
    if (parsed.totalUnit != null && parsed.totalUnit !== asusSum) warns.push('Total Unit di laporan ' + parsed.totalUnit + ', unit ASUS (tanpa ACCY) terbaca ' + asusSum + '.');
    return { rows: rows, warnings: warns };
  }

  function excelSerial(isoDate) {
    var p = String(isoDate).split('-');
    if (p.length !== 3) return isoDate;
    return (Date.UTC(+p[0], +p[1] - 1, +p[2]) - Date.UTC(1899, 11, 30)) / 86400000;
  }

  var SELLOUT_COLS = ['Date', 'Store Code', 'FS Name', 'Branch', 'Brand', 'Segment', 'CPU/GPU', 'Sellout Qty', 'AM Name', 'Remarks', 'Remarks 2'];
  var INVENTORY_COLS = ['Count Date', 'Store Code', 'FS Name', 'Branch', 'AM Name', 'Segment', 'CPU/GPU', 'Inventory Qty (On Hand)', 'Remarks'];

  /* laporan tersimpan -> grid untuk xlsx.js */
  function sellGrid(reports, pusat) {
    var rows = [SELLOUT_COLS.map(function (h) { return { v: h, s: 'h' }; })];
    reports.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.storeName < b.storeName ? -1 : 1; })
      .forEach(function (rp) {
        rp.rows.forEach(function (r) {
          rows.push([{ v: excelSerial(rp.date), s: 'd' }, rp.storeCode, rp.storeName, rp.branch, pusat ? pusatBrand(r.brand) : r.brand, r.segment, r.cpugpu,
            Number(r.qty) || 0, rp.am || AM_NAME, r.flag ? { v: r.remarks, s: 'flag' } : r.remarks, r.remarks2 || '']);
        });
      });
    return { name: 'Daily Sellout', rows: rows, freeze: 1, autoFilter: true, widths: [12, 13, 44, 11, 12, 15, 12, 11, 14, 70, 60] };
  }
  function invGrid() {
    return { name: 'Inventory', rows: [INVENTORY_COLS.map(function (h) { return { v: h, s: 'h' }; })], freeze: 1, widths: [12, 13, 44, 11, 14, 15, 12, 14, 50] };
  }

  global.SO = {
    STORES: STORES, AM_NAME: AM_NAME, BRANDS: BRANDS, BIG5: BIG5, LOCAL_NAMES: LOCAL_NAMES, brandOf: brandOf, pusatBrand: pusatBrand, segmentsOf: segmentsOf, cpuGpuOf: cpuGpuOf, SEGMENTS: SEGMENTS, CPUGPU: CPUGPU,
    SELLOUT_COLS: SELLOUT_COLS, INVENTORY_COLS: INVENTORY_COLS,
    parseDate: parseDate, readSpec: readSpec, guessSegment: guessSegment, pickCpuGpu: pickCpuGpu,
    buildRemarks: buildRemarks, makeRow: makeRow, TYPE_SEED: TYPE_SEED, findType: findType, elsMatch: elsMatch, asusMatch: asusMatch, typeKey: typeKey, typeName: typeName, applyInfo: applyInfo, parseReport: parseReport, toRows: toRows,
    excelSerial: excelSerial, sellGrid: sellGrid, invGrid: invGrid
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.SO;
})(typeof window !== 'undefined' ? window : globalThis);
