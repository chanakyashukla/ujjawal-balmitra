/* ============================================================
   Ujjawal बालमित्र - स्टोरेज परत (Storage Layer)
   ------------------------------------------------------------
   1) ऑनलाइन / http पर  -> IndexedDB (सुरक्षित, offline cache)
   2) file:// पर        -> localStorage (ऑफ़लाइन लॉन्चर के लिए)
   3) दोनों उपलब्ध न हों -> मेमोरी (सत्र तक)
   सभी बच्चों के रिकॉर्ड केवल इसी डिवाइस/ब्राउज़र में रहते हैं।
   कोई भी जानकारी इंटरनेट पर नहीं भेजी जाती।
   ============================================================ */
(function (global) {
  'use strict';

  var PREFIX = 'ujbal:';
  var DB_NAME = 'ujjawal_balmitra';
  var STORE_NAME = 'kv';
  var mode = 'memory';
  var db = null;
  var memory = {};

  function openDb() {
    return new Promise(function (resolve, reject) {
      if (!global.indexedDB) { reject(new Error('IndexedDB unavailable')); return; }
      var req;
      try {
        req = indexedDB.open(DB_NAME, 1);
      } catch (e) { reject(e); return; }
      req.onupgradeneeded = function (event) {
        var d = event.target.result;
        if (!d.objectStoreNames.contains(STORE_NAME)) d.createObjectStore(STORE_NAME);
      };
      req.onsuccess = function (e) { resolve(e.target.result); };
      req.onerror = function (e) { reject(e.target.error || new Error('IndexedDB error')); };
      req.onblocked = function () { reject(new Error('IndexedDB blocked')); };
    });
  }

  function idbGet(key) {
    return new Promise(function (resolve, reject) {
      try {
        var tx = db.transaction(STORE_NAME, 'readonly');
        var req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      } catch (e) { reject(e); }
    });
  }

  function idbSet(key, value) {
    return new Promise(function (resolve, reject) {
      try {
        var tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(value, key);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      } catch (e) { reject(e); }
    });
  }

  function idbKeys() {
    return new Promise(function (resolve, reject) {
      try {
        var tx = db.transaction(STORE_NAME, 'readonly');
        var req = tx.objectStore(STORE_NAME).getAllKeys();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { reject(req.error); };
      } catch (e) { reject(e); }
    });
  }

  var Store = {
    mode: function () { return mode; },

    init: function () {
      return openDb().then(function (d) {
        db = d;
        mode = 'IndexedDB';
        return mode;
      }).catch(function () {
        try {
          global.localStorage.setItem(PREFIX + 'ping', '1');
          global.localStorage.removeItem(PREFIX + 'ping');
          mode = 'localStorage';
        } catch (e) {
          mode = 'memory';
        }
        return mode;
      });
    },

    get: function (key, fallback) {
      if (mode === 'IndexedDB') {
        return idbGet(PREFIX + key).then(function (v) {
          return typeof v === 'undefined' || v === null ? fallback : v;
        }).catch(function () { return fallback; });
      }
      if (mode === 'localStorage') {
        try {
          var raw = global.localStorage.getItem(PREFIX + key);
          return Promise.resolve(raw ? JSON.parse(raw) : fallback);
        } catch (e) { return Promise.resolve(fallback); }
      }
      return Promise.resolve(typeof memory[key] === 'undefined' ? fallback : memory[key]);
    },

    set: function (key, value) {
      if (mode === 'IndexedDB') return idbSet(PREFIX + key, value);
      if (mode === 'localStorage') {
        try {
          global.localStorage.setItem(PREFIX + key, JSON.stringify(value));
          return Promise.resolve(true);
        } catch (e) {
          // कोटा भर जाने पर फ़ोटो हटाकर दोबारा प्रयास
          return Promise.reject(e);
        }
      }
      memory[key] = value;
      return Promise.resolve(true);
    },

    remove: function (key) {
      if (mode === 'IndexedDB') return idbSet(PREFIX + key, undefined);
      if (mode === 'localStorage') {
        try { global.localStorage.removeItem(PREFIX + key); } catch (e) {}
        return Promise.resolve(true);
      }
      delete memory[key];
      return Promise.resolve(true);
    },

    exportAll: function () {
      var self = this;
      if (mode === 'IndexedDB') {
        return idbKeys().then(function (keys) {
          var clean = keys.map(function (k) { return k.replace(PREFIX, ''); });
          return Promise.all(clean.map(function (k) { return self.get(k, null); }))
            .then(function (values) {
              var out = {};
              clean.forEach(function (k, i) { out[k] = values[i]; });
              return out;
            });
        });
      }
      if (mode === 'localStorage') {
        var out2 = {};
        try {
          for (var i = 0; i < global.localStorage.length; i++) {
            var k2 = global.localStorage.key(i);
            if (k2 && k2.indexOf(PREFIX) === 0) {
              out2[k2.replace(PREFIX, '')] = JSON.parse(global.localStorage.getItem(k2));
            }
          }
        } catch (e) {}
        return Promise.resolve(out2);
      }
      return Promise.resolve(JSON.parse(JSON.stringify(memory)));
    },

    importAll: function (data) {
      var self = this;
      var keys = Object.keys(data || {});
      return keys.reduce(function (chain, k) {
        return chain.then(function () { return self.set(k, data[k]); });
      }, Promise.resolve());
    },

    clearAll: function () {
      var self = this;
      return this.exportAll().then(function (data) {
        return Object.keys(data).reduce(function (chain, k) {
          return chain.then(function () { return self.remove(k); });
        }, Promise.resolve());
      });
    }
  };

  global.Store = Store;
})(window);
