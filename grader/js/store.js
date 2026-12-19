/*! © 2026 Michael Adelani Adewusi · Adelani Super Intelligent Agents. All rights reserved. No part or section of this application may be copied. */
/*
 * Local persistence. The session (rubric, settings, every script's text,
 * marks and log) and the page images both go to IndexedDB, which holds
 * hundreds of megabytes. localStorage (about 5 MB) is only a fallback for
 * browsers without IndexedDB, and the place older versions kept the session:
 * that copy is moved over on the first save. Everything is wrapped so the
 * app keeps working in memory when storage is blocked (private windows).
 */
(function (root) {
  'use strict';

  // With accounts, each signed-in user gets separate storage on a shared device.
  var NS = '';
  var KEY = 'hwgrader.session.v1';
  var dbp = null;

  function setNamespace(ns) {
    NS = ns ? String(ns).replace(/[^A-Za-z0-9_-]/g, '') : '';
    KEY = 'hwgrader.' + (NS ? NS + '.' : '') + 'session.v1';
    dbp = null;
    preloaded = undefined;
    memory.clear();
  }
  var memory = new Map();

  function openDb() {
    if (dbp) return dbp;
    dbp = new Promise(function (resolve) {
      try {
        var req = indexedDB.open(NS ? 'hwgrader-' + NS : 'hwgrader', 2);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains('blobs')) db.createObjectStore('blobs');
          if (!db.objectStoreNames.contains('state')) db.createObjectStore('state');
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
        req.onblocked = function () { resolve(null); };
      } catch (e) { resolve(null); }
    });
    return dbp;
  }

  function tx(mode, fn, store) {
    store = store || 'blobs';
    return openDb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var t = db.transaction(store, mode);
          var req = fn(t.objectStore(store));
          t.oncomplete = function () { resolve(req ? req.result : null); };
          t.onerror = t.onabort = function () { resolve(null); };
        } catch (e) { resolve(null); }
      });
    });
  }

  function putBlob(id, blob) {
    memory.set(id, blob);
    return tx('readwrite', function (s) { return s.put(blob, id); });
  }

  function getBlob(id) {
    if (memory.has(id)) return Promise.resolve(memory.get(id));
    return tx('readonly', function (s) { return s.get(id); }).then(function (b) {
      if (b) memory.set(id, b);
      return b || null;
    });
  }

  function deleteBlob(id) {
    memory.delete(id);
    return tx('readwrite', function (s) { return s.delete(id); });
  }

  function clearBlobs() {
    memory.clear();
    return tx('readwrite', function (s) { return s.clear(); });
  }

  // The session read from IndexedDB before the app starts (see preload).
  var preloaded;

  /** Read the saved session from IndexedDB; call (and wait) before js/app.js runs. */
  function preload() {
    preloaded = undefined;
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) { /* ignore */ }
    return tx('readonly', function (st) { return st.get(KEY); }, 'state').then(function (text) {
      preloaded = typeof text === 'string' ? text : null;
    }, function () { preloaded = null; });
  }

  function lsSave(text) {
    try { localStorage.setItem(KEY, text); return true; } catch (e) { return false; }
  }

  /**
   * Save the session. Resolves true when it is safely stored.
   * IndexedDB first (large); localStorage only when IndexedDB is unavailable.
   */
  function saveState(state) {
    var text;
    try { text = JSON.stringify(state); } catch (e) { return Promise.resolve(false); }
    return openDb().then(function (db) {
      if (!db) return lsSave(text);
      return tx('readwrite', function (st) { return st.put(text, KEY); }, 'state').then(function (r) {
        if (r === null) return lsSave(text);
        preloaded = text;
        // Free the old copy: it may be what filled localStorage.
        try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
        return true;
      });
    }).catch(function () { return lsSave(text); });
  }

  function loadState() {
    var text = preloaded;
    if (!text) { try { text = localStorage.getItem(KEY); } catch (e) { text = null; } }
    try { return text ? JSON.parse(text) : null; } catch (e) { return null; }
  }

  function getPref(k, d) { try { var v = localStorage.getItem('hwgrader.' + (NS ? NS + '.' : '') + k); return v === null ? d : v; } catch (e) { return d; } }
  function setPref(k, v) { var key = 'hwgrader.' + (NS ? NS + '.' : '') + k; try { if (v === null) localStorage.removeItem(key); else localStorage.setItem(key, v); } catch (e) { /* ignore */ } }

  root.GraderStore = {
    putBlob: putBlob, getBlob: getBlob, deleteBlob: deleteBlob, clearBlobs: clearBlobs,
    saveState: saveState, loadState: loadState, preload: preload, getPref: getPref, setPref: setPref, setNamespace: setNamespace
  };
})(typeof self !== 'undefined' ? self : this);
