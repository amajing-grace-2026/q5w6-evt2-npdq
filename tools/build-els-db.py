"""build-els-db.py - ambil tipe & spesifikasi laptop dari Excel Pricelist ELS (tanpa harga) -> els-db.js
Jalankan (WSL):  /home/ux3405/venvs/excel/bin/python tools/build-els-db.py "/mnt/d/Asus/Pricelist/AGP/Els/Pricelist_ELS_<tgl>.xlsx"
"""
import json, os, re, sys, openpyxl
src = sys.argv[1]
wb = openpyxl.load_workbook(src, read_only=True)
rows = list(wb['Pricelist ELS'].iter_rows(values_only=True))
hdr, data = rows[0], rows[1:]
col = {h: i for i, h in enumerate(hdr)}
m = re.search(r'(\d{1,2})-(\w{3})-(\d{4})', os.path.basename(src))
date = ' '.join(m.groups()) if m else ''
items = []
for r in data:
    if r[col['Kategori']] != 'Laptop' or not r[col['Tipe Lengkap']]:
        continue
    items.append([r[col['Brand']] or '', str(r[col['Tipe Lengkap']]).strip(), str(r[col['Spesifikasi Lengkap']] or '').strip(), str(r[col['CPU']] or '')])
out = ('/* Dibuat otomatis oleh tools/build-els-db.py dari Pricelist ELS (tanpa harga). Jangan edit manual. */\n'
       'var SO_ELS_DB = ' + json.dumps({'date': date, 'n': len(items), 'items': items}, ensure_ascii=False) + ';\n'
       "if (typeof globalThis !== 'undefined') globalThis.SO_ELS_DB = SO_ELS_DB;\n")
dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'els-db.js')
open(dst, 'w', encoding='utf-8').write(out)
print('els-db.js:', len(items), 'laptop,', len(out) // 1024, 'KB, tanggal', date)
