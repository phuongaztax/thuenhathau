/* Lớp nối: cung cấp window.claude.use('db' | 'user' | 'downloads') cho ứng dụng HTML
   bằng API của máy chủ riêng (thay cho kho dữ liệu của Claude). Chạy TRƯỚC script ứng dụng. */
(function () {
  'use strict';
  var ME = window.__TNT || {};
  var LSK = ['meta-fct-multi-v1', 'meta-fct-v1'];

  /* Mỗi người dùng một vùng dữ liệu trên máy: đổi tài khoản trên cùng trình duyệt thì cất dữ liệu người trước đi */
  try {
    var last = localStorage.getItem('tnt-srv-user');
    if (last !== ME.id) {
      if (last) {
        var keep = {};
        LSK.forEach(function (k) { var v = localStorage.getItem(k); if (v != null) keep[k] = v; });
        try { localStorage.setItem('tnt-srv-keep-' + last, JSON.stringify(keep)); } catch (e) { }
      }
      LSK.forEach(function (k) { localStorage.removeItem(k); });
      var mine = localStorage.getItem('tnt-srv-keep-' + ME.id);
      if (mine) {
        var o = JSON.parse(mine);
        Object.keys(o).forEach(function (k) { if (LSK.indexOf(k) >= 0) localStorage.setItem(k, o[k]); });
        localStorage.removeItem('tnt-srv-keep-' + ME.id);
      }
      localStorage.setItem('tnt-srv-user', ME.id);
    }
  } catch (e) { }

  function err(code, msg) { var e = new Error(msg || code); e.code = code; return e; }

  async function api(url, body) {
    var r;
    try {
      r = await fetch(url, body === undefined ? { credentials: 'same-origin' } : {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-TNT': '1' }, body: JSON.stringify(body)
      });
    } catch (e) { throw err('unavailable', 'Không kết nối được máy chủ'); }
    var j = null; try { j = await r.json(); } catch (e) { }
    if (r.status === 401) { location.href = '/dang-nhap'; throw err('unauthenticated'); }
    if (!r.ok) throw err((j && j.error) || 'server_error', (j && j.message) || ('Lỗi ' + r.status));
    return j;
  }

  function snap(id, exists, data) { return { id: id, exists: exists, data: function () { return data; } }; }
  var lastSeg = function (p) { var s = String(p).split("/"); return s[s.length - 1]; };

  var db = Object.freeze({
    doc: function (p) {
      return {
        get: async function () { var r = await api('/api/db', { op: 'get', path: p }); return snap(lastSeg(p), r.exists, r.exists ? r.data : undefined); },
        set: async function (v) { await api('/api/db', { op: 'set', path: p, data: v }); },
        delete: async function () { await api('/api/db', { op: 'delete', path: p }); }
      };
    },
    collection: function (p) {
      return {
        get: async function () { var r = await api('/api/db', { op: 'list', path: p }); return { docs: r.docs.map(function (d) { return snap(d.id, true, d.data); }) }; }
      };
    }
  });

  var user = Object.freeze({
    id: async function () { return ME.id; },
    isOwner: async function () { return !!ME.isOwner; },
    canEdit: async function () { return false; },
    profiles: async function (ids) { return api('/api/profiles', { ids: [].concat(ids || []) }); },
    search: async function (q) {
      try {
        var r = await api('/api/users?q=' + encodeURIComponent(q || ''));
        return r.filter(function (u) { return u.active; }).map(function (u) { return { id: u.id, name: u.name || u.username }; });
      } catch (e) { return []; }
    }
  });

  var downloads = Object.freeze({
    save: async function (o) {
      var d = o.data, blob = d instanceof Blob ? d : new Blob([d], { type: 'application/octet-stream' });
      var a = document.createElement('a'), u = URL.createObjectURL(blob);
      a.href = u; a.download = o.filename || 'tai-ve'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 30000);
      return true;
    }
  });

  var caps = { db: db, user: user, downloads: downloads };
  window.claude = Object.freeze({ use: function (n) { return Promise.resolve(caps[n] || null); } });

  /* Thanh tài khoản: tên, đổi mật khẩu, quản lý tài khoản (quản trị), đăng xuất */
  async function logout(btn) {
    btn.disabled = true; btn.textContent = 'Đang lưu…';
    for (var i = 0; i < 40; i++) {               // chờ ứng dụng lưu xong lên máy chủ (tối đa ~20 giây)
      var c = document.getElementById('cloud');
      if (!c || !/Đang lưu|Đang tải/.test(c.textContent)) break;
      await new Promise(function (r) { setTimeout(r, 500); });
    }
    try { await api('/api/logout', {}); } catch (e) { }
    try { sessionStorage.removeItem('tnt-co-picked'); } catch (e) { }
    location.href = '/dang-nhap';
  }
  function bar() {
    /* YC-26: nút Đổi mật khẩu / Đăng xuất nằm cạnh tên trên thanh menu (#whoAct); không còn thanh góc dưới */
    var slot = document.getElementById('whoAct');
    if (slot) {
      [['Đổi mật khẩu', function () { location.href = '/doi-mat-khau'; }], ['Đăng xuất', logout]].forEach(function (a) {
        var x = document.createElement('button'); x.type = 'button'; x.textContent = a[0];
        x.addEventListener('click', function () { a[1](x); }); slot.appendChild(x);
      });
      return;
    }
    var b = document.createElement('div');
    b.id = 'tntBar';
    b.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:9999;display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:6px 8px;border-radius:12px;background:var(--card,#fff);box-shadow:0 4px 18px rgba(10,42,107,.18);font:13px/1.3 Inter,system-ui,sans-serif';
    var who = document.createElement('span');
    who.textContent = (ME.name || ME.username || '') + ' (' + (ME.username || '') + ')';
    who.style.cssText = 'padding:0 4px;color:var(--ink,#0b1b3a)';
    b.appendChild(who);
    function btn(t, fn) { var x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.className = 'btn'; x.style.cssText = 'min-height:34px;padding:4px 10px'; x.addEventListener('click', function () { fn(x); }); b.appendChild(x); return x; }
    api('/api/me').then(function (m) { if (m && m.role === 'admin') btn('Tài khoản', function () { location.href = '/tai-khoan'; }); }).catch(function () { });
    btn('Đổi mật khẩu', function () { location.href = '/doi-mat-khau'; });
    btn('Đăng xuất', logout);
    document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bar); else bar();
})();
