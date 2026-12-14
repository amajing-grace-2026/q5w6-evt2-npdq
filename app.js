/* app.js - tampilan, simpan lokal (localStorage), export Excel, cek spesifikasi via Gemini (opsional). */
(function () {
  'use strict';
  var KEY_REP = 'so_reports_v1', KEY_SET = 'so_settings_v1', KEY_SPEC = 'so_speccache_v1', KEY_DICT = 'so_typedict_v1';
  var $ = function (id) { return document.getElementById(id); };

  function load(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('Gagal menyimpan di perangkat: ' + e.message); return false; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('on'); }, 3200); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function fmtDate(iso) {
    if (!iso) return '-';
    var p = iso.split('-'), M = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return +p[2] + ' ' + M[+p[1] - 1] + ' ' + p[0];
  }

  var reports = load(KEY_REP, []);
  var settings = load(KEY_SET, { am: SO.AM_NAME, apiKey: '', model: 'gemini-2.5-flash', lastStore: '' });
  var specCache = load(KEY_SPEC, {});
  var typeDict = load(KEY_DICT, {});
  var draft = null;
  // data lama: brand "Local Brand" -> nama merek asli (kata pertama teks tipe)
  (function migrate() {
    var ch = 0;
    reports.forEach(function (rp) { rp.rows.forEach(function (r) {
      if (r.brand !== 'Local Brand') return;
      var w = ((r.src || r.remarks || '').match(/^[A-Za-z]+/) || [])[0];
      if (w) { r.brand = SO.brandOf(w); ch++; }
    }); });
    if (ch) save(KEY_REP, reports);
  })();
  function brandList() {
    var seen = {}, out = [];
    SO.BIG5.concat(SO.LOCAL_NAMES).forEach(function (b) { if (!seen[b]) { seen[b] = 1; out.push(b); } });
    reports.forEach(function (rp) { rp.rows.forEach(function (r) { if (r.brand && !seen[r.brand]) { seen[r.brand] = 1; out.push(r.brand); } }); });
    return out;
  }          // { id, rows, warnings }

  /* ---------- tabs ---------- */
  $('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    showTab(b.dataset.tab);
  });
  var INPUT_MODES = ['input', 'calosa', 'lcc'], mode = 'input', modeState = {};
  var MODE_STORE = { calosa: 'EJ44A-1405', lcc: 'EJ44B-1410' };   // Calosa Panjaitan, Lumajang Computer Center
  function showTab(name) {
    var sec = INPUT_MODES.indexOf(name) >= 0 ? 'input' : name;
    document.querySelectorAll('#tabs button').forEach(function (x) { x.classList.toggle('on', x.dataset.tab === name); });
    document.querySelectorAll('.tab').forEach(function (x) { x.classList.toggle('on', x.id === 'tab-' + sec); });
    if (sec === 'input') setMode(name);
    if (name === 'data') renderList();
    if (name === 'pusat') renderPusat();
  }

  // simpan isi form mode lama, tampilkan isi form mode baru (tiap tab punya draft sendiri)
  function setMode(m) {
    if (m === mode) return;
    modeState[mode] = { raw: $('raw').value, date: $('date').value, store: $('store').value, draft: draft, editing: !$('editing').classList.contains('hide') };
    var s = modeState[m] || { raw: '', date: '', store: m === 'input' ? (settings.lastStore || '') : '', draft: null, editing: false };
    mode = m;
    $('raw').value = s.raw; $('date').value = s.date; draft = s.draft;
    $('store').value = MODE_STORE[m] || s.store; $('store').disabled = !!MODE_STORE[m];
    $('editing').classList.toggle('hide', !s.editing || m !== 'input');
    $('modeCalosa').classList.toggle('hide', m !== 'calosa'); $('modeLcc').classList.toggle('hide', m !== 'lcc');
    $('draftTable').classList.toggle('with-date', m === 'lcc');
    $('rawLabel').textContent = m === 'lcc' ? 'Teks hasil baca gambar (cek & perbaiki kalau ada yang salah)' : m === 'calosa' ? 'Tempel laporan promotor dari WhatsApp' : 'Tempel laporan dari WhatsApp';
    showStoreInfo();
    if (draft) renderDraft(); else $('result').classList.add('hide');
  }

  /* ---------- store dropdowns ---------- */
  function storeByCode(c) { return SO.STORES.filter(function (s) { return s.code === c; })[0]; }
  $('store').innerHTML = '<option value="">— pilih toko —</option>' + SO.STORES.map(function (s) {
    return '<option value="' + s.code + '">' + esc(s.name) + '</option>';
  }).join('');
  $('fStore').innerHTML += SO.STORES.map(function (s) { return '<option value="' + s.code + '">' + esc(s.name) + '</option>'; }).join('');
  $('storeList').innerHTML = SO.STORES.map(function (s) { return '<tr><td>' + s.code + '</td><td>' + esc(s.name) + '</td><td>' + s.branch + '</td></tr>'; }).join('');
  $('invHead').innerHTML = SO.INVENTORY_COLS.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('');
  function showStoreInfo() {
    var s = storeByCode($('store').value);
    $('storeInfo').textContent = s ? 'Store Code ' + s.code + ' · Branch ' + s.branch + ' · AM ' + (settings.am || SO.AM_NAME) : '';
  }
  $('store').addEventListener('change', function () { settings.lastStore = this.value; save(KEY_SET, settings); showStoreInfo(); });
  if (settings.lastStore) $('store').value = settings.lastStore;
  showStoreInfo();

  /* ---------- proses laporan ---------- */
  $('btnParse').addEventListener('click', function () {
    var raw = $('raw').value;
    if (!raw.trim()) { toast('Tempel dulu teks laporannya'); return; }
    var p = SO.parseReport(raw), res = SO.toRows(p, typeDict);
    if (!res.rows.length && !/SELL\s?OUT|NO\s*SALE/i.test(raw)) {
      var lo = SO.parseLoose(raw, typeDict, $('date').value);
      if (lo.rows.length) {
        res = { rows: lo.rows, warnings: lo.warnings }; p = { date: lo.date || p.date, achieve: {} };
        if (lo.dates.length > 1) res.warnings.unshift('Ada ' + lo.dates.length + ' tanggal di laporan ini (' + lo.dates.map(fmtDate).join(', ') + '). Baris yang tanggalnya kosong ikut tanggal di atasnya; cek kolom Tanggal sebelum simpan.');
      }
    }
    if (p.date) $('date').value = p.date;
    else if (!$('date').value) res.warnings.unshift('Tanggal tidak terbaca dari laporan, isi manual di kolom Tanggal.');
    res.rows.forEach(function (r) { r.id = uid(); var c = specCache[cacheKey(r.src)]; if (c && !r.remarks2) r.remarks2 = c; });
    var unknown = res.rows.filter(function (r) { return r.needsLookup; });
    if (unknown.length) res.warnings.push(unknown.length + ' tipe belum diketahui CPU/GPU-nya (' + unknown.map(function (r) { return r.src; }).join(', ') + '). ' +
      (settings.apiKey ? 'Sedang dicek otomatis via Gemini…' : 'Pilih CPU/GPU-nya manual, nanti diingat otomatis untuk laporan berikutnya.'));
    draft = { id: draft && draft.id, rows: res.rows, warnings: res.warnings, parsed: p };
    renderDraft();
    if (unknown.length && settings.apiKey) checkSpec(unknown, false);
  });
  $('btnClear').addEventListener('click', function () {
    $('raw').value = ''; draft = null; $('result').classList.add('hide'); $('editing').classList.add('hide');
  });

  function opt(list, val, blank) {
    var h = blank ? '<option value=""></option>' : '';
    var has = list.indexOf(val) >= 0;
    if (val && !has) h += '<option selected>' + esc(val) + '</option>';
    return h + list.map(function (x) { return '<option' + (x === val ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('');
  }

  function renderDraft() {
    $('result').classList.remove('hide');
    $('warns').innerHTML = draft.warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('');
    var p = draft.parsed || { achieve: {} }, qty = draft.rows.reduce(function (a, r) { return a + (Number(r.qty) || 0); }, 0);
    $('sum').textContent = draft.rows.length + ' baris · ' + qty + ' unit' +
      (p.achieve && p.achieve.unit != null ? ' · Pencapaian Unit ' + p.achieve.unit : '') + (p.achieve && p.achieve.accy != null ? ' / Accy ' + p.achieve.accy : '');
    $('noRows').classList.toggle('hide', draft.rows.length > 0);
    var withDate = mode === 'lcc';
    $('draftTable').classList.toggle('with-date', withDate);
    $('rows').innerHTML = draft.rows.map(function (r, i) {
      var segs = SO.segmentsOf(r.brand), cg = SO.cpuGpuOf(r.brand, r.segment);
      return '<tr data-i="' + i + '">' +
        '<td>' + (i + 1) + '</td>' +
        '<td class="c-date"><input type="date" data-f="date" value="' + esc(r.date || $('date').value) + '"></td>' +
        '<td><select data-f="brand">' + opt(brandList(), r.brand) + '<option value="__other">Merek lain…</option></select>' +
          (SO.pusatBrand(r.brand) !== r.brand ? '<div class="small muted">Pusat: Local Brand</div>' : '') + '</td>' +
        '<td><select data-f="segment" class="' + (r.segment ? '' : 'need') + '">' + opt(segs, r.segment, true) + '</select></td>' +
        '<td><select data-f="cpugpu" class="' + (r.cpugpu ? '' : 'need') + '">' + opt(cg, r.cpugpu, true) + '</select></td>' +
        '<td class="q"><input type="number" min="0" data-f="qty" value="' + esc(r.qty) + '"></td>' +
        '<td><textarea rows="3" data-f="remarks" class="' + (r.flag ? 'need' : '') + '">' + esc(r.remarks) + '</textarea>' +
        (r.note ? '<div class="small muted">' + esc(r.note) + '</div>' : '') + '</td>' +
        '<td><textarea rows="3" data-f="remarks2" placeholder="' + (r.flag ? 'Spesifikasi kurang lengkap' : 'Spesifikasi lengkap') + '">' + esc(r.remarks2) + '</textarea></td>' +
        '<td class="acts"><button class="sm gem" data-act="spec" title="Cek spesifikasi via Gemini">Cek spek</button> <button class="sm" data-act="del" title="Hapus baris">✕</button></td>' +
        '</tr>';
    }).join('');
  }

  $('rows').addEventListener('change', function (e) {
    var el = e.target, tr = el.closest('tr'); if (!tr || !el.dataset.f) return;
    var r = draft.rows[+tr.dataset.i], f = el.dataset.f;
    if (f === 'brand' && el.value === '__other') {
      var nm = prompt('Nama merek:', '');
      if (!nm || !nm.trim()) { renderDraft(); return; }
      el = { value: SO.brandOf(nm.trim()) };
    }
    r[f] = f === 'qty' ? Number(el.value) : el.value;
    if (f === 'brand') {
      var sp = SO.readSpec(r.src || r.remarks);
      r.segment = SO.guessSegment(r.brand, r.src || r.remarks, sp); r.cpugpu = SO.pickCpuGpu(r.brand, r.segment, sp);
    }
    if (f === 'segment') {
      var list = SO.cpuGpuOf(r.brand, r.segment);
      r.cpugpu = SO.pickCpuGpu(r.brand, r.segment, SO.readSpec(r.src || r.remarks)) || (list.length === 1 ? list[0] : '');
    }
    if (f === 'remarks') r.flag = /⚠/.test(r.remarks);
    if (f === 'brand' || f === 'segment' || f === 'cpugpu') renderDraft();
  });
  $('rows').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var i = +b.closest('tr').dataset.i;
    if (b.dataset.act === 'del') { draft.rows.splice(i, 1); renderDraft(); }
    if (b.dataset.act === 'spec') checkSpec([draft.rows[i]], true);
  });
  $('btnAdd').addEventListener('click', function () {
    if (!draft) draft = { rows: [], warnings: [] };
    draft.rows.push({ id: uid(), brand: 'Asus', brandRaw: '', model: '', segment: '', cpugpu: '', qty: 1, remarks: '', remarks2: '', flag: false, src: '' });
    renderDraft();
  });
  $('btnSpecAll').addEventListener('click', function () {
    var todo = draft.rows.filter(function (r) { return r.model && !r.remarks2 && r.segment !== 'ACCY'; });
    if (!todo.length) { toast('Semua baris sudah punya Remarks 2'); return; }
    checkSpec(todo, false);
  });

  /* ---------- simpan ---------- */
  $('btnSave').addEventListener('click', function () {
    if (!draft) { toast('Klik "Proses laporan" dulu'); return; }
    var st = storeByCode($('store').value), date = $('date').value;
    if (!st) { toast('Pilih FS Name (toko) dulu'); $('store').focus(); return; }
    if (!date) { toast('Isi tanggal laporan'); $('date').focus(); return; }
    var empty = draft.rows.filter(function (r) { return !r.segment || !r.cpugpu || !(r.qty > 0); }).length;
    if (empty && !confirm(empty + ' baris masih ada Segment / CPU/GPU / Qty yang kosong. Simpan juga?')) return;
    if (mode === 'lcc') { saveLccByDate(st, date); return; }
    if (mode !== 'input') { mergeSave(st, date); return; }
    var dup = reports.filter(function (x) { return x.date === date && x.storeCode === st.code && x.id !== draft.id; })[0];
    if (dup && !confirm('Sudah ada laporan ' + st.name + ' tanggal ' + fmtDate(date) + '. Ganti dengan yang ini?')) return;
    if (dup) reports = reports.filter(function (x) { return x !== dup; });
    learnTypes(draft.rows);
    var rec = {
      id: draft.id || uid(), date: date, storeCode: st.code, storeName: st.name, branch: st.branch, am: settings.am || SO.AM_NAME,
      raw: $('raw').value, savedAt: new Date().toISOString(),
      rows: draft.rows.map(function (r) { return { brand: r.brand, segment: r.segment, cpugpu: r.cpugpu, qty: Number(r.qty) || 0, remarks: r.remarks, remarks2: r.remarks2 || '', flag: !!r.flag, src: r.src || '' }; })
    };
    var i = reports.findIndex(function (x) { return x.id === rec.id; });
    if (i >= 0) reports[i] = rec; else reports.push(rec);
    if (!save(KEY_REP, reports)) return;
    toast('Tersimpan: ' + st.name + ', ' + fmtDate(date) + ' (' + rec.rows.length + ' baris)');
    draft = null; $('raw').value = ''; $('result').classList.add('hide'); $('editing').classList.add('hide');
    updateCount();
  });

  /* ---------- simpan gabung (tab Calosa Panjaitan & LCC) ---------- */
  function strHash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function joinText(a, b) { if (!b) return a || ''; if (!a) return b; return a.split(' ; ').indexOf(b) >= 0 ? a : a + ' ; ' + b; }
  // LCC: tiap baris punya tanggal sendiri (kosong = tanggal di atasnya) -> simpan per tanggal
  function saveLccByDate(st, formDate) {
    var groups = {}, order = [], all = draft;
    all.rows.forEach(function (r) { var d = r.date || formDate; if (!groups[d]) { groups[d] = []; order.push(d); } groups[d].push(r); });
    order.sort();
    var exist = order.filter(function (d) { return reports.some(function (x) { return x.date === d && x.storeCode === st.code; }); });
    if (exist.length && !confirm('Sudah ada data LCC untuk ' + exist.map(fmtDate).join(', ') + '. Tambahkan ke data itu? Baris dengan brand, segment dan CPU/GPU sama akan digabung qty-nya.')) return;
    var raw = $('raw').value, msgs = [];
    order.forEach(function (d) {
      draft = { rows: groups[d], warnings: [] };
      var r = mergeSave(st, d, { quiet: true, raw: raw, noConfirm: true });
      if (r) msgs.push(fmtDate(d) + ': ' + r.merged + ' digabung, ' + r.added + ' baru');
    });
    draft = all;
    if (!msgs.length) return;
    toast('LCC tersimpan (' + order.length + ' tanggal) · ' + msgs.join(' · '));
    draft = null; $('raw').value = ''; $('result').classList.add('hide'); $('lccPrev').classList.add('hide'); $('lccStatus').textContent = '';
    updateCount();
  }
  function mergeSave(st, date, o) {
    o = o || {};
    var who = mode === 'calosa' ? ((document.querySelector('input[name=promo]:checked') || {}).value || '') : 'LCC';
    if (!who) { toast('Pilih promotor dulu: Hellen atau Fatchu'); $('promoPick').scrollIntoView({ block: 'center' }); return; }
    var raw = o.raw != null ? o.raw : $('raw').value, sig = strHash(who + '|' + raw.trim().replace(/\s+/g, ' ') + '|' + JSON.stringify(draft.rows.map(function (r) { return [r.brand, r.segment, r.cpugpu, r.qty]; })));
    var rec = reports.filter(function (x) { return x.date === date && x.storeCode === st.code; })[0];
    if (rec && (rec.parts || []).indexOf(sig) >= 0 && !confirm('Laporan ' + who + ' yang sama sudah pernah disimpan untuk ' + fmtDate(date) + '. Tambahkan lagi? (qty akan dobel)')) return;
    if (rec && mode === 'lcc' && !o.noConfirm && !confirm('Sudah ada data LCC tanggal ' + fmtDate(date) + ' (' + rec.rows.length + ' baris). Tambahkan ke data itu? Baris dengan brand, segment dan CPU/GPU sama akan digabung qty-nya.')) return;
    learnTypes(draft.rows);
    if (!rec) {
      rec = { id: uid(), date: date, storeCode: st.code, storeName: st.name, branch: st.branch, am: settings.am || SO.AM_NAME, raw: '', rows: [], parts: [] };
      reports.push(rec);
    }
    var merged = 0, added = 0;
    draft.rows.forEach(function (r) {
      var nr = { brand: r.brand, segment: r.segment, cpugpu: r.cpugpu, qty: Number(r.qty) || 0, remarks: (mode === 'calosa' ? who + ': ' : '') + (r.remarks || ''),
        remarks2: r.remarks2 || '', flag: !!r.flag, src: r.src || '' };
      // tanggal sama (1 laporan per tanggal) + brand + segment + CPU/GPU sama -> qty digabung
      var m = nr.segment && nr.cpugpu ? rec.rows.filter(function (x) { return x.brand === nr.brand && x.segment === nr.segment && x.cpugpu === nr.cpugpu; })[0] : null;
      if (m) { m.qty = (Number(m.qty) || 0) + nr.qty; m.remarks = joinText(m.remarks, nr.remarks); m.remarks2 = joinText(m.remarks2, nr.remarks2); m.flag = m.flag || nr.flag; merged++; }
      else { rec.rows.push(nr); added++; }
    });
    rec.raw = (rec.raw ? rec.raw + '\n\n' : '') + '--- ' + who + ' ---\n' + raw;
    rec.parts = (rec.parts || []).concat(sig); rec.savedAt = new Date().toISOString();
    if (!save(KEY_REP, reports)) return;
    if (o.quiet) return { merged: merged, added: added };
    toast((mode === 'calosa' ? who + ' → ' : '') + st.name.split(' - ').slice(0, 2).join(' - ') + ', ' + fmtDate(date) + ': ' + merged + ' baris digabung, ' + added + ' baris baru (total ' + rec.rows.length + ' baris)');
    draft = null; $('raw').value = ''; $('result').classList.add('hide');
    if (mode === 'lcc') { $('lccPrev').classList.add('hide'); $('lccStatus').textContent = ''; }
    updateCount();
  }

  /* ---------- LCC: baca teks dari gambar (Tesseract.js, gratis, tanpa API key) ---------- */
  var tessP = null, tessWorker = null;
  function lccStatus(t) { $('lccStatus').textContent = t; }
  function loadTess() {
    if (window.Tesseract) return Promise.resolve();
    if (!tessP) tessP = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
      s.onload = res; s.onerror = function () { tessP = null; rej(new Error('pembaca teks gagal diunduh (perlu internet sekali di awal)')); };
      document.head.appendChild(s);
    });
    return tessP;
  }
  function getWorker() {
    if (tessWorker) return Promise.resolve(tessWorker);
    return Tesseract.createWorker('eng', 1, { logger: function (m) {
      if (m.status === 'recognizing text') lccStatus('Membaca teks di gambar… ' + Math.round((m.progress || 0) * 100) + '%');
      else if (/load|initializ/i.test(m.status || '')) lccStatus('Menyiapkan pembaca teks… ' + Math.round((m.progress || 0) * 100) + '%');
    } }).then(function (w) { tessWorker = w; return w; });
  }
  // perbesar & ubah ke abu-abu kontras supaya lebih mudah dibaca
  function prepImage(file) {
    return createImageBitmap(file).then(function (bmp) {
      var k = Math.min(3, Math.max(1, 1800 / bmp.width)), c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, c.width, c.height);
      var d = g.getImageData(0, 0, c.width, c.height), p = d.data, lo = 255, hi = 0, i, v;
      for (i = 0; i < p.length; i += 4) { v = 0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2]; p[i] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
      var span = Math.max(1, hi - lo);
      for (i = 0; i < p.length; i += 4) { v = (p[i] - lo) * 255 / span; p[i] = p[i + 1] = p[i + 2] = v; }
      g.putImageData(d, 0, 0);
      return c;
    });
  }
  function readImage(file) {
    if (!file || !/^image\//.test(file.type || '') && !/\.(jpe?g|png|webp)$/i.test(file.name || '')) { toast('File harus gambar (.jpg / .png)'); return; }
    var url = URL.createObjectURL(file);
    $('lccPrev').src = url; $('lccPrev').classList.remove('hide');
    lccStatus('Menyiapkan pembaca teks…');
    loadTess().then(getWorker).then(function (w) { return prepImage(file).then(function (c) { return w.recognize(c); }); })
      .then(function (r) {
        var text = (r.data.text || '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
        if (!text) { lccStatus('Tidak ada teks yang terbaca. Coba gambar yang lebih jelas, atau ketik manual di kotak teks.'); return; }
        $('raw').value = text;
        lccStatus('Selesai dibaca (' + text.split('\n').length + ' baris teks). Cek kotak teks, lalu lihat hasil di bawah.');
        $('btnParse').click();
      }).catch(function (e) { lccStatus('Gagal membaca gambar: ' + e.message); });
  }
  $('lccImg').addEventListener('change', function () { var f = this.files[0]; this.value = ''; readImage(f); });
  document.addEventListener('paste', function (e) {
    if (mode !== 'lcc' || !$('tab-input').classList.contains('on')) return;
    var it = Array.prototype.filter.call((e.clipboardData && e.clipboardData.items) || [], function (x) { return x.kind === 'file' && /^image\//.test(x.type); })[0];
    if (!it) return;
    e.preventDefault(); readImage(it.getAsFile());
  });

  /* ---------- data ---------- */
  function filtered() {
    var f = $('fFrom').value, t = $('fTo').value, s = $('fStore').value;
    return reports.filter(function (r) { return (!f || r.date >= f) && (!t || r.date <= t) && (!s || r.storeCode === s); })
      .sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : a.storeName < b.storeName ? -1 : 1; });
  }
  function updateCount() { $('cnt').textContent = reports.length; }
  function renderList() {
    var list = filtered(), rows = 0, units = 0;
    $('list').innerHTML = list.length ? list.map(function (r) {
      var q = r.rows.reduce(function (a, x) { return a + x.qty; }, 0); rows += r.rows.length; units += q;
      return '<div class="report" data-id="' + r.id + '"><div class="head"><b>' + fmtDate(r.date) + '</b><span>' + esc(r.storeName) + '</span>' +
        '<span class="muted small">' + r.rows.length + ' baris · ' + q + ' unit</span><span class="grow"></span>' +
        '<button class="sm" data-act="edit">Edit</button><button class="sm danger" data-act="del">Hapus</button></div>' +
        (r.rows.length ? '<ul>' + r.rows.map(function (x) {
          return '<li class="' + (x.flag || !x.segment || !x.cpugpu ? 'flag' : '') + '">' + esc(x.brand) + ' · ' + esc(x.segment || '?') + ' · ' + esc(x.cpugpu || '?') + ' · ' + x.qty + ' — ' + esc(x.remarks.split(' | ')[0]) + '</li>';
        }).join('') + '</ul>' : '<div class="small muted">NO SALE / tidak ada baris</div>') + '</div>';
    }).join('') : '<p class="muted">Belum ada data' + (reports.length ? ' untuk filter ini' : '') + '.</p>';
    $('dataSum').textContent = list.length + ' laporan · ' + rows + ' baris · ' + units + ' unit';
  }
  ['fFrom', 'fTo', 'fStore'].forEach(function (id) { $(id).addEventListener('change', renderList); });
  $('list').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var id = b.closest('.report').dataset.id, r = reports.filter(function (x) { return x.id === id; })[0];
    if (b.dataset.act === 'del') {
      if (!confirm('Hapus laporan ' + r.storeName + ' ' + fmtDate(r.date) + '?')) return;
      reports = reports.filter(function (x) { return x.id !== id; }); save(KEY_REP, reports); updateCount(); renderList();
    }
    if (b.dataset.act === 'edit') {
      showTab('input');
      $('store').value = r.storeCode; showStoreInfo(); $('date').value = r.date; $('raw').value = r.raw || '';
      draft = { id: r.id, rows: r.rows.map(function (x) { var y = Object.assign({}, x); y.id = uid(); return y; }), warnings: [], parsed: null };
      $('editing').classList.remove('hide'); renderDraft(); window.scrollTo(0, 0);
    }
  });

  function exportFile(pusat) {
    var list = filtered();
    if (!list.length) { toast('Tidak ada data untuk diexport'); return false; }
    var ds = list.map(function (r) { return r.date; }).sort(), a = ds[0], b = ds[ds.length - 1];
    var g = SO.sellGrid(list, pusat);
    download(XLSXW.build([g, SO.invGrid()]), 
      'Daily Sellout ' + (a === b ? a : a + ' sd ' + b) + (pusat ? ' - Format Pusat' : ' - Semua Brand') + '.xlsx', g.merged);
    return true;
  }
  $('btnExport').addEventListener('click', function () { exportFile(false); });
  $('btnExportPusat').addEventListener('click', function () { exportFile(true); });
  $('btnExportBoth').addEventListener('click', function () { if (exportFile(false)) setTimeout(function () { exportFile(true); }, 700); });

  /* ---------- tab Format Pusat: konversi file lama ---------- */
  var old = null;   // { file, sheets, only, res }
  $('oldFile').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return;
    this.value = '';
    $('oldInfo').textContent = 'Membaca ' + f.name + '…';
    var p = /\.csv$/i.test(f.name) ? f.text().then(XLSXR.readCsv) : f.arrayBuffer().then(XLSXR.read);
    p.then(function (sheets) {
      old = { file: f.name.replace(/\.(xlsx|csv)$/i, ''), sheets: sheets };
      var det = SO.convertWorkbook(sheets, { only: [] }, typeDict).sheets.filter(function (s) { return s.kind; });
      if (!det.length) { old = null; $('oldInfo').textContent = 'Tidak ketemu tabel sellout/inventory di ' + f.name + ' (judul kolom seperti Date, Brand, Segment, CPU/GPU, Qty).'; renderOld(); return; }
      // default: sheet sellout pertama + semua inventory (sheet sellout lain sering salinan)
      var firstSell = det.filter(function (s) { return s.kind === 'sellout'; })[0];
      old.only = det.filter(function (s) { return s.kind === 'inventory' || s === firstSell; }).map(function (s) { return s.name; });
      old.det = det;
      $('oldInfo').textContent = f.name + ' · ' + det.length + ' tabel ditemukan';
      convertOld();
    }).catch(function (e) { old = null; $('oldInfo').textContent = 'Gagal membaca file: ' + e.message; renderOld(); });
  });
  function convertOld() {
    var dict = Object.assign({}, typeDict);
    old.res = SO.convertWorkbook(old.sheets, { only: old.only }, dict);
    old.det.forEach(function (d) { var s = old.res.sheets.filter(function (x) { return x.name === d.name; })[0]; d.n = s.n || d.n; d.rejected = s.rejected; });
    renderOld();
  }
  function renderOld() {
    $('oldBtns').classList.toggle('hide', !old);
    if (!old) { $('oldSheets').innerHTML = ''; $('oldSum').innerHTML = ''; $('oldTable').innerHTML = ''; return; }
    $('oldSheets').innerHTML = old.det.map(function (d) {
      return '<label class="chip"><input type="checkbox" data-sheet="' + esc(d.name) + '" style="display:inline;width:auto;margin:0 4px 0 0"' + (old.only.indexOf(d.name) >= 0 ? ' checked' : '') + '>' +
        esc(d.name) + ' <span class="muted">(' + (d.kind === 'inventory' ? 'inventory' : 'sellout') + (d.n ? ', ' + d.n + ' baris' : '') + ')</span></label>';
    }).join('') + (old.det.filter(function (d) { return d.kind === 'sellout'; }).length > 1 ? '<span class="small muted">Ada lebih dari 1 sheet sellout; yang dicentang saja yang dipakai (hindari dobel).</span>' : '');
    var r = old.res, all = r.sell.concat(r.inv), chg = all.filter(function (x) { return x.changed; }).length, fl = all.filter(function (x) { return x.flag; }).length;
    var rej = old.det.reduce(function (a, d) { return a + (d.rejected || 0); }, 0);
    $('oldSum').innerHTML = '<span class="chip">Sellout: <b>' + r.sell.length + '</b> baris</span>' + (r.inv.length ? '<span class="chip">Inventory: <b>' + r.inv.length + '</b></span>' : '') +
      (function () { var m = SO.sellGrid(SO.asReports(r.sell), true).merged; return m ? '<span class="chip">Kembar Calosa Panjaitan digabung: <b>' + m + '</b></span>' : ''; })() +
      '<span class="chip">Disesuaikan: <b>' + chg + '</b></span><span class="chip' + (fl ? ' need' : '') + '">Perlu dicek: <b>' + fl + '</b></span>' + (rej ? '<span class="chip">Status ditolak dilewati: ' + rej + '</span>' : '');
    var only = $('oldOnlyChg').checked, rows = r.sell.filter(function (x) { return !only || x.changed || x.flag; });
    var head = '<thead><tr><th>Date</th><th>FS Name</th><th>Brand</th><th>Segment</th><th>CPU/GPU</th><th>Qty</th><th>Catatan konversi</th></tr></thead>';
    $('oldTable').innerHTML = head + '<tbody>' + rows.slice(0, 300).map(function (x) {
      var pb = SO.pusatBrand(x.brand);
      return '<tr class="' + (x.flag ? 'need' : '') + '"><td>' + esc(x.date) + '</td><td>' + esc(x.storeName) + '</td><td><b>' + esc(pb) + '</b>' + (pb !== x.brand ? '<div class="small muted">asli: ' + esc(x.brand) + '</div>' : '') +
        '</td><td>' + esc(x.segment) + '</td><td>' + esc(x.cpugpu) + '</td><td>' + x.qty + '</td><td class="small">' + esc(x.notes.join('; ')) + '</td></tr>';
    }).join('') + (rows.length > 300 ? '<tr><td colspan="7" class="muted">… ' + (rows.length - 300) + ' baris lagi (semua ikut di file Excel)</td></tr>' : '') + '</tbody>';
  }
  $('oldSheets').addEventListener('change', function (e) {
    var cb = e.target; if (!cb.dataset.sheet) return;
    old.only = old.only.filter(function (n) { return n !== cb.dataset.sheet; });
    if (cb.checked) old.only.push(cb.dataset.sheet);
    convertOld();
  });
  $('oldOnlyChg').addEventListener('change', renderOld);
  function exportOld(pusat) {
    if (!old || !old.res.sell.length && !old.res.inv.length) { toast('Belum ada data dari file'); return; }
    var g = SO.sellGrid(SO.asReports(old.res.sell), pusat);
    download(XLSXW.build([g, SO.invGrid(old.res.inv)]), old.file + (pusat ? ' - Format Pusat' : ' - Semua Brand') + '.xlsx', g.merged);
  }
  $('btnOldPusat').addEventListener('click', function () { exportOld(true); });
  $('btnOldAll').addEventListener('click', function () { exportOld(false); });

  /* ---------- tab Inventory: Rapikan & Hitungkan ---------- */
  $('invSubtabs').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    document.querySelectorAll('#invSubtabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
    document.querySelectorAll('#tab-inv .sub').forEach(function (x) { x.classList.toggle('on', x.id === 'sub-' + b.dataset.sub); });
  });
  function readAny(f) { return /\.csv$/i.test(f.name) ? f.text().then(XLSXR.readCsv) : f.arrayBuffer().then(XLSXR.read); }
  function baseName(f) { return f.name.replace(/\.(xlsx|csv)$/i, ''); }

  var rp = null;
  $('rpFile').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return; this.value = '';
    $('rpInfo').textContent = 'Membaca ' + f.name + '…';
    readAny(f).then(function (sheets) {
      var res = SO.invRapikan(sheets);
      if (!res) throw new Error('tidak ketemu kolom tipe (Model_Name / Nama Produk / Type)');
      rp = { file: baseName(f), res: res, group: SO.invRapikanGroup(res) };
      renderGroup('rp', rp.group.header, rp.group.rows.map(function (r) { return { cells: r.cells, flag: r.flag }; }), rp.group.numHeaders.length);
      $('rpInfo').textContent = f.name + ' · sheet ' + res.sheet;
      $('rpSum').innerHTML = '<span class="chip">Procesor: <b>' + rp.group.rows.length + '</b> baris</span><span class="chip">SKU: <b>' + res.rows.length + '</b></span><span class="chip' + (res.flagged ? ' need' : '') + '">Perlu dicek: <b>' + res.flagged + '</b></span>' + (res.accessory ? '<span class="chip">Aksesori dibuang: <b>' + res.accessory + '</b></span>' : '');
      $('rpBtns').classList.remove('hide');
      var n = res.header.length;
      $('rpTable').innerHTML = '<thead><tr>' + res.header.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '<th>Catatan</th></tr></thead><tbody>' +
        res.rows.slice(0, 400).map(function (r) {
          return '<tr class="' + (r.flag ? 'need' : '') + '">' + r.cells.map(function (v, i) { return '<td' + (i >= n - 2 ? ' style="font-weight:600"' : '') + '>' + esc(v) + '</td>'; }).join('') +
            '<td class="small muted">' + esc(r.notes.join('; ')) + '</td></tr>';
        }).join('') + '</tbody>';
    }).catch(function (e) { rp = null; renderGroup('rp'); $('rpBtns').classList.add('hide'); $('rpSum').innerHTML = ''; $('rpTable').innerHTML = ''; $('rpInfo').textContent = 'Gagal: ' + e.message; });
  });
  $('btnRp').addEventListener('click', function () { if (rp) download(XLSXW.build([SO.invRapikanGroupGrid(rp.group), SO.invRapikanGrid(rp.res)]), rp.file + ' - Rapi.xlsx'); });

  // tabel ringkas per procesor (kolom angka rata kanan, baris TOTAL di bawah)
  function renderGroup(p, header, rows, nNum) {
    var show = !!header;
    $(p + 'GTitle').classList.toggle('hide', !show); $(p + 'Det').classList.toggle('hide', !show);
    if (!show) { $(p + 'Group').innerHTML = ''; return; }
    var isNum = function (i) { return i >= 1 && i <= nNum; };
    var tot = header.map(function (h, i) { return i === 0 ? 'TOTAL' : isNum(i) ? rows.reduce(function (a, r) { return a + (Number(r.cells[i]) || 0); }, 0) : ''; });
    $(p + 'Group').innerHTML = '<thead><tr>' + header.map(function (h, i) { return '<th' + (isNum(i) ? ' class="num"' : '') + '>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr class="' + (r.flag ? 'need' : '') + '">' + r.cells.map(function (v, i) {
          return '<td' + (isNum(i) ? ' class="num"' : i === r.cells.length - 1 ? ' class="small muted"' : '') + '>' + (i === 0 ? '<b>' + esc(v) + '</b>' : esc(v)) + '</td>';
        }).join('') + '</tr>';
      }).join('') + '<tr>' + tot.map(function (v, i) { return '<td' + (isNum(i) ? ' class="num"' : '') + '><b>' + esc(v) + '</b></td>'; }).join('') + '</tr></tbody>';
  }

  var hi = { inv: null, so: null };
  ['hiInv', 'hiSo'].forEach(function (id) {
    $(id).addEventListener('change', function () {
      var f = this.files[0]; if (!f) return; this.value = '';
      var lbl = this.parentNode;
      readAny(f).then(function (sheets) {
        hi[id === 'hiInv' ? 'inv' : 'so'] = { file: baseName(f), sheets: sheets };
        if (id === 'hiSo') hi.store = '';
        lbl.firstChild.textContent = (id === 'hiInv' ? '1. Inventory: ' : '2. Sellout: ') + f.name;
        runHitung();
      }).catch(function (e) { $('hiInfo').textContent = 'Gagal membaca ' + f.name + ': ' + e.message; });
    });
  });
  function runHitung() {
    if (!hi.inv || !hi.so) { $('hiInfo').textContent = 'Upload ' + (!hi.inv ? 'file inventory minggu lalu' : 'file sellout minggu lalu') + '.'; return; }
    var store = hi.store || '';
    var res = SO.invHitungPusat(hi.inv.sheets, hi.so.sheets, store);
    hi.res = res;
    var clear = function (msg) { $('hiGTitle').classList.add('hide'); $('hiDet').classList.add('hide'); $('hiGroup').innerHTML = ''; $('hiTable').innerHTML = ''; $('hiBtns').classList.add('hide'); $('hiSum').innerHTML = ''; $('hiInfo').textContent = msg; };
    if (res.error) { clear(res.error); return; }
    // file sellout berisi beberapa toko -> pilih toko
    var codes = Object.keys(res.so.stores);
    $('hiStoreWrap').classList.toggle('hide', codes.length < 2);
    if (codes.length >= 2) {
      $('hiStore').innerHTML = '<option value="">— semua toko (' + codes.length + ') —</option>' + codes.map(function (c) {
        var s = storeByCode(c); return '<option value="' + esc(c) + '"' + (c === store ? ' selected' : '') + '>' + esc(s ? s.name : c) + ' (' + res.so.stores[c] + ' baris)</option>';
      }).join('');
    }
    var t = function (k) { return res.rows.reduce(function (a, x) { return a + x[k]; }, 0); };
    var lbl = function (inf) { return inf.sheet + ', ' + inf.format; };
    $('hiInfo').textContent = 'Inventory: ' + hi.inv.file + ' (' + lbl(res.inv) + ') · Sellout: ' + hi.so.file + ' (' + lbl(res.so) + ')';
    var extra = res.rows.filter(function (r) { return r.extra; }).length, minus = res.rows.filter(function (r) { return r.end < 0; }).length, unk = res.rows.filter(function (r) { return !r.seg || !r.cg; }).length;
    $('hiSum').innerHTML = '<span class="chip">Stok minggu lalu: <b>' + t('stock') + '</b></span><span class="chip">Sellout: <b>' + t('sold') + '</b></span><span class="chip">Stok akhir: <b>' + t('end') + '</b></span>' +
      (codes.length >= 2 && !store ? '<span class="chip need">Sellout berisi ' + codes.length + ' toko, pilih tokonya di atas</span>' : '') +
      (extra ? '<span class="chip need">Sellout tanpa stok: <b>' + extra + '</b></span>' : '') + (minus ? '<span class="chip need">Hasil minus: <b>' + minus + '</b></span>' : '') +
      (unk ? '<span class="chip need">Belum diketahui: <b>' + unk + '</b></span>' : '') +
      (res.so.nonAsus ? '<span class="chip">Sellout non-ASUS dilewati: ' + res.so.nonAsus + '</span>' : '') + ((res.inv.acc + res.so.acc) ? '<span class="chip">Aksesori dibuang: ' + (res.inv.acc + res.so.acc) + '</span>' : '');
    $('hiBtns').classList.remove('hide'); $('hiGTitle').classList.remove('hide'); $('hiDet').classList.remove('hide');
    var U = '(belum diketahui)';
    $('hiGroup').innerHTML = '<thead><tr><th>Segment</th><th>CPU/GPU</th><th class="num">Inventory Qty (On Hand)</th></tr></thead><tbody>' +
      res.rows.map(function (r) { return '<tr class="' + (r.flag ? 'need' : '') + '"><td>' + esc(r.seg || U) + '</td><td>' + esc(r.cg || U) + '</td><td class="num"><b>' + r.end + '</b></td></tr>'; }).join('') +
      '<tr><td><b>TOTAL</b></td><td></td><td class="num"><b>' + t('end') + '</b></td></tr></tbody>';
    $('hiTable').innerHTML = '<thead><tr><th>Segment</th><th>CPU/GPU</th><th class="num">Stok mg lalu</th><th class="num">Sellout</th><th class="num">Hasil</th><th>Keterangan</th><th>SKU di stok</th><th>SKU terjual</th></tr></thead><tbody>' +
      res.rows.map(function (r) {
        return '<tr class="' + (r.flag ? 'need' : '') + '"><td>' + esc(r.seg || U) + '</td><td>' + esc(r.cg || U) + '</td><td class="num">' + r.stock + '</td><td class="num">' + r.sold + '</td><td class="num"><b>' + r.end + '</b></td>' +
          '<td class="small">' + esc(r.note) + '</td><td class="small muted">' + esc(r.skusInv.join(', ')) + '</td><td class="small muted">' + esc(r.skusSo.join(', ')) + '</td></tr>';
      }).join('') + '</tbody>';
  }
  $('hiStore').addEventListener('change', function () { hi.store = this.value; runHitung(); });
  $('btnHi').addEventListener('click', function () {
    if (!hi.res || hi.res.error) return;
    var s = storeByCode(hi.store || '');
    download(XLSXW.build([SO.invPusatGrid(hi.res)]), hi.inv.file + (s ? ' - ' + s.name.split(' - ')[0] : '') + ' - Stok Akhir.xlsx');
  });

  /* ---------- tab Format Pusat ---------- */
  function renderPusat() {
    var list = filtered(), f = $('fFrom').value, t = $('fTo').value, s = storeByCode($('fStore').value);
    $('pusatFilter').textContent = 'Data: ' + (f || t ? (f ? fmtDate(f) : 'awal') + ' s/d ' + (t ? fmtDate(t) : 'akhir') : 'semua tanggal') +
      ' · ' + (s ? s.name : 'semua toko') + ' (atur filter di tab Data)';
    var sum = {}, rows = [];
    list.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }).forEach(function (rp) {
      rp.rows.forEach(function (r) {
        var pb = SO.pusatBrand(r.brand);
        sum[pb] = (sum[pb] || 0) + (Number(r.qty) || 0);
        rows.push('<tr><td>' + fmtDate(rp.date) + '</td><td>' + esc(rp.storeName) + '</td><td><b>' + esc(pb) + '</b>' +
          (pb !== r.brand ? '<div class="small muted">asli: ' + esc(r.brand) + '</div>' : '') + '</td><td>' + esc(r.segment) + '</td><td>' + esc(r.cpugpu) + '</td><td>' + r.qty + '</td></tr>');
      });
    });
    $('pusatSum').innerHTML = Object.keys(sum).length ? SO.BIG5.concat(['Local Brand']).filter(function (b) { return sum[b]; })
      .map(function (b) { return '<span class="chip">' + esc(b) + ': <b>' + sum[b] + '</b></span>'; }).join('') : '';
    $('pusatRows').innerHTML = rows.join('') || '<tr><td colspan="6" class="muted">Belum ada data.</td></tr>';
  }
  function download(blob, name, merged) {
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    toast('Diunduh: ' + name + (merged ? ' (' + merged + ' baris kembar Calosa Panjaitan digabung)' : ''));
  }
  $('btnBackup').addEventListener('click', function () {
    download(new Blob([JSON.stringify({ app: 'sellout-konverter', v: 1, reports: reports, specCache: specCache, typeDict: typeDict }, null, 1)], { type: 'application/json' }),
      'backup-sellout-' + new Date().toISOString().slice(0, 10) + '.json');
  });
  $('fRestore').addEventListener('change', function () {
    var f = this.files[0]; if (!f) return;
    f.text().then(function (t) {
      var j = JSON.parse(t);
      if (!j || !Array.isArray(j.reports)) throw new Error('bukan file backup aplikasi ini');
      var ids = {}; reports.forEach(function (r) { ids[r.id] = 1; });
      var add = j.reports.filter(function (r) { return !ids[r.id]; });
      reports = reports.concat(add); Object.assign(specCache, j.specCache || {}); Object.assign(typeDict, j.typeDict || {});
      save(KEY_REP, reports); save(KEY_SPEC, specCache); save(KEY_DICT, typeDict); renderDict(); updateCount(); renderList();
      toast('Restore: ' + add.length + ' laporan ditambahkan');
    }).catch(function (e) { toast('Restore gagal: ' + e.message); });
    this.value = '';
  });
  $('btnWipe').addEventListener('click', function () {
    if (!reports.length) return;
    if (!confirm('Hapus SEMUA ' + reports.length + ' laporan dari perangkat ini? Tidak bisa dibatalkan. (Saran: Backup dulu)')) return;
    reports = []; save(KEY_REP, reports); updateCount(); renderList();
  });

  /* ---------- pengaturan ---------- */
  $('sAm').value = settings.am || SO.AM_NAME; $('sKey').value = settings.apiKey || ''; $('sModel').value = settings.model || 'gemini-2.5-flash';
  $('btnSaveSet').addEventListener('click', function () {
    settings.am = $('sAm').value.trim() || SO.AM_NAME; settings.apiKey = $('sKey').value.trim(); settings.model = $('sModel').value.trim() || 'gemini-2.5-flash';
    save(KEY_SET, settings); showStoreInfo(); markKey(); $('setMsg').textContent = 'Tersimpan.';
  });

  /* ---------- kamus tipe (diingat dari isian manual & hasil Gemini) ---------- */
  function classToCpuText(c) {
    if (/^i\d$/.test(c)) return 'Intel Core ' + c;
    if (/^R\d$/.test(c)) return 'AMD Ryzen ' + c.slice(1);
    return c;   // Celeron, Athlon, Qualcomm
  }
  function learnTypes(rows) {
    var n = 0;
    rows.forEach(function (r) {
      if (!r.needsLookup || r.fromDict || !r.cpugpu || r.cpugpu === 'N/A' || !r.model) return;
      var gpu = /^(RTX)?\d{4}|Radeon|Above/.test(r.cpugpu);
      typeDict[SO.typeKey(r.brandRaw || r.brand, r.model)] = {
        model: (r.brandRaw || r.brand) + ' ' + SO.typeName(r.model), segment: r.segment,
        gpuType: gpu ? 'dedicated' : 'integrated', gpuText: gpu ? (r.cpugpu === 'Radeon' ? 'Radeon' : 'RTX ' + r.cpugpu.replace(/^RTX/, '').replace(' & Above', '')) : '',
        cpuText: gpu ? '' : classToCpuText(r.cpugpu), spec: r.remarks2 || '', source: 'input manual', at: new Date().toISOString().slice(0, 10)
      };
      n++;
    });
    if (n) { save(KEY_DICT, typeDict); renderDict(); }
  }
  function renderDict() {
    var keys = Object.keys(typeDict).sort();
    $('dictList').innerHTML = keys.length ? keys.map(function (k) {
      var d = typeDict[k];
      return '<tr><td>' + esc(d.model) + '</td><td>' + esc(d.gpuType === 'dedicated' ? 'GPU ' + d.gpuText : 'CPU ' + d.cpuText) + '</td><td>' + esc(d.source) +
        '</td><td><button class="sm danger" data-k="' + esc(k) + '">Hapus</button></td></tr>';
    }).join('') : '<tr><td colspan="4" class="muted">Belum ada. Tipe yang kamu isi CPU/GPU-nya manual atau dicek Gemini akan tersimpan di sini.</td></tr>';
  }
  $('dictList').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    delete typeDict[b.dataset.k]; save(KEY_DICT, typeDict); renderDict();
  });
  renderDict();

  /* ---------- cek spesifikasi (Gemini + Google Search) ---------- */
  function cacheKey(s) { return String(s || '').toUpperCase().replace(/\s+/g, ' ').trim(); }
  function checkSpec(rows, single) {
    if (!settings.apiKey) { toast('Isi Gemini API key di Pengaturan dulu'); showTab('set'); return; }
    var btn = $('btnSpecAll'); btn.disabled = true;
    var i = 0, ok = 0;
    (function next() {
      if (i >= rows.length) { btn.disabled = false; btn.textContent = 'Cek spesifikasi (Gemini)'; renderDraft(); toast('Cek spesifikasi selesai: ' + ok + '/' + rows.length); return; }
      var r = rows[i++];
      btn.textContent = 'Mengecek ' + i + '/' + rows.length + '…';
      if (r.flag && single && !confirm('Remarks baris ini bertanda spesifikasi kurang lengkap. Tetap coba cek?')) { next(); return; }
      askGemini(r).then(function (res) {
        ok++;
        if (!res.found) { r.remarks2 = 'AI: TIDAK DITEMUKAN - ' + (res.reason || 'tipe tidak bisa dipastikan'); return; }
        var info = {
          model: res.model || r.src, cpuText: res.cpu || '', gpuType: /dedicated/i.test(res.gpu_type) ? 'dedicated' : 'integrated', gpuText: res.gpu || '',
          spec: 'AI: ' + [res.model, res.cpu, res.ram && 'RAM ' + res.ram, res.storage && 'SSD ' + res.storage,
            'GPU ' + (/dedicated/i.test(res.gpu_type) ? 'dedicated ' : 'integrated ') + (res.gpu || ''), res.display, res.source && 'Sumber: ' + res.source].filter(Boolean).join(' | '),
          source: 'Gemini' + (res.source ? ' (' + res.source + ')' : ''), at: new Date().toISOString().slice(0, 10)
        };
        specCache[cacheKey(r.src)] = info.spec; save(KEY_SPEC, specCache);
        if (r.needsLookup && r.model) {
          // tipe tanpa spesifikasi: simpan ke kamus lalu hitung ulang barisnya
          typeDict[SO.typeKey(r.brandRaw, r.model)] = info; save(KEY_DICT, typeDict); renderDict();
          var nr = SO.makeRow(r.brandRaw, r.model, r.qty, typeDict);
          ['segment', 'cpugpu', 'remarks', 'remarks2', 'flag', 'full', 'fromDict'].forEach(function (k) { r[k] = nr[k]; });
          if (!r.cpugpu) r.note = 'Hasil cek: ' + (info.gpuType === 'dedicated' ? 'GPU ' + info.gpuText : 'CPU ' + info.cpuText) + ' tidak ada di daftar CPU/GPU, pilih manual';
        } else {
          r.remarks2 = info.spec;
          if (!r.cpugpu) SO.applyInfo(r, info);
        }
      }).catch(function (e) { r.remarks2 = r.remarks2 || ''; toast('Gagal: ' + e.message); }).then(function () { renderDraft(); next(); });
    })();
  }
  function askGemini(r) {
    var prompt = 'Kamu membantu merapikan data penjualan laptop di Indonesia.\n' +
      'Teks dari laporan toko: "' + (r.src || r.remarks.split(' | ')[0]) + '" (brand: ' + r.brand + ').\n' +
      'Cari di internet spesifikasi resmi tipe ini, terutama prosesornya dan apakah GPU-nya integrated atau dedicated. JANGAN MENGARANG.\n' +
      'Jawab HANYA satu objek JSON, tanpa teks lain, dengan kunci:\n' +
      '{"found": true/false, "reason": "alasan jika tidak ketemu / varian yang mungkin", "model": "nama model lengkap", "cpu": "prosesor, mis. Intel Core i3-1315U", ' +
      '"gpu_type": "integrated" atau "dedicated", "gpu": "nama GPU, mis. NVIDIA GeForce RTX 3050 atau Intel UHD Graphics", "ram": "mis. 8GB", "storage": "mis. 512GB", "display": "mis. 14\\" FHD IPS", "source": "domain sumber"}\n' +
      'Jika teks tidak cukup untuk memastikan satu model yang spesifik (atau tipe punya beberapa varian prosesor berbeda), isi "found": false.';
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(settings.model || 'gemini-2.5-flash') + ':generateContent';
    return fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': settings.apiKey },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], tools: [{ google_search: {} }], generationConfig: { temperature: 0 } })
    }).then(function (res) {
      return res.json().then(function (j) {
        if (!res.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + res.status));
        var c = j.candidates && j.candidates[0], parts = (c && c.content && c.content.parts) || [];
        var txt = parts.map(function (p) { return p.text || ''; }).join(' ').replace(/\s+/g, ' ').trim();
        var js = txt.match(/\{[\s\S]*\}/);
        if (!js) throw new Error('jawaban Gemini bukan JSON');
        return JSON.parse(js[0]);
      });
    });
  }

  /* ---------- tarik & lepas file ke semua tombol upload (klik pilih file tetap bisa) ---------- */
  function okType(file, accept) {
    if (!accept) return true;
    var name = file.name.toLowerCase();
    return accept.split(',').some(function (a) { a = a.trim().toLowerCase(); return a.charAt(0) === '.' ? name.slice(-a.length) === a : file.type === a; });
  }
  document.querySelectorAll('label.filebtn').forEach(function (lbl) {
    var input = lbl.querySelector('input[type=file]'), depth = 0;
    if (!input) return;
    lbl.addEventListener('dragenter', function (e) { e.preventDefault(); depth++; lbl.classList.add('dragover'); });
    lbl.addEventListener('dragover', function (e) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
    lbl.addEventListener('dragleave', function () { if (--depth <= 0) { depth = 0; lbl.classList.remove('dragover'); } });
    lbl.addEventListener('drop', function (e) {
      e.preventDefault(); e.stopPropagation(); depth = 0; lbl.classList.remove('dragover');
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!f) return;
      if (!okType(f, input.getAttribute('accept'))) { toast('File harus ' + input.getAttribute('accept').split(',').filter(function (a) { return a.charAt(0) === '.'; }).join(' / ')); return; }
      if (e.dataTransfer.files.length > 1) toast('Hanya file pertama yang dipakai: ' + f.name);
      var dt = new DataTransfer(); dt.items.add(f);
      input.files = dt.files;
      input.dispatchEvent(new Event('change'));
    });
  });
  // file yang dilepas di luar kotak upload jangan sampai dibuka browser (data di halaman bisa hilang)
  window.addEventListener('dragover', function (e) { e.preventDefault(); });
  window.addEventListener('drop', function (e) { e.preventDefault(); });

  function markKey() { document.body.classList.toggle('nokey', !settings.apiKey); }   // tombol Gemini hanya muncul jika ada API key
  markKey();
  $('elsDbInfo').textContent = window.SO_ELS_DB ? SO_ELS_DB.n + ' laptop · tanggal ' + SO_ELS_DB.date : 'data belum dimuat';
  $('asusDbInfo').textContent =window.SO_ASUS_DB ? SO_ASUS_DB.n + ' tipe · ' + SO_ASUS_DB.date : 'data belum dimuat';
  updateCount();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
  window.SELLOUT_APP = { get reports() { return reports; }, get draft() { return draft; } };   // pengait tes
})();
