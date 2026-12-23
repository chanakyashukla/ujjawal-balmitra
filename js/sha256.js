/* ============================================================
   Ujjawal बालमित्र - SHA-256 (pure JavaScript)
   किसी बाहरी लाइब्रेरी की आवश्यकता नहीं।
   यह केवल व्यवस्थापक पासवर्ड और फैसिलिटेटर PIN को
   hash करने के लिए उपयोग होता है। बच्चों का कोई भी
   असली पासवर्ड या OTP यहाँ कभी नहीं माँगा जाता।
   ============================================================ */
(function (global) {
  'use strict';

  function toUtf8(str) {
    return unescape(encodeURIComponent(String(str)));
  }

  function sha256(str) {
    var utf8 = toUtf8(str);
    var K = [];
    var H = [];
    var composite = [];
    var primeCount = 0;
    for (var candidate = 2; primeCount < 64; candidate++) {
      if (!composite[candidate]) {
        for (var m = candidate * candidate; m < 360; m += candidate) composite[m] = true;
        if (primeCount < 8) {
          H[primeCount] = (Math.sqrt(candidate) * 4294967296) >>> 0;
        }
        K[primeCount] = (Math.pow(candidate, 1 / 3) * 4294967296) >>> 0;
        primeCount++;
      }
    }

    var bytes = [];
    for (var i = 0; i < utf8.length; i++) bytes.push(utf8.charCodeAt(i) & 0xff);
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    var hi = Math.floor(bitLen / 4294967296);
    var lo = bitLen % 4294967296;
    bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255);
    bytes.push((lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);

    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }

    var w = new Array(64);
    for (var c = 0; c < bytes.length; c += 64) {
      for (var t = 0; t < 16; t++) {
        w[t] = ((bytes[c + t * 4] << 24) | (bytes[c + t * 4 + 1] << 16) |
                (bytes[c + t * 4 + 2] << 8) | bytes[c + t * 4 + 3]) >>> 0;
      }
      for (t = 16; t < 64; t++) {
        var s0 = (rr(w[t - 15], 7) ^ rr(w[t - 15], 18) ^ (w[t - 15] >>> 3)) >>> 0;
        var s1 = (rr(w[t - 2], 17) ^ rr(w[t - 2], 19) ^ (w[t - 2] >>> 10)) >>> 0;
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
      }

      var a = H[0], b = H[1], c2 = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) >>> 0;
        var ch = ((e & f) ^ (~e & g)) >>> 0;
        var temp1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
        var S0 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) >>> 0;
        var maj = ((a & b) ^ (a & c2) ^ (b & c2)) >>> 0;
        var temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e;
        e = (d + temp1) >>> 0;
        d = c2; c2 = b; b = a;
        a = (temp1 + temp2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
      H[2] = (H[2] + c2) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
      H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }

    var out = '';
    for (var q = 0; q < 8; q++) {
      out += ('00000000' + H[q].toString(16)).slice(-8);
    }
    return out;
  }

  function hashPassword(password, salt, rounds) {
    rounds = rounds || 600;
    var value = sha256(String(salt) + '::' + String(password));
    for (var i = 1; i < rounds; i++) {
      value = sha256(value);
    }
    return value;
  }

  function makeSalt() {
    var chars = 'abcdef0123456789';
    var out = '';
    var arr = new Uint8Array(16);
    if (global.crypto && global.crypto.getRandomValues) {
      global.crypto.getRandomValues(arr);
      for (var i = 0; i < arr.length; i++) out += chars[arr[i] % 16];
    } else {
      for (var j = 0; j < 32; j++) out += chars[Math.floor(Math.random() * 16)];
    }
    return out;
  }

  global.UjHash = { sha256: sha256, hashPassword: hashPassword, makeSalt: makeSalt };
})(window);
