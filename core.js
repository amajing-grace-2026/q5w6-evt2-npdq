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
    'Local Brand|Gaming': ['2050', 'RTX3050', 'RTX4050', 'RTX5050', 'RTX5060', 'RTX5070', 'RTX5070Ti', 'RTX5080', 'RTX5090', 'Radeon']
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
      if (list.indexOf(g) >= 0) return g;   // mis. Local Brand Gaming "2050"
      var num = parseInt(g, 10);
      if (num >= 5070 && list.indexOf('5070 & Above') >= 0) return '5070 & Above';
      return '';
    }
    return spec.cpu && list.indexOf(spec.cpu) >= 0 ? spec.cpu : (list.indexOf('N/A') >= 0 ? 'N/A' : '');
  }

  function brandOf(word) {
    var w = String(word).toUpperCase().replace(/[^A-Z]/g, '');
    if (BIG[w]) return BIG[w];
    if (BRAND_FIX[w]) return BRAND_FIX[w];
    // merek lokal tetap pakai namanya sendiri (Axioo, Advan, Infinix, SPC ...)
    return w.length <= 3 ? w : w.charAt(0) + w.slice(1).toLowerCase();
  }
  // format pusat: selain 5 merek besar digabung jadi "Local Brand"
  var BIG5 = ['Asus', 'Acer', 'Lenovo', 'HP', 'MSI'];
  var BRAND_FIX = { AXIO: 'Axioo', AXOO: 'Axioo', ADVANCE: 'Advan', INFINIC: 'Infinix', ZIREX: 'Zyrex', ASSUS: 'Asus', LENOFO: 'Lenovo', LENO: 'Lenovo', LENOV: 'Lenovo', LNV: 'Lenovo' };   // LCC menulis "Leno" (merah) = Lenovo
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
    'HP|EM0320AU': { model: 'HP Laptop 14-em0320AU', segment: '14S', cpuText: 'AMD Ryzen 3', gpuType: 'integrated', gpuText: 'AMD Radeon Graphics', note: 'aturan user: HP em0320AU = 14S / R3',
      spec: 'HP Laptop 14-em0320AU | AMD Ryzen 3 | GPU integrated AMD Radeon | Segment 14S, CPU/GPU R3 (aturan user)', source: 'aturan user' },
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
    if (/ASUS GAMING|GAMING V16|GAMING K16|^[VK]\d{4}/.test(t)) return { seg: 'Vivobook', note: 'ASUS Gaming V16/K16 dimasukkan ke Vivobook (sesuai data lama)' };
    if (/VIVOBOOK PRO|CREATOR/.test(t)) return { seg: '', note: 'seri "' + it[1] + '" tidak ada di daftar segmen, pilih manual' };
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

  /* ---------- pengurai longgar: teks hasil baca gambar (tanpa judul bagian seperti di laporan WA) ---------- */
  // kata seri -> merek, untuk baris yang tidak menulis mereknya ("Vivobook 14 A1404VA", "Hype 5 i5")
  var SERIES_BRAND = { VIVOBOOK: 'ASUS', ZENBOOK: 'ASUS', TUF: 'ASUS', ROG: 'ASUS', EXPERTBOOK: 'ASUS', PROART: 'ASUS',
    IDEAPAD: 'LENOVO', LOQ: 'LENOVO', LEGION: 'LENOVO', YOGA: 'LENOVO', THINKPAD: 'LENOVO', THINKBOOK: 'LENOVO',
    ASPIRE: 'ACER', NITRO: 'ACER', SWIFT: 'ACER', PREDATOR: 'ACER', EXTENSA: 'ACER', TRAVELMATE: 'ACER',
    VICTUS: 'HP', OMEN: 'HP', PAVILION: 'HP', OMNIBOOK: 'HP', ELITEBOOK: 'HP', PROBOOK: 'HP',
    KATANA: 'MSI', CYBORG: 'MSI', PRESTIGE: 'MSI', MODERN: 'MSI',
    MYBOOK: 'AXIOO', SLIMBOOK: 'AXIOO', HYPE: 'AXIOO', PONGO: 'AXIOO', XBOOK: 'INFINIX', INBOOK: 'INFINIX', SOULMATE: 'ADVAN', WORKPRO: 'ADVAN', WORKPLUS: 'ADVAN' };
  function lineBrand(line) {
    var words = line.toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (BIG[w] || LOCAL_KNOWN.indexOf(w) >= 0 || BRAND_FIX[w]) return { brand: BIG[w] ? (w === 'ROG' ? 'ASUS' : w) : (BRAND_FIX[w] ? BRAND_FIX[w].toUpperCase() : w), word: words[i], named: true };
      if (SERIES_BRAND[w]) return { brand: SERIES_BRAND[w], word: '', named: false };
    }
    var am = asusMatch(line, readSpec(line));
    if (am && am.exact) return { brand: 'ASUS', word: '', named: false };
    return null;
  }
  // tanggal di dalam 1 baris tabel (boleh tanpa tahun): "7 Desember", "07/12/2026", "8-Des-26", "7/12 ..." di awal baris
  var MONTH_RE = new RegExp('\\b(\\d{1,2})\\s*[-/. ]?\\s*(' + Object.keys(MONTHS).sort(function (a, b) { return b.length - a.length; }).join('|') + ')\\.?(?![A-Z])(?:\\s*[-/., ]?\\s*(\\d{4}|\\d{2})(?!\\d))?', 'i');
  function guessYear(m, ref) {
    var r = ref ? new Date(ref + 'T00:00:00') : new Date(), y = r.getFullYear();
    if (m - (r.getMonth() + 1) > 6) y--;          // mis. laporan Desember dibaca di Januari
    else if ((r.getMonth() + 1) - m > 6) y++;
    return y;
  }
  function lineDate(ln, ref) {
    var s = String(ln), m;
    if ((m = s.match(MONTH_RE)) && MONTHS[m[2].toUpperCase()]) {
      var mo = MONTHS[m[2].toUpperCase()], y = m[3] ? +m[3] : guessYear(mo, ref);
      return { date: iso(y, mo, +m[1]), rest: (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).trim() };
    }
    if ((m = s.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4}|\d{2})(?![\d\/])/)) && +m[2] >= 1 && +m[2] <= 12) {
      return { date: iso(+m[3], +m[2], +m[1]), rest: (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).trim() };
    }
    // tanpa tahun hanya di awal baris (setelah nomor urut), supaya "8/512" tidak dianggap tanggal
    if ((m = s.match(/^(\d{1,3}[.)]?\s+)?(\d{1,2})[\/.-](\d{1,2})(?![\d\/])\s+/)) && +m[3] >= 1 && +m[3] <= 12 && +m[2] >= 1 && +m[2] <= 31) {
      return { date: iso(guessYear(+m[3], ref), +m[3], +m[2]), rest: ((m[1] || '') + s.slice(m[0].length)).trim() };
    }
    return null;
  }
  function parseLoose(text, dict, refDate) {
    var out = { date: '', rows: [], skipped: [], warnings: [], dates: [] }, cur = '';
    String(text || '').split(/\r?\n/).map(clean).forEach(function (ln) {
      if (!ln) return;
      // tanggal kosong = ikut tanggal baris di atasnya; baris yang menulis tanggal memulai tanggal baru
      var ld = lineDate(ln, refDate);
      if (ld && ld.date) { cur = ld.date; if (!out.date) out.date = cur; if (out.dates.indexOf(cur) < 0) out.dates.push(cur); ln = ld.rest; if (!ln) return; }
      var u = ln.toUpperCase();
      if (/^(TOTAL|JUMLAH|SUB ?TOTAL|GRAND|TGL|TANGGAL|DATE|NO\b|NAMA|BRAND\s+TIPE|MEREK)/.test(u)) return;
      var b = lineBrand(ln);
      if (!b) { if (/[A-Z]{2,}/.test(u) && /\d/.test(u)) out.skipped.push(ln); return; }
      // nomor urut di depan (kolom "No") dibuang, bukan qty
      var body = stripBullet(ln).replace(/^\d{1,3}[.)]?\s+(?=[A-Za-z])/, '');
      // buang nama merek di depan (kalau ada) supaya tipe bersih
      if (b.named) body = body.replace(new RegExp('^\\s*' + b.word + '\\b[\\s:.-]*', 'i'), '').trim();
      var q = splitQty(body), qty = q.qty, model = q.model;
      // qty kecil di akhir setelah spesifikasi, mis. "... 8/256 2" atau "... R5 1"
      if (qty == null) {
        var m = model.match(/^(.*\S)\s+([1-9])$/);
        if (m && /(\d\s*\/\s*\d+|GB|TB|\b[IRC][3579]\b|[A-Z]\d{3,}[A-Z0-9-]*|(?:RTX|GTX)\s?\d{4}(?:\s?TI)?)\s*$/i.test(m[1])) { model = m[1]; qty = +m[2]; }
      }
      var lead = model.match(/^([1-9])\s*(?:x|pcs|unit)\s+(\D.*)$/i);   // "2x Vivobook ...", "2 unit Hype ..."
      if (qty == null && lead) { qty = +lead[1]; model = lead[2]; }
      var row = makeRow(b.brand, model, qty == null ? 1 : qty, dict);
      if (qty == null) row.note = 'Qty tidak terbaca, dianggap 1';
      row.date = cur;
      out.rows.push(row);
    });
    if (out.skipped.length) out.warnings.push(out.skipped.length + ' baris tidak dikenali mereknya, cek teks: ' + out.skipped.slice(0, 5).join(' | ') + (out.skipped.length > 5 ? ' …' : ''));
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
        var isType = function (p) { return /[A-Za-z]/.test(p) && !/^\d{1,2}\s*(GB)?\s*\/\s*\d/i.test(p) && !/^\d+\s*(GB|TB)\b/i.test(p) && !/^(RTX|GTX|RAM|SSD|HDD|DDR|GEN|CORE|RYZEN|INTEL|AMD|[IRC][3579]\b|N\d{3,4}\b)/i.test(p); };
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
  // toko yang baris kembarnya (tanggal + brand + segment + CPU/GPU sama) digabung jadi 1 baris, qty dijumlah
  var MERGE_STORES = ['EJ44A-1405'];   // Calosa Laptop & Gadget Store - Panjaitan - Malang
  function sellGrid(reports, pusat) {
    var rows = [SELLOUT_COLS.map(function (h) { return { v: h, s: 'h' }; })], keyed = {}, merged = 0;
    function addText(a, b) { if (!b) return a; if (!a) return b; return a.split(' ; ').indexOf(b) >= 0 ? a : a + ' ; ' + b; }
    reports.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.storeName < b.storeName ? -1 : 1; })
      .forEach(function (rp) {
        rp.rows.forEach(function (r) {
          var brand = pusat ? pusatBrand(r.brand) : r.brand, qty = Number(r.qty) || 0;
          if (MERGE_STORES.indexOf(rp.storeCode) >= 0) {
            var k = [rp.date, rp.storeCode, brand, r.segment, r.cpugpu].join('|'), m = keyed[k];
            if (m) {   // kembar -> tambahkan qty ke baris pertama, gabungkan remarks
              m.row[7] += qty; m.n++; merged++;
              m.flag = m.flag || r.flag; m.rem = addText(m.rem, r.remarks); m.rem2 = addText(m.rem2, r.remarks2 || '');
              m.row[9] = m.flag ? { v: m.rem, s: 'flag' } : m.rem; m.row[10] = m.rem2;
              return;
            }
          }
          var row = [{ v: excelSerial(rp.date), s: 'd' }, rp.storeCode, rp.storeName, rp.branch, brand, r.segment, r.cpugpu,
            qty, rp.am || AM_NAME, r.flag ? { v: r.remarks, s: 'flag' } : r.remarks, r.remarks2 || ''];
          if (MERGE_STORES.indexOf(rp.storeCode) >= 0) keyed[[rp.date, rp.storeCode, brand, r.segment, r.cpugpu].join('|')] = { row: row, n: 1, flag: !!r.flag, rem: r.remarks || '', rem2: r.remarks2 || '' };
          rows.push(row);
        });
      });
    return { name: 'Daily Sellout', rows: rows, merged: merged, freeze: 1, autoFilter: true, widths: [12, 13, 44, 11, 12, 15, 12, 11, 14, 70, 60] };
  }
  function invGrid(inv) {
    var rows = [INVENTORY_COLS.map(function (h) { return { v: h, s: 'h' }; })];
    (inv || []).forEach(function (r) {
      rows.push([r.date ? { v: excelSerial(r.date), s: 'd' } : '', r.storeCode, r.storeName, r.branch, r.am || AM_NAME, r.segment, r.cpugpu,
        Number(r.qty) || 0, r.flag ? { v: r.remarks, s: 'flag' } : r.remarks]);
    });
    return { name: 'Inventory', rows: rows, freeze: 1, autoFilter: rows.length > 1, widths: [12, 13, 44, 11, 14, 15, 12, 14, 50] };
  }

  /* ================= KONVERSI FILE LAMA -> FORMAT PUSAT ================= */
  var HDR = {
    date: ['date', 'tanggal', 'tanggal penjualan', 'tgl', 'count date', 'tanggal hitung'],
    code: ['store code', 'kode toko', 'kode store'],
    fs: ['fs name', 'nama toko', 'toko', 'store', 'store name', 'nama store'],
    branch: ['branch', 'area', 'area / region', 'region', 'cabang'],
    brand: ['brand', 'merek', 'merk'],
    tipe: ['tipe', 'type', 'model', 'tipe lengkap', 'tipe produk'],
    seg: ['segment', 'segmen', 'series', 'seri'],
    cg: ['cpu/gpu', 'cpu / gpu', 'cpu', 'gpu', 'processor'],
    qty: ['sellout qty', 'qty', 'jumlah', 'unit', 'sellout', 'qty sellout'],
    inv: ['inventory qty (on hand)', 'inventory qty', 'on hand', 'stok', 'stock'],
    am: ['am name', 'am', 'nama am'],
    rem: ['remarks', 'remark', 'catatan'],
    ket: ['keterangan'],
    rem2: ['remarks 2', 'spesifikasi lengkap', 'spesifikasi', 'spec'],
    status: ['status']
  };
  function hnorm(v) { return String(v == null ? '' : v).toLowerCase().replace(/\s+/g, ' ').trim(); }

  // cari baris judul kolom (boleh tidak di baris 1) -> { row, col: {key: index}, kind }
  function findHeader(rows) {
    var best = null;
    for (var i = 0; i < Math.min(rows.length, 15); i++) {
      var col = {}, hits = 0;
      (rows[i] || []).forEach(function (cell, ci) {
        var h = hnorm(cell);
        if (!h) return;
        Object.keys(HDR).some(function (k) {
          if (col[k] == null && HDR[k].indexOf(h) >= 0) { col[k] = ci; hits++; return true; }
          return false;
        });
      });
      if (hits >= 3 && (!best || hits > best.hits)) best = { row: i, col: col, hits: hits };
    }
    if (!best) return null;
    var c = best.col;
    // judul Brand salah ketik (mis. "`"): ambil kolom tepat sebelum Segment
    if (c.brand == null && c.seg != null && c.inv == null) {
      var used = Object.keys(c).map(function (k) { return c[k]; });
      if (used.indexOf(c.seg - 1) < 0) c.brand = c.seg - 1;
    }
    best.kind = c.inv != null ? 'inventory' : (c.qty != null && (c.seg != null || c.brand != null)) ? 'sellout' : '';
    return best.kind ? best : null;
  }

  function toISODate(v) {
    if (v == null || v === '') return '';
    if (typeof v === 'number' && v > 20000 && v < 80000) {
      var d = new Date(Date.UTC(1899, 11, 30) + Math.round(v) * 86400000);
      return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
    }
    if (v instanceof Date) return v.getFullYear() + '-' + pad(v.getMonth() + 1) + '-' + pad(v.getDate());
    return parseDate(String(v));
  }

  // nama toko bebas ("Calosa Panjaitan - Hellen - Malang") -> toko di Store Master
  var STOP = ['malang', 'store', 'laptop', 'gadget', 'computer', 'komputer', 'original', 'toko', 'and', 'the', 'jember', 'lumajang', 'banyuwangi'];
  function words(s) { return hnorm(s).replace(/[^a-z0-9 ]/g, ' ').split(' ').filter(function (w) { return w.length >= 3 && STOP.indexOf(w) < 0; }); }
  function resolveStore(code, name) {
    var c = String(code || '').trim().toUpperCase();
    var byCode = STORES.filter(function (s) { return s.code === c; })[0];
    if (byCode) return { store: byCode };
    // kadang kolom Store Code berisi nama toko (kolom bergeser)
    var nm = name || (c && !/^[A-Z]{2}\d/.test(c) ? code : '');
    if (!nm) return { store: null };
    var exact = STORES.filter(function (s) { return hnorm(s.name) === hnorm(nm); })[0];
    if (exact) return { store: exact };
    // singkatan nama toko, mis. "LCC" = Lumajang Computer Center
    var ab = nrm(nm), byAbbr = STORES.filter(function (s) { return s.name.split(' - ')[0].split(/\s+/).map(function (w) { return w.charAt(0); }).join('').toUpperCase() === ab; });
    if (ab.length >= 2 && byAbbr.length === 1) return { store: byAbbr[0], guessed: nm };
    var w = words(nm), scored = STORES.map(function (s) {
      var sw = words(s.name);
      return { s: s, n: w.filter(function (x) { return sw.indexOf(x) >= 0; }).length, first: sw[0] && w.indexOf(sw[0]) >= 0 };
    }).filter(function (x) { return x.n > 0 && x.first; }).sort(function (a, b) { return b.n - a.n; });
    if (scored.length && (scored.length === 1 || scored[0].n > scored[1].n)) return { store: scored[0].s, guessed: nm };
    return { store: null, raw: nm };
  }

  function canon(val, list) {
    if (val == null || val === '') return '';
    var v = nrm(val);
    for (var i = 0; i < list.length; i++) {
      var x = nrm(list[i]);
      if (x === v || x === 'RTX' + v || 'RTX' + x === v) return list[i];
    }
    return '';
  }
  var SEG_ALIAS = { GAMINGTUF: 'TUF', TUFGAMING: 'TUF', GAMINGROG: 'ROG', PROART: 'Pro Art', VIVOBOOKS: 'Vivobook S', VIVOBOOKFLIP: 'Flip', IDEAPAD3: 'IdeaPad Slim 3',
    IDEAPADSLIM3: 'IdeaPad Slim 3', IPSLIM3: 'IdeaPad Slim 3', IDEAPAD5: 'IdeaPad Slim 5', IDEAPADSLIM5: 'IdeaPad Slim 5', IPSLIM5: 'IdeaPad Slim 5', HP14S: '14S', MSIGAMING: 'Gaming',
    PREDATOR: 'Predator Helios', HELIOS: 'Predator Helios', ACCESSORIES: 'ACCY', AKSESORIS: 'ACCY', ACCESSORY: 'ACCY' };

  // satu baris sellout lama -> baris format pusat (+ catatan apa yang diubah)
  function convertSellRow(o, dict) {
    var notes = [], st = resolveStore(o.code, o.fs);
    if (st.guessed) notes.push('toko "' + st.guessed + '" dicocokkan ke ' + st.store.name);
    if (!st.store) notes.push('toko "' + (st.raw || o.fs || o.code || '-') + '" tidak ada di Store Master');
    var tipe = String(o.tipe || '').replace(/\s*\((?:FL|PROMOTOR|HELLEN|[A-Z ]{2,15})\)\s*$/i, '').trim();
    var remIn = String(o.rem || '').trim(), ket = String(o.ket || '').trim();
    var text = [tipe, ket, remIn].filter(Boolean).join(' ');
    var bRaw = String(o.brand || '').trim(), brandReal;
    if (!bRaw || /^local/i.test(bRaw)) {
      var w0 = (tipe.match(/^[A-Za-z]+/) || [''])[0];
      brandReal = w0 && LOCAL_NAMES.concat(BIG5).indexOf(brandOf(w0)) >= 0 ? brandOf(w0) : (bRaw ? 'Local Brand' : '');
    } else brandReal = brandOf(bRaw);
    var pb = pusatBrand(brandReal);
    if (!brandReal) notes.push('brand kosong');
    else if (pb !== brandReal && brandReal !== 'Local Brand') notes.push('brand asli ' + brandReal);
    if (pb === 'Asus' && /EXPERTBOOK|\bB\d{4}|\bP\d{4}[A-Z]/i.test(text) || pb === 'Lenovo' && /\bV1[45]\b|THINK/i.test(text)) notes.push('seri komersial, cek apakah perlu dihapus');

    var segIn = String(o.seg || '').trim(), cgIn = String(o.cg == null ? '' : o.cg).trim();
    var segs = segmentsOf(pb), seg = canon(segIn, segs) || canon(SEG_ALIAS[nrm(segIn)] || '', segs) || canon(SEG_ALIAS[nrm(pb + segIn)] || '', segs);
    var lk = null;
    function lookup() { if (lk === null) lk = text ? makeRow(brandReal === 'Local Brand' ? (tipe.split(' ')[0] || 'LOCAL') : brandReal.toUpperCase(), tipe || text, o.qty, dict) : false; return lk; }
    if (!seg) {
      var sp0 = readSpec(segIn + ' ' + cgIn + ' ' + text);
      seg = guessSegment(brandReal, segIn + ' ' + text, sp0);
      if (!seg && lookup()) seg = lk.segment;
      if (seg && segs.indexOf(seg) < 0) seg = '';
      if (segIn && seg) notes.push('segment "' + segIn + '" → ' + seg);
      else if (!seg) notes.push('segment "' + (segIn || '-') + '" tidak ada di daftar ' + pb);
    }
    var list = cpuGpuOf(pb, seg), cg = seg ? canon(cgIn, list) : '';
    // aturan user: Zyrex dengan CPU "Mainstream" = i3
    if (seg && !cg && brandReal === 'Zyrex' && /^mainstream$/i.test(cgIn) && list.indexOf('i3') >= 0) { cg = 'i3'; notes.push('aturan Zyrex: CPU "Mainstream" → i3'); }
    if (seg && !cg) {
      cg = pickCpuGpu(pb, seg, readSpec(cgIn));
      if (!cg && lookup() && lk.segment === seg) cg = lk.cpugpu;
      if (!cg && !cgIn) cg = pickCpuGpu(pb, seg, readSpec(text));
      if (cg && cgIn) notes.push('CPU/GPU "' + cgIn + '" → ' + cg);
      else if (cg) notes.push('CPU/GPU diisi ' + cg + ' dari tipe');
      else notes.push('CPU/GPU "' + (cgIn || '-') + '" tidak ada di daftar ' + pb + ' ' + seg);
    }
    var qty = Number(o.qty);
    if (!(qty > 0)) notes.push('qty kosong/0');
    var date = toISODate(o.date);
    if (!date) notes.push('tanggal tidak terbaca');
    var rem = [tipe && remIn.indexOf(tipe) < 0 ? tipe : '', remIn, ket].filter(Boolean).join(' | ');
    var flag = !st.store || !seg || !cg || !(qty > 0) || !date || !brandReal;
    return {
      date: date, storeCode: st.store ? st.store.code : String(o.code || ''), storeName: st.store ? st.store.name : String(o.fs || o.code || ''), branch: st.store ? st.store.branch : String(o.branch || ''),
      am: String(o.am || '') || AM_NAME, brand: brandReal || bRaw, segment: seg, cpugpu: cg, qty: qty || 0,
      remarks: rem + (notes.length ? (rem ? ' | ' : '') + '[konversi: ' + notes.join('; ') + ']' : ''), remarks2: String(o.rem2 || '') || (lk && lk.remarks2) || '',
      flag: flag, changed: notes.length > 0, notes: notes, src: { seg: segIn, cg: cgIn, brand: bRaw }
    };
  }

  function convertInvRow(o) {
    var notes = [], st = resolveStore(o.code, o.fs);
    if (st.guessed) notes.push('toko "' + st.guessed + '" dicocokkan ke ' + st.store.name);
    if (!st.store) notes.push('toko tidak ada di Store Master');
    var segIn = String(o.seg || '').trim(), cgIn = String(o.cg == null ? '' : o.cg).trim(), segs = segmentsOf('Asus');
    var seg = canon(segIn, segs) || canon(SEG_ALIAS[nrm(segIn)] || '', segs);
    if (!seg) { seg = guessSegment('Asus', segIn, {}); if (segs.indexOf(seg) < 0) seg = ''; notes.push(seg ? 'segment "' + segIn + '" → ' + seg : 'segment "' + segIn + '" tidak ada di daftar'); }
    var cg = seg ? canon(cgIn, cpuGpuOf('Asus', seg)) || pickCpuGpu('Asus', seg, readSpec(cgIn)) : '';
    if (seg && !cg) notes.push('CPU/GPU "' + cgIn + '" tidak ada di daftar'); else if (cg && nrm(cg) !== nrm(cgIn)) notes.push('CPU/GPU "' + cgIn + '" → ' + cg);
    var rem = String(o.rem || '').trim();
    return { date: toISODate(o.date), storeCode: st.store ? st.store.code : String(o.code || ''), storeName: st.store ? st.store.name : String(o.fs || ''), branch: st.store ? st.store.branch : String(o.branch || ''),
      am: String(o.am || '') || AM_NAME, segment: seg, cpugpu: cg, qty: Number(o.inv) || 0,
      remarks: rem + (notes.length ? (rem ? ' | ' : '') + '[konversi: ' + notes.join('; ') + ']' : ''), flag: !st.store || !seg || !cg, changed: notes.length > 0, notes: notes };
  }

  // semua sheet -> { sheets: [{name, kind, n, skipped}], sell: [...], inv: [...] }
  function convertWorkbook(sheets, opt, dict) {
    opt = opt || {};
    var res = { sheets: [], sell: [], inv: [] };
    sheets.forEach(function (sh) {
      var h = /duplikat|ringkasan|store master|brand|segment|info/i.test(sh.name) ? null : findHeader(sh.rows);
      var info = { name: sh.name, kind: h ? h.kind : '', n: 0, rejected: 0 };
      res.sheets.push(info);
      if (!h || (opt.only && opt.only.indexOf(sh.name) < 0)) return;
      var c = h.col;
      for (var i = h.row + 1; i < sh.rows.length; i++) {
        var r = sh.rows[i] || [], o = {};
        Object.keys(c).forEach(function (k) { o[k] = r[c[k]]; });
        if (o.date == null && o.seg == null && o.qty == null && o.inv == null && o.brand == null) continue;
        if (o.status && /tolak|reject|batal|cancel/i.test(o.status)) { info.rejected++; continue; }
        if (h.kind === 'sellout') res.sell.push(convertSellRow(o, dict)); else res.inv.push(convertInvRow(o));
        info.n++;
      }
    });
    return res;
  }
  /* ================= INVENTORY: RAPIKAN & HITUNGKAN ================= */
  // teks bebas ("ASUS TUF FA506NCQ-R735B1T-HM RYZEN 7-170 ...") -> SKU ASUS bersih dari Pricelist AP
  function skuOf(text) {
    var t = String(text || '').trim();
    if (!t) return { sku: '', note: 'kosong' };
    var am = asusMatch(t, readSpec(t));
    if (am && am.exact) return { sku: am.items[0][0], items: am.items, inCatalog: true };
    // kode bentuk SKU di teks (mis. A1404VAP-VIPS3851M) walau belum ada di pricelist
    var m = t.toUpperCase().match(/\b([A-Z]{1,3}\d{3,4}[A-Z]{0,4}\d?-[A-Z0-9]{3,}(?:-[A-Z0-9]{2,})*)\b/);
    if (m) return { sku: m[1], items: am ? am.items : null, inCatalog: false, note: 'SKU tidak ada di Pricelist AP' };
    if (am) return { sku: am.items.length === 1 ? am.items[0][0] : am.key, items: am.items, inCatalog: am.items.length === 1, note: am.items.length > 1 ? am.items.length + ' varian di Pricelist AP' : '' };
    return { sku: '', note: 'tipe ASUS tidak dikenali' };
  }
  // aksesori (mouse, adaptor, tas, dll.) tidak ikut di hasil inventory
  function isAccessory(text, items) {
    if (items && items.length && items.every(function (it) { return it[7] === 'A'; })) return true;
    return /MOUSE|ADAPTER|ADAPTOR|\bAD\d{2,3}-|\bADP-|BACKPACK|RANSEL|\bBAG\b|\bTAS\b|SLEEVE|KEYBOARD|HEADSET|EARPHONE|CHARGER|STYLUS|\bPEN\b|MOUSEPAD|\bHUB\b|\bDOCK|CABLE|KABEL|POWER BANK|SPEAKER|WEBCAM/i.test(String(text || ''));
  }
  // CPU/GPU versi inventory: GPU dedicated -> angka GPU (3050, 4060, 5070Ti); integrated -> kelas CPU
  function gpuLabel(g) {
    var s = readSpec(g).gpu;
    if (s) return s;
    var rx = String(g || '').toUpperCase().match(/RX\s?(\d{4}[A-Z]{0,2})/);
    return rx ? 'RX' + rx[1] : '';
  }
  function invCpuGpu(text, items) {
    var vals = (items || []).map(function (it) {
      if (it[7] === 'A') return 'N/A';
      if (!asusIntegrated(it[3])) return gpuLabel(it[3]);
      return readSpec(it[2] + ' ' + it[1]).cpu || '';
    });
    var u = uniq(vals);
    if (u.length === 1 && vals.every(Boolean)) return { v: u[0] };
    // tidak ada di Pricelist AP -> coba Pricelist ELS
    if (!vals.length) {
      var els = elsMatch('ASUS', String(text), readSpec(text));
      if (els && els.info) { var se = specFromInfo(els.info); var ev = els.info.gpuType === 'dedicated' ? se.gpu : se.cpu; if (ev) return { v: ev, note: 'dari Pricelist ELS' }; }
    }
    // tidak ada / beda-beda di pricelist -> baca dari teks
    var sp = readSpec(text), up = String(text).toUpperCase();
    if (sp.gpu && !/\bUMA\b/.test(up)) return { v: sp.gpu, note: u.length > 1 ? 'varian pricelist beda, diambil dari teks' : '' };
    if (sp.cpu) return { v: sp.cpu, note: u.length > 1 ? 'varian pricelist beda, diambil dari teks' : '' };
    return { v: '', note: u.length > 1 ? 'CPU/GPU varian berbeda (' + u.join(' / ') + ')' : 'CPU/GPU tidak terbaca' };
  }

  var INV_HDR = {
    // kolom kode SKU (diutamakan untuk mencari tipe), lalu kolom nama/deskripsi, lalu varian
    sku: ['asus sku', 'code', 'kode', 'sku', 'part number', 'kode barang', 'item code', 'product code'],
    model: ['model_name', 'model name', 'model', 'type', 'tipe', 'nama produk', 'nama barang', 'product', 'produk', 'product name', 'item', 'description', 'deskripsi'],
    variant: ['variant', 'varian'],
    so: ['sell_out', 'sell out', 'sellout', 'quantity', 'qty', 'jumlah', 'sellout qty', 'qty terjual'],
    inv: ['final_inventory', 'final inventory', 'onhand', 'on hand', 'on_hand', 'qty on hand', 'qty stok', 'stok', 'stock', 'inventory', 'qty', 'inventory qty (on hand)']
  };
  // teks tipe 1 baris: kode SKU + nama + varian (kode diutamakan, nama membantu baca CPU/GPU)
  function rowText(row, col) {
    return [col.sku, col.model, col.variant].filter(function (c, i, a) { return c != null && a.indexOf(c) === i; })
      .map(function (c) { return row[c] == null ? '' : String(row[c]).trim(); }).filter(Boolean).join(' ');
  }
  // cari tabel yang punya kolom tipe; kind 'inv' cari kolom stok, 'so' cari kolom sellout
  function findTable(sheets, kind) {
    var best = null;
    (sheets || []).forEach(function (sh) {
      for (var i = 0; i < Math.min(sh.rows.length, 15); i++) {
        var col = {}, cells = sh.rows[i] || [], skuRank = 99, modelRank = 99;
        cells.forEach(function (c, ci) {
          var h = hnorm(c);
          if (!h) return;
          var rs = INV_HDR.sku.indexOf(h), rm = INV_HDR.model.indexOf(h);
          if (rs >= 0 && rs < skuRank) { col.sku = ci; skuRank = rs; }
          else if (rm >= 0 && rm < modelRank) { col.model = ci; modelRank = rm; }
          if (col.variant == null && INV_HDR.variant.indexOf(h) >= 0) col.variant = ci;
          if (col.inv == null && INV_HDR.inv.indexOf(h) >= 0 && h !== 'qty') col.inv = ci;
          if (col.so == null && INV_HDR.so.indexOf(h) >= 0 && h !== 'qty') col.so = ci;
          if (h === 'qty') col.qty = ci;
        });
        if (col.model == null && col.sku != null) col.model = col.sku;
        if (col.model == null) continue;
        if (kind === 'inv' && col.inv == null) col.inv = col.qty;
        if (kind === 'so' && col.so == null) col.so = col.qty;
        if ((kind === 'inv' ? col.inv : kind === 'so' ? col.so : 0) == null) continue;
        if (!best) best = { sheet: sh, row: i, col: col };
        break;
      }
    });
    return best;
  }

  // 1) Rapikan: semua kolom asli + "Asus SKU" + "CPU/GPU" di paling kanan
  function invRapikan(sheets) {
    var t = findTable(sheets, '');
    if (!t) return null;
    var rows = t.sheet.rows, hdr = rows[t.row] || [], width = 0;
    // buang kolom kosong tanpa judul & kolom "Asus SKU"/"CPU/GPU" lama (diganti yang baru)
    for (var i = t.row; i < rows.length; i++) width = Math.max(width, (rows[i] || []).length);
    var keep = [];
    for (var c = 0; c < width; c++) {
      var h = hnorm(hdr[c]);
      if (h === 'asus sku' || h === 'cpu/gpu') continue;
      if (!h && !rows.slice(t.row + 1).some(function (r) { return r && r[c] != null && String(r[c]).trim() !== ''; })) continue;
      keep.push(c);
    }
    var out = { header: keep.map(function (c) { return hdr[c] == null ? '' : hdr[c]; }).concat(['Asus SKU', 'CPU/GPU']), rows: [], sheet: t.sheet.name, flagged: 0, accessory: 0 };
    for (var r = t.row + 1; r < rows.length; r++) {
      var row = rows[r] || [], text = rowText(row, t.col);
      if (!text) continue;
      var s = skuOf(text);
      if (isAccessory(text, s.items)) { out.accessory++; continue; }
      var cg = invCpuGpu(text, s.items), notes = [s.note, cg.note].filter(Boolean);
      var flag = !s.sku || !cg.v;
      if (flag) out.flagged++;
      out.rows.push({ cells: keep.map(function (c) { return row[c] == null ? '' : row[c]; }).concat([s.sku, cg.v]), flag: flag, notes: notes });
    }
    return out;
  }

  // 2) Hitungkan: stok minggu lalu - sellout minggu lalu = stok akhir
  function invHitung(invSheets, soSheets) {
    var ti = findTable(invSheets, 'inv'), ts = findTable(soSheets, 'so');
    if (!ti) return { error: 'File inventory: tidak ketemu kolom tipe (Model_Name / Nama Produk) dan stok (Final_Inventory / Qty Stok).' };
    if (!ts) return { error: 'File sellout: tidak ketemu kolom tipe (Type / Model_Name) dan jumlah (Quantity / Sell_Out / Qty).' };
    function keyOf(text) { var s = skuOf(text); return { sku: s.sku, key: nrm(s.sku || text), s: s }; }
    // jumlahkan sellout per SKU
    var so = {}, soOrder = [], accSo = 0, accInv = 0;
    for (var r = ts.row + 1; r < ts.sheet.rows.length; r++) {
      var row = ts.sheet.rows[r] || [], text = row[ts.col.model];
      if (text == null || String(text).trim() === '') continue;
      var k = keyOf(text), q = Number(row[ts.col.so]) || 0;
      if (isAccessory(text, k.s.items)) { accSo++; continue; }
      if (!so[k.key]) { so[k.key] = { qty: 0, text: String(text).trim(), sku: k.sku, s: k.s, used: false }; soOrder.push(k.key); }
      so[k.key].qty += q;
    }
    var out = { rows: [], extra: 0, negative: 0, invSheet: ti.sheet.name, soSheet: ts.sheet.name };
    for (var i = ti.row + 1; i < ti.sheet.rows.length; i++) {
      var ir = ti.sheet.rows[i] || [], it = ir[ti.col.model];
      if (it == null || String(it).trim() === '') continue;
      var kk = keyOf(ir[ti.col.sku != null ? ti.col.sku : ti.col.model] || it), stock = Number(ir[ti.col.inv]) || 0;
      if (isAccessory(it, kk.s.items)) { accInv++; continue; }
      var hit = so[kk.key], sold = 0;
      if (hit && !hit.used) { sold = hit.qty; hit.used = true; }
      var cg = invCpuGpu(it, kk.s.items), end = stock - sold;
      if (end < 0) out.negative++;
      out.rows.push({ model: String(it).trim(), sku: kk.sku, cpugpu: cg.v, stock: stock, sold: sold, end: end, extra: false,
        flag: end < 0 || !kk.sku, note: end < 0 ? 'sellout lebih besar dari stok' : (!kk.sku ? 'SKU tidak dikenali' : '') });
    }
    // sellout yang tidak ada di stok minggu lalu -> paling bawah
    soOrder.forEach(function (k) {
      var x = so[k];
      if (x.used) return;
      var cg = invCpuGpu(x.text, x.s.items);
      out.extra++;
      out.rows.push({ model: x.text, sku: x.sku, cpugpu: cg.v, stock: 0, sold: x.qty, end: -x.qty, extra: true, flag: true, note: 'tidak ada di stok minggu lalu' });
    });
    out.accessory = accInv + accSo;
    return out;
  }
  /* ---------- Hitungkan format pusat: Segment + CPU/GPU, stok - sellout ---------- */
  // 1 tipe ASUS -> Segment & CPU/GPU menurut daftar pusat
  function asusSegCg(text) {
    var s = skuOf(text), seg = '', cg = '', note = s.note || '';
    if (isAccessory(text, s.items)) return { acc: true };
    if (s.items && s.items.length) {
      var calcs = s.items.map(asusCalc), segs = uniq(calcs.map(function (c) { return c.seg; })), cgs = uniq(calcs.map(function (c) { return c.cg; }));
      if (segs.length === 1 && calcs.every(function (c) { return c.seg; })) seg = segs[0];
      if (seg && cgs.length === 1 && calcs.every(function (c) { return c.cg; })) cg = cgs[0];
    }
    if (!seg) seg = guessSegment('Asus', text, readSpec(text));
    if (seg === 'ACCY') return { acc: true };
    if (seg && !cg) cg = pickCpuGpu('Asus', seg, readSpec(text));
    if (seg && !cg) {   // GPU/CPU di luar daftar (mis. TUF RTX 4060) tetap ditulis supaya tidak hilang
      var raw = invCpuGpu(text, s.items).v;
      if (raw) { cg = raw; note = (note ? note + '; ' : '') + raw + ' tidak ada di daftar CPU/GPU ' + seg; }
    }
    return { sku: s.sku, seg: seg, cg: cg, note: note };
  }
  function groupAdd(g, seg, cg, qty, sku, note) {
    var k = (seg || '') + '|' + (cg || '');
    if (!g[k]) g[k] = { seg: seg || '', cg: cg || '', qty: 0, skus: [], notes: [] };
    g[k].qty += qty;
    if (sku && g[k].skus.indexOf(sku) < 0) g[k].skus.push(sku);
    if (note && g[k].notes.indexOf(note) < 0) g[k].notes.push(note);
  }
  function pusatTable(sheets, kind) {
    var hit = null;
    (sheets || []).some(function (sh) {
      var h = findHeader(sh.rows);
      if (h && h.kind === kind && h.col.seg != null && h.col.cg != null) { hit = { sheet: sh, h: h }; return true; }
      return false;
    });
    return hit;
  }
  function loadGroups(sheets, kind, store) {
    var g = {}, info = { rows: 0, acc: 0, nonAsus: 0, sheet: '', format: '', stores: {}, otherStore: 0 };
    var p = pusatTable(sheets, kind === 'inv' ? 'inventory' : 'sellout');
    if (p) {   // file sudah format pusat (punya kolom Segment & CPU/GPU)
      info.sheet = p.sheet.name; info.format = 'format pusat';
      var c = p.h.col;
      for (var i = p.h.row + 1; i < p.sheet.rows.length; i++) {
        var r = p.sheet.rows[i] || [], o = {};
        Object.keys(c).forEach(function (k) { o[k] = r[c[k]]; });
        if (o.seg == null && o.qty == null && o.inv == null) continue;
        if (o.status && /tolak|reject|batal|cancel/i.test(o.status)) continue;
        var x = kind === 'inv' ? convertInvRow(o) : convertSellRow(o, {});
        if (x.storeCode) info.stores[x.storeCode] = (info.stores[x.storeCode] || 0) + 1;
        if (store && x.storeCode !== store) { info.otherStore++; continue; }
        if (kind === 'so' && pusatBrand(x.brand) !== 'Asus') { info.nonAsus++; continue; }
        if (x.segment === 'ACCY') { info.acc++; continue; }
        info.rows++;
        groupAdd(g, x.segment, x.cpugpu, Number(x.qty) || 0, String(o.tipe || ''), x.flag ? 'cek: ' + x.notes.join(', ') : '');
      }
      return { groups: g, info: info };
    }
    var t = findTable(sheets, kind);
    if (!t) return null;
    info.sheet = t.sheet.name; info.format = 'per tipe';
    for (var j = t.row + 1; j < t.sheet.rows.length; j++) {
      var row = t.sheet.rows[j] || [], text = rowText(row, t.col);
      if (!text) continue;
      var q = Number(row[kind === 'inv' ? t.col.inv : t.col.so]) || 0, a = asusSegCg(text);
      if (a.acc) { info.acc++; continue; }
      info.rows++;
      groupAdd(g, a.seg, a.cg, q, a.sku || text, a.note);
    }
    return { groups: g, info: info };
  }
  function segRank(s) { var i = SEGMENTS.Asus.indexOf(s); return i < 0 ? 99 : i; }
  function invHitungPusat(invSheets, soSheets, soStore) {
    var I = loadGroups(invSheets, 'inv'), S = loadGroups(soSheets, 'so', soStore);
    if (!I) return { error: 'File inventory: tidak ketemu kolom tipe (Code / Model_Name / Product) dan stok (OnHand / Final_Inventory / Qty Stok).' };
    if (!S) return { error: 'File sellout: tidak ketemu kolom (Segment + CPU/GPU + Qty, atau Type/Model_Name + Quantity/Sell_Out).' };
    var keys = Object.keys(I.groups);
    Object.keys(S.groups).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
    var rows = keys.map(function (k) {
      var a = I.groups[k] || { qty: 0, skus: [], notes: [] }, b = S.groups[k] || { qty: 0, skus: [], notes: [] }, x = I.groups[k] || S.groups[k];
      var notes = a.notes.concat(b.notes.filter(function (n) { return a.notes.indexOf(n) < 0; }));
      if (!I.groups[k]) notes.unshift('terjual tapi tidak ada di stok minggu lalu');
      var end = a.qty - b.qty;
      if (end < 0) notes.push('hasil minus');
      return { seg: x.seg, cg: x.cg, stock: a.qty, sold: b.qty, end: end, extra: !I.groups[k], skusInv: a.skus, skusSo: b.skus,
        note: notes.join('; '), flag: !x.seg || !x.cg || end < 0 || !I.groups[k] };
    });
    // urut: segmen sesuai daftar ASUS, lalu CPU/GPU; yang belum diketahui & sellout tanpa stok di bawah
    rows.sort(function (p, q) {
      return (p.extra - q.extra) || ((!p.seg) - (!q.seg)) || (segRank(p.seg) - segRank(q.seg)) || (cpuRank(p.cg) - cpuRank(q.cg));
    });
    return { rows: rows, inv: I.info, so: S.info };
  }
  function invPusatGrid(res) {
    var rows = [['Segment', 'CPU/GPU', 'Inventory Qty (On Hand)'].map(function (h) { return { v: h, s: 'h' }; })];
    res.rows.forEach(function (r) {
      var f = function (v) { return r.flag ? { v: v, s: 'flag' } : v; };
      rows.push([f(r.seg || LABEL_UNKNOWN), f(r.cg || LABEL_UNKNOWN), f(r.end)]);
    });
    return { name: 'Inventory', rows: rows, freeze: 1, widths: [18, 14, 24] };
  }

  /* ---------- gabung per procesor (CPU/GPU): 1 baris per CPU/GPU, qty dijumlah ---------- */
  var LABEL_UNKNOWN = '(belum diketahui)';
  var CPU_ORDER = ['Celeron', 'Athlon', 'i3', 'R3', 'i5', 'R5', 'i7', 'R7', 'i9', 'R9', 'Qualcomm'];
  function cpuRank(v) {
    var i = CPU_ORDER.indexOf(v);
    if (i >= 0) return i;
    var n = parseInt(String(v).replace(/^\D+/, ''), 10);   // GPU: 2050, 3050, 4050, 5070Ti … diurutkan menurut angka
    return v ? 100 + (isFinite(n) ? n / 10000 : 0.99) + (/ti$/i.test(v) ? 0.00001 : 0) : 9999;
  }
  function sortGroups(list) { return list.sort(function (a, b) { return cpuRank(a.cpu) - cpuRank(b.cpu); }); }


  // Rapikan: kolom angka dijumlah (kecuali kolom minggu/tahun), kolom teks diganti jumlah & daftar SKU
  function invRapikanGroup(res) {
    var n = res.header.length, cpuCol = n - 1, skuCol = n - 2, src = res.header.slice(0, n - 2);
    var isPeriod = function (h) { return /week|minggu|tahun|year|bulan|month|periode|wk/i.test(String(h)); };
    var numCols = [], perCols = [];
    src.forEach(function (h, i) {
      var vals = res.rows.map(function (r) { return r.cells[i]; }).filter(function (v) { return v !== '' && v != null; });
      if (!vals.length || !vals.every(function (v) { return typeof v === 'number' || /^-?\d+(\.\d+)?$/.test(String(v)); })) return;
      if (isPeriod(h)) perCols.push(i); else numCols.push(i);
    });
    var g = {};
    res.rows.forEach(function (r) {
      var k = r.cells[cpuCol] || LABEL_UNKNOWN;
      if (!g[k]) g[k] = { cpu: k, sums: numCols.map(function () { return 0; }), per: perCols.map(function () { return []; }), skus: [], n: 0 };
      var x = g[k];
      numCols.forEach(function (c, j) { x.sums[j] += Number(r.cells[c]) || 0; });
      perCols.forEach(function (c, j) { var v = r.cells[c]; if (v !== '' && v != null && x.per[j].indexOf(v) < 0) x.per[j].push(v); });
      var s = r.cells[skuCol] || String(r.cells[0] || '');
      if (s && x.skus.indexOf(s) < 0) x.skus.push(s);
      x.n++;
    });
    return {
      header: ['CPU/GPU'].concat(numCols.map(function (c) { return src[c]; }), perCols.map(function (c) { return src[c]; }), ['Jumlah SKU', 'Daftar SKU']),
      rows: sortGroups(Object.keys(g).map(function (k) { return g[k]; })).map(function (x) {
        return { cpu: x.cpu, flag: x.cpu === LABEL_UNKNOWN, cells: [x.cpu].concat(x.sums, x.per.map(function (p) { return p.join(', '); }), [x.skus.length, x.skus.join(', ')]) };
      }),
      numHeaders: numCols.map(function (c) { return src[c]; })
    };
  }
  // Hitungkan: stok, sellout, stok akhir dijumlah per CPU/GPU
  function invHitungGroup(res) {
    var g = {};
    res.rows.forEach(function (r) {
      var k = r.cpugpu || LABEL_UNKNOWN;
      if (!g[k]) g[k] = { cpu: k, stock: 0, sold: 0, end: 0, skus: [], extra: 0 };
      var x = g[k];
      x.stock += r.stock; x.sold += r.sold; x.end += r.end;
      var s = r.sku || r.model;
      if (s && x.skus.indexOf(s) < 0) x.skus.push(s);
      if (r.extra) x.extra++;
    });
    return sortGroups(Object.keys(g).map(function (k) { return g[k]; })).map(function (x) {
      var notes = [];
      if (x.extra) notes.push(x.extra + ' SKU terjual tanpa stok minggu lalu');
      if (x.end < 0) notes.push('stok akhir minus');
      if (x.cpu === LABEL_UNKNOWN) notes.push('CPU/GPU belum diketahui, cek sheet Detail');
      return { cpu: x.cpu, stock: x.stock, sold: x.sold, end: x.end, n: x.skus.length, skus: x.skus.join(', '), note: notes.join('; '), flag: x.end < 0 || x.cpu === LABEL_UNKNOWN };
    });
  }
  function invRapikanGroupGrid(gr) {
    var rows = [gr.header.map(function (h) { return { v: h, s: 'h' }; })];
    gr.rows.forEach(function (r) { rows.push(r.cells.map(function (v, i) { return r.flag && i === 0 ? { v: v, s: 'flag' } : v; })); });
    var tot = ['TOTAL'].concat(gr.numHeaders.map(function (h, j) { return gr.rows.reduce(function (a, r) { return a + r.cells[1 + j]; }, 0); }));
    rows.push(tot.map(function (v) { return { v: v, s: 'b' }; }));
    return { name: 'Per Procesor', rows: rows, freeze: 1, widths: gr.header.map(function (h, i) { return i === gr.header.length - 1 ? 80 : 14; }) };
  }
  function invHitungGroupGrid(gr) {
    var H = ['CPU/GPU', 'Stok Minggu Lalu', 'Sellout Minggu Lalu', 'Stok Akhir', 'Jumlah SKU', 'Keterangan', 'Daftar SKU'];
    var rows = [H.map(function (h) { return { v: h, s: 'h' }; })];
    gr.forEach(function (r) { rows.push([r.flag ? { v: r.cpu, s: 'flag' } : r.cpu, r.stock, r.sold, r.flag ? { v: r.end, s: 'flag' } : r.end, r.n, r.note, r.skus]); });
    var t = function (k) { return gr.reduce(function (a, r) { return a + r[k]; }, 0); };
    rows.push(['TOTAL', t('stock'), t('sold'), t('end'), t('n')].map(function (v) { return { v: v, s: 'b' }; }));
    return { name: 'Per Procesor', rows: rows, freeze: 1, widths: [14, 16, 18, 12, 11, 34, 80] };
  }

  function invRapikanGrid(res) {
    var rows = [res.header.map(function (h) { return { v: h, s: 'h' }; })];
    res.rows.forEach(function (r) { rows.push(r.cells.map(function (v, i) { return r.flag && i >= r.cells.length - 2 ? { v: v === '' ? '-' : v, s: 'flag' } : v; })); });
    return { name: 'Detail per SKU', rows: rows, freeze: 1, autoFilter: true, widths: res.header.map(function (h, i) { return i === 0 ? 40 : i >= res.header.length - 2 ? 22 : 14; }) };
  }
  function invHitungGrid(res) {
    var H = ['Model_Name', 'Asus SKU', 'CPU/GPU', 'Stok Minggu Lalu', 'Sellout Minggu Lalu', 'Stok Akhir', 'Keterangan'];
    var rows = [H.map(function (h) { return { v: h, s: 'h' }; })];
    res.rows.forEach(function (r) {
      var f = function (v) { return r.flag ? { v: v, s: 'flag' } : v; };
      rows.push([r.model, r.sku, r.cpugpu, r.stock, r.sold, f(r.end), r.note]);
    });
    return { name: 'Detail per SKU', rows: rows, freeze: 1, autoFilter: true, widths: [44, 24, 10, 14, 16, 11, 30] };
  }

  // baris hasil konversi -> bentuk "laporan" agar bisa dipakai sellGrid
  function asReports(rows) {
    return rows.map(function (r) { return { date: r.date, storeCode: r.storeCode, storeName: r.storeName, branch: r.branch, am: r.am, rows: [r] }; });
  }

  global.SO = {
    STORES: STORES, AM_NAME: AM_NAME, BRANDS: BRANDS, BIG5: BIG5, LOCAL_NAMES: LOCAL_NAMES, brandOf: brandOf, pusatBrand: pusatBrand, segmentsOf: segmentsOf, cpuGpuOf: cpuGpuOf, SEGMENTS: SEGMENTS, CPUGPU: CPUGPU,
    SELLOUT_COLS: SELLOUT_COLS, INVENTORY_COLS: INVENTORY_COLS,
    parseDate: parseDate, readSpec: readSpec, guessSegment: guessSegment, pickCpuGpu: pickCpuGpu,
    buildRemarks: buildRemarks, makeRow: makeRow, TYPE_SEED: TYPE_SEED, findType: findType, elsMatch: elsMatch, asusMatch: asusMatch, typeKey: typeKey, typeName: typeName, applyInfo: applyInfo, parseReport: parseReport, toRows: toRows,
    excelSerial: excelSerial, sellGrid: sellGrid, invGrid: invGrid,
    findHeader: findHeader, resolveStore: resolveStore, convertSellRow: convertSellRow, convertInvRow: convertInvRow, convertWorkbook: convertWorkbook, asReports: asReports, parseLoose: parseLoose,
    skuOf: skuOf, invCpuGpu: invCpuGpu, findTable: findTable, invRapikan: invRapikan, invHitung: invHitung, invRapikanGrid: invRapikanGrid, invHitungGrid: invHitungGrid,
    invRapikanGroup: invRapikanGroup, invHitungPusat: invHitungPusat, invPusatGrid: invPusatGrid, asusSegCg: asusSegCg, invHitungGroup: invHitungGroup, invRapikanGroupGrid: invRapikanGroupGrid, invHitungGroupGrid: invHitungGroupGrid
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.SO;
})(typeof window !== 'undefined' ? window : globalThis);
