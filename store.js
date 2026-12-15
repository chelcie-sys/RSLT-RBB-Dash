/* Local stand-in for the claude.ai artifact database.
   The dashboard was built on window.claude.use('db') and window.claude.use('user').
   This file gives it the same interface, backed by the snapshot in seed.js and
   saved in this browser's localStorage, so the page runs on any static host. */
(function () {
  var KEY = 'rbb-dashboard:data:2026-12-15'; /* new key per snapshot, so returning visitors get the new baseline */
  var UKEY = 'rbb-dashboard:user:v1';
  var SEED = window.RBB_SEED || {};
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };

  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    return clone(SEED);
  }
  var data = load();
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }

  var listeners = {};
  function split(path) { var p = String(path).split('/'); return { coll: p.slice(0, -1).join('/'), id: p[p.length - 1] }; }
  function snap(coll) {
    var c = data[coll] || {};
    return {
      docs: Object.keys(c).map(function (id) { return { id: id, exists: true, data: function () { return clone(c[id]); } }; }),
      metadata: { fromCache: false }
    };
  }
  function emit(coll) { (listeners[coll] || []).forEach(function (cb) { try { cb(snap(coll)); } catch (e) { console.error(e); } }); }
  function write(coll, id, val) {
    data[coll] = data[coll] || {};
    if (val === undefined) delete data[coll][id]; else data[coll][id] = val;
    persist(); setTimeout(function () { emit(coll); }, 0);
  }
  var newId = function () { return 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };

  var db = {
    collection: function (coll) {
      return {
        onSnapshot: function (cb) { (listeners[coll] = listeners[coll] || []).push(cb); setTimeout(function () { cb(snap(coll)); }, 0); return function () { listeners[coll] = (listeners[coll] || []).filter(function (f) { return f !== cb; }); }; },
        add: function (d) { var id = newId(); write(coll, id, clone(d)); return Promise.resolve({ id: id }); },
        get: function () { return Promise.resolve(snap(coll)); }
      };
    },
    doc: function (path) {
      var s = split(path);
      return {
        get: function () { var v = (data[s.coll] || {})[s.id]; return Promise.resolve({ id: s.id, exists: v !== undefined, data: function () { return v === undefined ? undefined : clone(v); } }); },
        set: function (d) { write(s.coll, s.id, clone(d)); return Promise.resolve(); },
        update: function (p) { var cur = (data[s.coll] || {})[s.id]; if (cur === undefined) return Promise.reject(new Error('not-found')); write(s.coll, s.id, Object.assign({}, cur, clone(p))); return Promise.resolve(); },
        delete: function () { write(s.coll, s.id, undefined); return Promise.resolve(); }
      };
    }
  };

  /* the person using this browser */
  function me() {
    var u = null; try { u = JSON.parse(localStorage.getItem(UKEY) || 'null'); } catch (e) {}
    if (!u || !u.id) { u = { id: 'local-' + newId(), name: '' }; try { localStorage.setItem(UKEY, JSON.stringify(u)); } catch (e) {} }
    return u;
  }
  var KNOWN = { 'u_L2enqwRFojuChykxWfsSjg': 'Limineer reviewer' };
  var user = {
    can: function () { return true; },
    id: function () { return Promise.resolve(me().id); },
    profiles: function (ids) {
      var out = {}, m = me();
      ids.forEach(function (i) { out[i] = { name: i === m.id ? (m.name || 'You') : (KNOWN[i] || 'Someone') }; });
      return Promise.resolve(out);
    }
  };

  window.claude = { use: function (k) { return Promise.resolve(k === 'db' ? db : k === 'user' ? user : null); } };

  /* toolbar helpers: export, import, reset, name */
  window.RBB_STORE = {
    exportJSON: function () {
      var blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      var d = new Date(); a.download = 'rbb-dashboard-data-' + d.toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    },
    importJSON: function (file) {
      return file.text().then(function (t) {
        var o = JSON.parse(t); if (!o || typeof o !== 'object' || !o.ventures) throw new Error('This file is not an RBB Dashboard export.');
        data = o; persist(); location.reload();
      });
    },
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); },
    setName: function (n) { var u = me(); u.name = String(n || '').trim(); try { localStorage.setItem(UKEY, JSON.stringify(u)); } catch (e) {} location.reload(); },
    name: function () { return me().name; },
    changed: function () { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } }
  };
})();
