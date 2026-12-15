"""Tạo trang thử: chèn kho dữ liệu giả + user giả + downloads giả + kịch bản thử vào file HTML.
Dùng: python mk.py <app.html> <real|demo> <test.js> <out.html> [backup.json]"""
import sys, json, os
here = os.path.dirname(os.path.abspath(__file__))
app, storeKind, testjs, out = sys.argv[1:5]
html = open(app, encoding='utf-8').read()
S = {}
if storeKind == 'real':
    d = json.load(open(sys.argv[5], encoding='utf-8'))
    for c in d['companies']:
        c = dict(c); rows = c.pop('rows')
        S['companies/' + c['id']] = c
        by = {}
        for r in rows: by.setdefault((r.get('date') or '')[:7] or 'none', []).append(r)
        for k, v in by.items(): S[f"companies/{c['id']}/rows/{k}"] = {'rows': v}
else:
    def co(name, mst, nhom, han):
        return {"name": name, "mst": mst, "pp": "kt", "nhom": nhom, "hanSD": han, "goi": "Kê khai thuế nhà thầu", "loaiHinh": "Doanh nghiệp", "upd": 1,
                "cfg": {"base": "net", "vm": "gop", "v": 10, "t": 5, "ky": "thang", "fx": "", "m2": 1}, "st": {}, "docs": {}}
    def rows(d, a):
        return {"rows": [{"id": "r" + d, "src": "test", "date": d, "txid": "1-" + d, "account": "1", "amount": a, "cur": "VND", "fx": "", "include": True, "note": "", "taxed": False}]}
    S = {
     "companies/c1": co("CÔNG TY TNHH THỬ NGHIỆM MỘT", "0100000001", "KH kế toán", "2025-12-31"),
     "companies/c1/rows/2026-11": rows("2026-11-05", 10000000),
     "companies/c2": co("CÔNG TY CỔ PHẦN THỬ NGHIỆM HAI", "0100000002", "", "2027-06-30"),
     "companies/c2/rows/2026-12": rows("2026-12-02", 4000000),
     "companies/c2/rows/2026-11": rows("2026-11-20", 2000000),
     "companies/c3": co("CÔNG TY TNHH BA", "0100000003", "KH kế toán", "2026-12-31"),
     "members/u_staff": {"role": "staff", "cos": ["c2"]},
     "members/u_kh": {"role": "kh", "cos": ["c1"]},
     "reports/u_kh": {"upd": 1765000000000, "cos": [{"id": "c1", "name": "CÔNG TY TNHH THỬ NGHIỆM MỘT", "mst": "0100000001", "per": [{"k": "2026-11", "n": 1, "A": 10000000, "dtG": 11764706, "V": 1176471, "dtT": 11764706, "T": 588235, "st": "tk", "docs": 3}]}]},
     "requests/u_new": {"at": 1765000000000},
    }
mock = open(os.path.join(here, 'mock.js'), encoding='utf-8').read().replace('__STORE__', json.dumps(S, ensure_ascii=False))
helpers = open(os.path.join(here, 'helpers.js'), encoding='utf-8').read()
body = open(testjs, encoding='utf-8').read()
test = ('<script>addEventListener("load",async()=>{' + helpers + '\ntry{\n' + body +
        '\n}catch(e){R.EXC=e.message+" "+(e.stack||"").split("\\n")[1]}R.jsErrors=window.__err;document.title="RESULT "+JSON.stringify(R)})</script>')
html = html.replace('<head>', '<head><script>' + mock + '</script>', 1)
i = html.rfind('</body>'); html = html[:i] + test + html[i:]
open(out, 'w', encoding='utf-8').write(html)
