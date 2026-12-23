/* ============================================================
   Ujjawal बालमित्र - मुख्य एप्लिकेशन
   होम, बाल प्रोफ़ाइल, सीखने का क्षेत्र, प्रगति और उपलब्धियाँ
   ============================================================ */
(function (global) {
  'use strict';

  var AMP = String.fromCharCode(38);
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, AMP + 'amp;').replace(/</g, AMP + 'lt;').replace(/>/g, AMP + 'gt;')
      .replace(/"/g, AMP + 'quot;');
  }

  var C = global.UjContent;
  var IC = C.icon;

  var state = {
    profileId: null,
    adminLoggedIn: false,
    facUnlocked: false
  };

  var data = {
    settings: null,
    profiles: []
  };

  /* ---------------- सहायक ---------------- */
  function $(id) { return document.getElementById(id); }
  function view() { return $('view'); }

  function toast(message, kind) {
    var t = $('toast');
    if (!t) return;
    t.textContent = message;
    t.className = 'toast show' + (kind ? ' ' + kind : '');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.className = 'toast'; }, 2600);
  }

  function openModal(html) {
    var m = $('modal');
    $('modalCard').innerHTML = html;
    m.classList.remove('hidden');
  }
  function closeModal() {
    var m = $('modal');
    if (m) m.classList.add('hidden');
  }

  function download(filename, text, type) {
    var blob = new Blob([text], { type: type || 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 300);
  }

  function formatDate(ts) {
    if (!ts) return '-';
    try {
      return new Date(ts).toLocaleDateString('hi-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return new Date(ts).toISOString().slice(0, 10);
    }
  }

  /* ---------------- डेटा ---------------- */
  function loadAll() {
    return Store.get('settings', null).then(function (s) {
      data.settings = s;
      return Store.get('profiles', []);
    }).then(function (p) {
      data.profiles = p || [];
      return Store.get('labs', []);
    }).then(function (l) {
      data.labs = l || [];
      return migrateData();
    }).then(function () {
      return data;
    });
  }

  /* पुराने रिकॉर्ड को नए क्षेत्रों के साथ जोड़ना (पिछड़ी-संगत स्थानांतरण)
     - कोई डेटा मिटाया या रीसेट नहीं किया जाता।
     - पुरानी फ़ोटो पर ऑफ़लाइन सहमति-पत्र की सहमति मानी जाती है और
       रिकॉर्ड "स्थानांतरित" चिह्नित होता है ताकि व्यवस्थापक उसे जाँच सके। */
  function migrateData() {
    var changed = false;
    data.profiles.forEach(function (p) {
      if (!p.consent) {
        p.consent = {
          termsAccepted: true,
          termsVersion: 'pre-v1.0 (स्थानांतरित रिकॉर्ड)',
          acceptedAt: p.createdAt || Date.now(),
          migrated: true,
          parentName: '',
          relationship: '',
          parentConsent: true,
          photoConsent: !!p.photo,
          photoConsentAt: p.photo ? (p.createdAt || Date.now()) : null,
          photoConsentWithdrawnAt: null
        };
        changed = true;
      }
      if (typeof p.className === 'undefined') { p.className = ''; changed = true; }
      if (typeof p.school === 'undefined') { p.school = ''; changed = true; }
      if (typeof p.dob === 'undefined') { p.dob = ''; changed = true; }
      /* गतिविधि रिकॉर्ड: पुराने true मान को समय-मुहर में बदलें (मास्टर डैशबोर्ड के लिए) */
      if (p.progress) {
        Object.keys(p.progress).forEach(function (mid) {
          var acts = p.progress[mid] && p.progress[mid].activities;
          if (!acts) return;
          Object.keys(acts).forEach(function (aid) {
            if (acts[aid] === true) {
              acts[aid] = p.updatedAt || p.createdAt || Date.now();
              changed = true;
            }
          });
        });
      }
    });
    return changed ? saveProfiles() : Promise.resolve();
  }

  function saveProfiles() {
    return Store.set('profiles', data.profiles).catch(function (e) {
      // कोटा भरने पर फ़ोटो हटाकर दोबारा प्रयास
      data.profiles.forEach(function (p) { delete p.photo; });
      return Store.set('profiles', data.profiles).then(function () {
        toast('फ़ोटो की जगह कम थी, इसलिए रिकॉर्ड बिना फ़ोटो के सहेजे गए।');
      });
    });
  }

  function saveSettings() {
    return Store.set('settings', data.settings);
  }

  function saveLabs() {
    return Store.set('labs', data.labs || []);
  }

  function getProfile(id) {
    for (var i = 0; i < data.profiles.length; i++) {
      if (data.profiles[i].id === id) return data.profiles[i];
    }
    return null;
  }

  function currentProfile() {
    return state.profileId ? getProfile(state.profileId) : null;
  }

  function newId() {
    return 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
  }

  /* ---------------- प्रमाणीकरण ---------------- */
  function verifyPassword(pw) {
    if (!data.settings || !data.settings.adminHash) return false;
    var h = global.UjHash.hashPassword(pw, data.settings.adminSalt);
    return h === data.settings.adminHash;
  }
  function verifyPin(pin) {
    if (!data.settings || !data.settings.pinHash) return false;
    var h = global.UjHash.hashPassword(pin, data.settings.pinSalt);
    return h === data.settings.pinHash;
  }

  function hasMaster() {
    return !!(data.settings && data.settings.masterHash);
  }

  function verifyMaster(pw) {
    if (!data.settings || !data.settings.masterHash) return false;
    var h = global.UjHash.hashPassword(pw, data.settings.masterSalt);
    return h === data.settings.masterHash;
  }

  function askPin(title, onOk) {
    openModal(
      '<h3>' + esc(title || 'फैसिलिटेटर PIN डालें') + '</h3>' +
      '<p class="muted">यह काम केवल शिक्षक / व्यवस्थापक के लिए है।</p>' +
      '<input type="password" inputmode="numeric" id="pinInput" class="field" placeholder="PIN">' +
      '<div class="modal-actions">' +
        '<button class="btn btn-ghost" id="pinCancel">रद्द करें</button>' +
        '<button class="btn btn-primary" id="pinOk">ठीक है</button>' +
      '</div>'
    );
    var done = function () {
      var v = $('pinInput').value.trim();
      if (verifyPin(v)) {
        state.facUnlocked = true;
        closeModal();
        onOk();
      } else {
        toast('PIN गलत है। दोबारा कोशिश करें।', 'err');
        $('pinInput').value = '';
        $('pinInput').focus();
      }
    };
    $('pinOk').onclick = done;
    $('pinCancel').onclick = closeModal;
    $('pinInput').onkeydown = function (e) { if (e.key === 'Enter') done(); };
    $('pinInput').focus();
  }

  function withFacilitator(title, fn) {
    if (state.facUnlocked) { fn(); return; }
    askPin(title, fn);
  }

  /* ---------------- प्रगति ---------------- */
  function ensureProgress(profile, moduleId) {
    if (!profile.progress) profile.progress = {};
    if (!profile.progress[moduleId]) {
      profile.progress[moduleId] = { steps: {}, activities: {}, completed: false, completedAt: null };
    }
    return profile.progress[moduleId];
  }

  function recordStep(moduleId, stepIndex) {
    var p = currentProfile();
    if (!p) return;
    ensureProgress(p, moduleId).steps[stepIndex] = true;
    p.lastModule = moduleId;
    p.lastStep = stepIndex;
    p.updatedAt = Date.now();
    saveProfiles();
  }

  function recordActivity(moduleId, activityId, milestone) {
    var p = currentProfile();
    if (!p) return;
    var pr = ensureProgress(p, moduleId);
    if (!pr.activities[activityId]) pr.activities[activityId] = Date.now();
    p.updatedAt = Date.now();
    saveProfiles();
    if (milestone) grantMilestone(milestone);
  }

  function grantMilestone(key) {
    var p = currentProfile();
    if (!p || !key || !C.milestones[key]) return false;
    if (!p.milestones) p.milestones = {};
    if (p.milestones[key]) return false;
    p.milestones[key] = Date.now();
    p.updatedAt = Date.now();
    saveProfiles();
    toast('नया माइलस्टोन: ' + C.milestones[key].label);
    return true;
  }

  function completeModule(moduleId) {
    var p = currentProfile();
    if (!p) return;
    var pr = ensureProgress(p, moduleId);
    var wasCompleted = pr.completed;
    var mod = C.moduleById(moduleId);
    pr.completed = true;
    pr.completedAt = Date.now();
    if (mod) {
      for (var s = 0; s < mod.steps.length; s++) pr.steps[s] = true;
    }
    p.updatedAt = Date.now();
    saveProfiles();
    if (mod) {
      for (var i = 0; i < mod.steps.length; i++) {
        if (mod.steps[i].type === 'done' && mod.steps[i].milestone) {
          grantMilestone(mod.steps[i].milestone);
          break;
        }
      }
    }
    return wasCompleted;
  }

  function modulePercent(profile, mod) {
    if (!profile || !profile.progress || !profile.progress[mod.id]) return 0;
    var pr = profile.progress[mod.id];
    var total = mod.steps.length;
    var done = 0;
    for (var i = 0; i < total; i++) if (pr.steps[i]) done++;
    return Math.round((done / total) * 100);
  }

  /* ---------------- राउटिंग ---------------- */
  function go(hash) {
    if (location.hash === hash) {
      route();
    } else {
      location.hash = hash;
    }
    window.scrollTo(0, 0);
  }

  function route() {
    var h = location.hash || '#/home';
    var parts = h.replace(/^#\//, '').split('/');
    var name = parts[0] || 'home';
    closeModal();

    if (name === 'setup' && (!data.settings || !data.settings.setupDone)) return renderSetup();
    if (!data.settings || !data.settings.setupDone) {
      location.hash = '#/setup';
      return renderSetup();
    }

    switch (name) {
      case 'home': return renderHome();
      case 'profiles': return renderProfiles();
      case 'profile-form': return renderProfileForm(parts[1]);
      case 'learn': return renderLearn();
      case 'module': return renderStep(parts[1], parseInt(parts[2] || '0', 10));
      case 'achievements': return renderAchievements();
      case 'help': return renderHelp();
      case 'admin': return global.Admin.render(parts[1] || 'login', parts[2]);
      default: return renderHome();
    }
  }

  /* ================= स्क्रीन: सेटअप ================= */
  function renderSetup() {
    view().innerHTML =
      '<div class="card setup-card">' +
        '<div class="setup-mascot">' + IC('mascotWave') + '</div>' +
        '<h2>पहली बार सेटअप</h2>' +
        '<p class="muted">नमस्ते! यह Ujjawal बालमित्र है। शुरू करने से पहले व्यवस्थापक (Administrator) की जानकारी बनाएँ।</p>' +
        '<label class="field-label">लैब का नाम</label>' +
        '<input class="field" id="setLab" value="Ujjawal Computer Lab">' +
        '<label class="field-label">व्यवस्थापक पासवर्ड</label>' +
        '<input class="field" id="setPw" type="password" placeholder="कम से कम 6 अक्षर">' +
        '<label class="field-label">पासवर्ड दोबारा</label>' +
        '<input class="field" id="setPw2" type="password" placeholder="दोबारा लिखें">' +
        '<label class="field-label">फैसिलिटेटर PIN (4-6 अंक)</label>' +
        '<input class="field" id="setPin" type="password" inputmode="numeric" placeholder="जैसे 1234">' +
        '<label class="field-label">PIN दोबारा</label>' +
        '<input class="field" id="setPin2" type="password" inputmode="numeric">' +
        '<label class="field-label">मास्टर व्यवस्थापक पासवर्ड <span class="req">*</span></label>' +
        '<input class="field" id="setMaster" type="password" placeholder="कम से कम 6 अक्षर">' +
        '<label class="field-label">मास्टर पासवर्ड दोबारा</label>' +
        '<input class="field" id="setMaster2" type="password">' +
        '<p class="note">फैसिलिटेटर PIN बच्चों की प्रोफ़ाइल बनाने/बदलने और प्रगति रीसेट करने के लिए लगता है। व्यवस्थापक पासवर्ड व्यवस्थापक पैनल खोलता है। <strong>मास्टर व्यवस्थापक पासवर्ड</strong> से "मास्टर डैशबोर्ड" खुलता है जिसमें सभी बच्चों की सारी गतिविधियाँ एक जगह दिखती हैं।</p>' +
        '<button class="btn btn-primary big" id="setSave">सेटअप पूरा करें</button>' +
      '</div>';

    $('setSave').onclick = function () {
      var lab = $('setLab').value.trim() || 'Ujjawal Computer Lab';
      var pw = $('setPw').value;
      var pw2 = $('setPw2').value;
      var pin = $('setPin').value;
      var pin2 = $('setPin2').value;
      var mpw = $('setMaster').value;
      var mpw2 = $('setMaster2').value;
      if (pw.length < 6) return toast('पासवर्ड कम से कम 6 अक्षर का रखें।', 'err');
      if (pw !== pw2) return toast('पासवर्ड मेल नहीं खाते।', 'err');
      if (!/^\d{4,6}$/.test(pin)) return toast('PIN 4 से 6 अंकों का रखें।', 'err');
      if (pin !== pin2) return toast('PIN मेल नहीं खाते।', 'err');
      if (mpw.length < 6) return toast('मास्टर व्यवस्थापक पासवर्ड कम से कम 6 अक्षर का रखें।', 'err');
      if (mpw !== mpw2) return toast('मास्टर पासवर्ड मेल नहीं खाते।', 'err');

      var s1 = global.UjHash.makeSalt();
      var s2 = global.UjHash.makeSalt();
      var s3 = global.UjHash.makeSalt();
      data.settings = {
        setupDone: true,
        labName: lab,
        adminSalt: s1,
        adminHash: global.UjHash.hashPassword(pw, s1),
        pinSalt: s2,
        pinHash: global.UjHash.hashPassword(pin, s2),
        masterSalt: s3,
        masterHash: global.UjHash.hashPassword(mpw, s3),
        createdAt: Date.now()
      };
      saveSettings().then(function () {
        toast('सेटअप पूरा हुआ। स्वागत है!');
        go('#/home');
      });
    };
  }

  /* ================= स्क्रीन: होम ================= */
  function renderHome() {
    var p = currentProfile();
    var greeting = p
      ? 'नमस्ते ' + esc(p.name) + '! Ujjawal बालमित्र की दुनिया में आपका स्वागत है।'
      : 'नमस्ते! Ujjawal बालमित्र की दुनिया में आपका स्वागत है।';

    var continueCard = '';
    if (p && p.lastModule) {
      var mod = C.moduleById(p.lastModule);
      if (mod) {
        continueCard =
          '<div class="card continue-card">' +
            '<div class="continue-icon">' + IC(mod.icon) + '</div>' +
            '<div class="grow">' +
              '<h3>जहाँ छोड़ा था, वहीं से जारी रखें</h3>' +
              '<p class="muted">' + esc(mod.title) + '</p>' +
            '</div>' +
            '<button class="btn btn-primary" data-go="#/module/' + mod.id + '/' + (p.lastStep || 0) + '">जारी रखें →</button>' +
          '</div>';
      }
    }

    view().innerHTML =
      '<section class="hero">' +
        '<div class="hero-text">' +
          '<h2>' + greeting + '</h2>' +
          '<p class="tagline">हर बच्चे का डिजिटल दोस्त।</p>' +
          '<p class="muted">कंप्यूटर की दुनिया, ज़िम्मेदार मोबाइल उपयोग और डिजिटल सुरक्षा — तीनों आसान खेलों के साथ सीखो।</p>' +
          '<div class="hero-actions">' +
            '<button class="btn btn-primary big" data-go="#/learn">सीखना शुरू करें</button>' +
            (p ? '<button class="btn btn-outline big" data-go="#/profiles">प्रोफ़ाइल बदलें</button>'
               : '<button class="btn btn-outline big" data-go="#/profiles">अपनी प्रोफ़ाइल बनाओ</button>') +
            '<button class="btn btn-ghost big" data-go="#/admin">' + IC('lock') + ' लॉगिन</button>' +
          '</div>' +
        '</div>' +
        '<div class="hero-art">' +
          '<div class="mascot">' + IC('mascot') + '</div>' +
          '<div class="float-chip chip1">' + IC('monitor') + '</div>' +
          '<div class="float-chip chip2">' + IC('phone') + '</div>' +
          '<div class="float-chip chip3">' + IC('shield') + '</div>' +
        '</div>' +
      '</section>' +
      continueCard +
      '<div class="card continue-card login-strip">' +
        '<div class="continue-icon">' + IC('lock') + '</div>' +
        '<div class="grow">' +
          '<h3>व्यवस्थापक लॉगिन (Login)</h3>' +
          '<p class="muted">बच्चों के रिकॉर्ड, गतिविधि रिपोर्ट और लैब डेटा देखने के लिए लॉगिन करें।</p>' +
        '</div>' +
        '<button class="btn btn-primary" data-go="#/admin">' + IC('lock') + ' लॉगिन करें</button>' +
      '</div>' +
      '<div class="card-grid three">' +
        moduleCardHtml(C.modules[0], p) +
        moduleCardHtml(C.modules[1], p) +
        moduleCardHtml(C.modules[2], p) +
      '</div>' +
      '<div class="info-strip">' +
        '<div class="info-item"><div class="info-icon">' + IC('shield') + '</div>' +
          '<div><strong>सुरक्षित और निजी</strong><p class="muted small">बच्चों की जानकारी केवल इसी कंप्यूटर पर रहती है।</p></div></div>' +
        '<div class="info-item"><div class="info-icon">' + IC('download') + '</div>' +
          '<div><strong>ऑफ़लाइन उपलब्ध</strong><p class="muted small">बिना इंटरनेट के भी पूरा चलता है।</p></div></div>' +
        '<div class="info-item"><div class="info-icon">' + IC('medal') + '</div>' +
          '<div><strong>सीखने के माइलस्टोन</strong><p class="muted small">कोई रैंकिंग नहीं, केवल आपकी अपनी प्रगति।</p></div></div>' +
      '</div>';

    bindGo();
  }

  function moduleCardHtml(mod, profile) {
    var pct = profile ? modulePercent(profile, mod) : 0;
    return '<div class="module-card" style="--accent:' + mod.color + '" data-go="#/module/' + mod.id + '/0">' +
      '<div class="module-icon">' + IC(mod.icon) + '</div>' +
      '<h3>' + esc(mod.title) + '</h3>' +
      '<p class="muted small">' + esc(mod.tagline) + '</p>' +
      '<div class="progress"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
      '<div class="module-foot"><span class="small muted">' + pct + '% पूरा</span>' +
      '<span class="go-arrow">' + IC('next') + '</span></div>' +
    '</div>';
  }

  function bindGo() {
    var nodes = document.querySelectorAll('[data-go]');
    Array.prototype.forEach.call(nodes, function (n) {
      n.addEventListener('click', function (e) {
        e.stopPropagation();
        go(n.getAttribute('data-go'));
      });
    });
  }

  /* ================= स्क्रीन: प्रोफ़ाइल ================= */
  function renderProfiles() {
    var list = data.profiles.filter(function (p) { return p.active !== false; });
    var cards = list.map(function (p) {
      var dream = dreamOf(p.dream);
      var age = ageOfProfile(p);
      return '<div class="profile-card" data-open="' + esc(p.id) + '">' +
        avatarHtml(p, 'big') +
        '<h3>' + esc(p.name) + '</h3>' +
        '<p class="muted small">' + esc(classLabel(p.className) || 'कक्षा दर्ज नहीं') +
          (age ? ' · उम्र: ' + esc(formatAge(age)) : '') + '</p>' +
        '<p class="muted small">' + (dream ? esc(dream.label) + ' बनना चाहते/चाहती हैं' : 'सपना अभी चुनना बाकी है') + '</p>' +
        '<button class="btn btn-primary">इस प्रोफ़ाइल से सीखें</button>' +
      '</div>';
    }).join('');

    view().innerHTML =
      '<div class="page-head">' +
        '<h2>कौन सीखना चाहता है?</h2>' +
        '<p class="muted">अपनी प्रोफ़ाइल चुनो या नई बनाओ। नई प्रोफ़ाइल बनाने के लिए शिक्षक की अनुमति चाहिए।</p>' +
      '</div>' +
      '<div class="profile-grid">' + cards +
        '<div class="profile-card add" id="addProfile">' +
          '<div class="add-circle">' + IC('mascotWave') + '</div>' +
          '<h3>नई प्रोफ़ाइल</h3>' +
          '<p class="muted small">शिक्षक की अनुमति से</p>' +
        '</div>' +
      '</div>' +
      '<div class="row-actions">' +
        '<button class="btn btn-ghost" data-go="#/home">' + IC('back') + ' होम</button>' +
      '</div>';

    bindGo();
    Array.prototype.forEach.call(document.querySelectorAll('[data-open]'), function (n) {
      n.addEventListener('click', function () {
        state.profileId = n.getAttribute('data-open');
        var p = currentProfile();
        if (p && p.lastModule) {
          go('#/module/' + p.lastModule + '/' + (p.lastStep || 0));
        } else {
          go('#/learn');
        }
      });
    });
    $('addProfile').addEventListener('click', function () {
      withFacilitator('नई प्रोफ़ाइल बनाने के लिए PIN डालें', function () {
        go('#/profile-form/new');
      });
    });
  }

  function dreamOf(id) {
    for (var i = 0; i < C.dreams.length; i++) if (C.dreams[i].id === id) return C.dreams[i];
    return null;
  }

  /* ============ नियम संस्करण और सहमति ============ */
  var TERMS_VERSION = 'v1.0 (23-12-2026)';
  var RELATIONSHIPS = ['पिता', 'माता', 'अभिभावक', 'बड़ा भाई/बहन', 'शिक्षक/व्यवस्थापक', 'अन्य'];

  function classList() {
    var out = [];
    for (var i = 1; i <= 12; i++) out.push(String(i));
    return out;
  }

  function classLabel(c) {
    return c ? 'कक्षा ' + c : '';
  }

  function consentOf(p) {
    return (p && p.consent) ? p.consent : {};
  }

  /* फ़ोटो तभी दिखे जब मान्य फ़ोटो-सहमति दर्ज हो */
  function photoAllowed(p) {
    return !!(p && p.photo && p.consent && p.consent.photoConsent === true);
  }

  /* ============ आयु गणना (जन्मतिथि से, स्वतः) ============ */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  /* पूर्ण वर्ष, महीने और दिन — जन्मदिन और लीप वर्ष सहित सही गणना
     (महीने के अंत और 29 फ़रवरी के जन्मदिन पर भी दिन कभी ऋणात्मक नहीं होते) */
  function daysInMonth(y, m) {
    return new Date(y, m + 1, 0).getDate();
  }

  function clampDate(y, m, d) {
    return new Date(y, m, Math.min(d, daysInMonth(y, m)));
  }

  function calcAge(dob, now) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dob || ''));
    if (!m) return null;
    var y = parseInt(m[1], 10), mo = parseInt(m[2], 10), d = parseInt(m[3], 10);
    var born = new Date(y, mo - 1, d);
    if (born.getFullYear() !== y || born.getMonth() !== mo - 1 || born.getDate() !== d) return null;
    var t = now ? new Date(now) : new Date();
    var today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    if (born.getTime() > today.getTime()) return null;

    /* पूर्ण वर्ष */
    var years = today.getFullYear() - born.getFullYear();
    var anniv = clampDate(today.getFullYear(), born.getMonth(), born.getDate());
    if (anniv.getTime() > today.getTime()) years -= 1;

    /* पिछले जन्मदिन से महीने और दिन */
    var cursor = clampDate(born.getFullYear() + years, born.getMonth(), born.getDate());
    var months = 0;
    for (var i = 0; i < 12; i++) {
      var next = clampDate(born.getFullYear() + years, born.getMonth() + months + 1, born.getDate());
      if (next.getTime() <= today.getTime()) {
        months += 1;
        cursor = next;
      } else {
        break;
      }
    }
    var days = Math.round((today.getTime() - cursor.getTime()) / 86400000);
    return { years: years, months: months, days: days };
  }

  function formatAge(a) {
    if (!a) return '—';
    return a.years + ' वर्ष, ' + a.months + ' महीने';
  }

  function formatAgeFull(a) {
    if (!a) return '—';
    return a.years + ' वर्ष, ' + a.months + ' महीने, ' + a.days + ' दिन' +
      ' (Age: ' + a.years + ' years, ' + a.months + ' months, ' + a.days + ' days)';
  }

  function ageOfProfile(p) {
    return calcAge(p ? p.dob : null);
  }

  function avatarHtml(p, size) {
    if (photoAllowed(p)) {
      return '<div class="avatar ' + (size || '') + '"><img src="' + p.photo + '" alt="' + esc(p.name) + '"></div>';
    }
    var d = dreamOf(p.dream);
    return '<div class="avatar placeholder ' + (size || '') + '">' +
      '<div class="avatar-icon">' + IC(d ? d.icon : 'mascot') + '</div></div>';
  }

  function renderProfileForm(id) {
    var isNew = id === 'new' || !getProfile(id);
    var p = isNew
      ? { id: null, name: '', photo: null, dream: null, className: '', school: '', dob: '', consent: {} }
      : getProfile(id);
    var cons = consentOf(p);

    var dreamCards = C.dreams.map(function (d) {
      return '<button type="button" class="dream-card' + (p.dream === d.id ? ' picked' : '') + '" data-dream="' + d.id + '">' +
        '<div class="dream-icon">' + IC(d.icon) + '</div><span>' + esc(d.label) + '</span></button>';
    }).join('');

    var classOpts = '<option value="">— कक्षा चुनें —</option>' + classList().map(function (c) {
      return '<option value="' + c + '"' + (String(p.className) === c ? ' selected' : '') + '>' + classLabel(c) + '</option>';
    }).join('');

    var relOpts = '<option value="">— संबंध चुनें —</option>' + RELATIONSHIPS.map(function (r) {
      return '<option value="' + esc(r) + '"' + (cons.relationship === r ? ' selected' : '') + '>' + esc(r) + '</option>';
    }).join('');

    var hasPhotoConsent = cons.photoConsent === true;

    view().innerHTML =
      '<div class="card form-card">' +
        '<h2>' + (isNew ? 'नई प्रोफ़ाइल बनाओ' : 'प्रोफ़ाइल बदलो') + '</h2>' +
        '<p class="muted">यह काम शिक्षक / व्यवस्थापक की देखरेख में करें।</p>' +

        '<label class="field-label">1. बच्चे का नाम <span class="req">*</span></label>' +
        '<input class="field" id="pfName" value="' + esc(p.name) + '" placeholder="जैसे: आरव">' +

        '<label class="field-label">2. कक्षा (Class / Kaksha) <span class="req">*</span></label>' +
        '<select class="field" id="pfClass">' + classOpts + '</select>' +

        '<label class="field-label">3. स्कूल का नाम (School Name) <span class="req">*</span></label>' +
        '<input class="field" id="pfSchool" value="' + esc(p.school || '') + '" placeholder="जैसे: उज्ज्वल प्राथमिक विद्यालय">' +

        '<label class="field-label">4. जन्मतिथि (Date of Birth) <span class="req">*</span></label>' +
        '<input class="field" type="date" id="pfDob" value="' + esc(p.dob || '') + '" max="' + todayISO() + '" min="1900-01-01">' +
        '<div class="age-box" id="pfAgeBox">' + ageBoxHtml(p) + '</div>' +
        '<p class="note">आयु जन्मतिथि से अपने आप निकाली जाती है — बच्चे से उम्र अलग से नहीं पूछी जाती। भविष्य की तारीख नहीं दी जा सकती।</p>' +

        '<label class="field-label">5. बच्चे की फ़ोटो (वैकल्पिक)</label>' +
        '<div class="photo-row" id="pfPhotoRow">' +
          '<div id="pfPhotoBox">' + avatarHtml({ name: p.name || 'बच्चा', photo: p.photo, dream: p.dream, consent: cons }, 'big') + '</div>' +
          '<div class="photo-actions">' +
            '<input type="file" id="pfFile" accept="image/*" class="hidden-input">' +
            '<button class="btn btn-outline" id="pfUpload">' + IC('camera') + ' फ़ोटो चुनें</button>' +
            '<button class="btn btn-ghost" id="pfRemove">' + IC('bin') + ' फ़ोटो हटाएँ</button>' +
          '</div>' +
        '</div>' +
        '<p class="note" id="pfPhotoNote">' + (hasPhotoConsent
          ? 'फ़ोटो दिखाने की अनुमति दर्ज है। फ़ोटो केवल इसी ऐप में शिक्षक/व्यवस्थापक को दिखती है।'
          : 'फ़ोटो तभी दिखाई देगी जब नीचे "फ़ोटो की अनुमति" दी जाएगी। बिना अनुमति के फ़ोटो नहीं दिखाई जाती।') + '</p>' +

        '<label class="field-label">6. मेरा सपना (क्या बनना चाहते हैं?)</label>' +
        '<div class="dream-grid" id="dreamGrid">' + dreamCards + '</div>' +

        '<h3 class="section-title">जानकारी क्यों माँगी जाती है?</h3>' +
        '<details class="policy-box"><summary>किस जानकारी का क्या उपयोग है?</summary>' +
          '<ul class="point-list compact">' +
            '<li><strong>नाम:</strong> बच्चे को उसकी अपनी प्रोफ़ाइल और प्रगति दिखाने के लिए।</li>' +
            '<li><strong>कक्षा:</strong> उम्र के अनुसार सही पाठ और कक्षा-वार प्रगति देखने के लिए।</li>' +
            '<li><strong>स्कूल का नाम:</strong> लैब के रिकॉर्ड और पहचान के लिए।</li>' +
            '<li><strong>जन्मतिथि:</strong> केवल आयु स्वतः निकालने के लिए (आयु अलग से नहीं पूछी जाती)।</li>' +
            '<li><strong>फ़ोटो:</strong> केवल तभी जब अभिभावक की अनुमति हो — केवल इसी ऐप में।</li>' +
            '<li><strong>सपना:</strong> बच्चे की रुचि दिखाने और उत्साह बढ़ाने के लिए।</li>' +
          '</ul>' +
          '<p class="small muted">केवल शैक्षिक कार्यक्रम के लिए ज़रूरी जानकारी ही ली जाती है। कोई जानकारी इंटरनेट पर नहीं भेजी जाती।</p>' +
        '</details>' +

        '<h3 class="section-title">नियम एवं शर्तें, गोपनीयता और बाल-सुरक्षा</h3>' +
        '<details class="policy-box"><summary>नियम एवं शर्तें (Terms &amp; Conditions) — पढ़ने के लिए दबाएँ</summary>' +
          '<p>1. यह ऐप Ujjawal Computer Lab के शैक्षिक उपयोग के लिए है।</p>' +
          '<p>2. प्रोफ़ाइल बनाना और बदलना केवल शिक्षक / व्यवस्थापक की देखरेख में होगा।</p>' +
          '<p>3. ऐप कभी बच्चों से असली पासवर्ड या OTP नहीं माँगता।</p>' +
          '<p>4. रिकॉर्ड केवल लैब के कंप्यूटर पर सुरक्षित रहेंगे; इन्हें सार्वजनिक नहीं किया जाएगा।</p>' +
          '<p>5. सेवा बंद करने या रिकॉर्ड हटाने का अनुरोध व्यवस्थापक से किया जा सकता है।</p>' +
        '</details>' +
        '<details class="policy-box"><summary>गोपनीयता नीति (Privacy Notice) — पढ़ने के लिए दबाएँ</summary>' +
          '<p>1. सभी जानकारी (नाम, कक्षा, स्कूल, जन्मतिथि, फ़ोटो, सपना) इसी कंप्यूटर/ब्राउज़र में रहती है।</p>' +
          '<p>2. कोई डेटा किसी सर्वर, क्लाउड या सार्वजनिक वेबसाइट पर नहीं जाता।</p>' +
          '<p>3. किसी बच्चे का व्यक्तिगत विवरण किसी सार्वजनिक लिंक से उपलब्ध नहीं होता।</p>' +
          '<p>4. अभिभावक चाहें तो किसी भी समय फ़ोटो-सहमति वापस ले सकते हैं — फ़ोटो तुरंत दिखनी बंद हो जाएगी।</p>' +
          '<p>5. रिकॉर्ड देखना, सुधारना, निर्यात करना और हटाना व्यवस्थापक पैनल से संभव है।</p>' +
        '</details>' +
        '<details class="policy-box"><summary>बाल-सुरक्षा एवं डेटा उपयोग नीति (Child Safety &amp; Data Usage Policy)</summary>' +
          '<p>1. बच्चों की फ़ोटो का प्रचार, विज्ञापन या सामाजिक मीडिया पर उपयोग वर्जित है।</p>' +
          '<p>2. फ़ोटो और व्यक्तिगत जानकारी केवल अधिकृत शिक्षक/व्यवस्थापक को दिखती है।</p>' +
          '<p>3. ऐप बच्चों से संवाद (chat) की सुविधा नहीं देता और न ही अनजान लोगों से मिलवाता है।</p>' +
          '<p>4. कुछ भी अनुचित लगे तो बच्चा किसी भरोसेमंद वयस्क को बताए — यही ऐप सिखाता है।</p>' +
          '<p>5. डेटा केवल शैक्षिक उद्देश्य के लिए उपयोग होता है।</p>' +
        '</details>' +

        '<label class="check-row mandatory"><input type="checkbox" id="pfTerms"' + (cons.termsAccepted ? ' checked' : '') + '>' +
          '<span>मैंने नियम एवं शर्तें तथा गोपनीयता नीति पढ़ ली हैं और उन्हें स्वीकार करता/करती हूँ। ' +
          '<span class="muted small">(I have read and accept the Terms &amp; Conditions and Privacy Policy.)</span> <span class="req">*</span></span></label>' +

        '<h3 class="section-title">अभिभावक की सहमति (Parent / Guardian Consent)</h3>' +
        '<label class="field-label">अभिभावक का नाम <span class="req">*</span></label>' +
        '<input class="field" id="pfParentName" value="' + esc(cons.parentName || '') + '" placeholder="जैसे: श्रीमती सुनीता शर्मा">' +
        '<label class="field-label">बच्चे से संबंध <span class="req">*</span></label>' +
        '<select class="field" id="pfRelationship">' + relOpts + '</select>' +
        '<label class="check-row mandatory"><input type="checkbox" id="pfParentConsent"' + (cons.parentConsent ? ' checked' : '') + '>' +
          '<span>मैं अभिभावक हूँ और मेरे बच्चे की उपरोक्त जानकारी इस ऐप में शैक्षिक उपयोग के लिए रखने की सहमति देता/देती हूँ। <span class="req">*</span></span></label>' +

        '<h3 class="section-title">फ़ोटो की अनुमति (वैकल्पिक / Optional)</h3>' +
        '<label class="check-row"><input type="checkbox" id="pfPhotoConsent"' + (hasPhotoConsent ? ' checked' : '') + '>' +
          '<span>मैं अपने बच्चे की फोटो को उज्ज्वल बालमित्र लर्निंग प्लेटफॉर्म पर दिखाने की अनुमति देता/देती हूँ। ' +
          '<span class="muted small">(I give permission for my child\'s photograph to be displayed within the Ujjawal बालमित्र learning platform.)</span></span></label>' +
        '<p class="note">यह अनुमति पूरी तरह वैकल्पिक है। अनुमति न देने पर भी पंजीकरण और सीखना जारी रहेगा — बस फ़ोटो नहीं दिखाई जाएगी। अनुमति व्यवस्थापक पैनल से कभी भी वापस ली जा सकती है।</p>' +

        '<div class="row-actions">' +
          '<button class="btn btn-ghost" id="pfCancel">रद्द करें</button>' +
          '<button class="btn btn-primary big" id="pfSave">' + IC('save') + ' सहेजें</button>' +
        '</div>' +
      '</div>';

    var chosen = p.dream || null;
    var photoData = photoAllowed(p) ? p.photo : (p.photo && cons.photoConsent !== false ? p.photo : null);
    if (!isNew && !hasPhotoConsent) photoData = p.photo || null;

    Array.prototype.forEach.call(document.querySelectorAll('[data-dream]'), function (n) {
      n.addEventListener('click', function () {
        Array.prototype.forEach.call(document.querySelectorAll('[data-dream]'), function (m) { m.classList.remove('picked'); });
        n.classList.add('picked');
        chosen = n.getAttribute('data-dream');
      });
    });

    function refreshAge() {
      $('pfAgeBox').innerHTML = ageBoxHtml({ dob: $('pfDob').value });
    }
    $('pfDob').onchange = refreshAge;
    $('pfDob').oninput = refreshAge;

    function refreshPhotoNote() {
      var ok = $('pfPhotoConsent').checked;
      $('pfPhotoNote').textContent = ok
        ? 'फ़ोटो दिखाने की अनुमति दर्ज है। फ़ोटो केवल इसी ऐप में शिक्षक/व्यवस्थापक को दिखती है।'
        : 'फ़ोटो दिखाई नहीं देगी (अनुमति नहीं)। पंजीकरण और सीखना फिर भी जारी रहेगा।';
    }
    $('pfPhotoConsent').onchange = function () {
      refreshPhotoNote();
      if (!$('pfPhotoConsent').checked) {
        photoData = null;
        $('pfPhotoBox').innerHTML = avatarHtml({ name: 'बच्चा', photo: null, dream: chosen, consent: {} }, 'big');
      }
    };

    $('pfUpload').onclick = function () {
      if (!$('pfPhotoConsent').checked) {
        return toast('फ़ोटो जोड़ने से पहले अभिभावक की फ़ोटो-अनुमति चुनें।', 'err');
      }
      $('pfFile').click();
    };
    $('pfFile').onchange = function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 8 * 1024 * 1024) return toast('फ़ोटो बहुत बड़ी है। 8 MB से छोटी फ़ोटो चुनें।', 'err');
      resizeImage(file, 360).then(function (url) {
        photoData = url;
        $('pfPhotoBox').innerHTML = '<div class="avatar big"><img src="' + url + '" alt="फ़ोटो"></div>';
      }).catch(function () {
        toast('फ़ोटो नहीं खुल सकी। दूसरी फ़ोटो चुनें।', 'err');
      });
    };
    $('pfRemove').onclick = function () {
      photoData = null;
      $('pfPhotoBox').innerHTML = avatarHtml({ name: 'बच्चा', photo: null, dream: chosen, consent: {} }, 'big');
    };

    $('pfCancel').onclick = function () { go(isNew ? '#/profiles' : '#/learn'); };

    $('pfSave').onclick = function () {
      var name = $('pfName').value.trim();
      var className = $('pfClass').value;
      var school = $('pfSchool').value.trim();
      var dob = $('pfDob').value;
      var parentName = $('pfParentName').value.trim();
      var relationship = $('pfRelationship').value;
      var termsOk = $('pfTerms').checked;
      var parentOk = $('pfParentConsent').checked;
      var photoOk = $('pfPhotoConsent').checked;

      if (name.length < 2) return toast('कृपया बच्चे का नाम लिखें।', 'err');
      if (!className) return toast('कृपया कक्षा चुनें।', 'err');
      if (school.length < 2) return toast('कृपया स्कूल का नाम लिखें।', 'err');
      if (!dob) return toast('कृपया जन्मतिथि चुनें।', 'err');
      if (!calcAge(dob)) return toast('जन्मतिथि सही नहीं है। आज या उससे पहले की तारीख चुनें।', 'err');
      if (!termsOk) return toast('आगे बढ़ने के लिए नियम एवं शर्तें और गोपनीयता नीति स्वीकार करना ज़रूरी है।', 'err');
      if (parentName.length < 2) return toast('कृपया अभिभावक का नाम लिखें।', 'err');
      if (!relationship) return toast('कृपया बच्चे से संबंध चुनें।', 'err');
      if (!parentOk) return toast('अभिभावक की सहमति ज़रूरी है।', 'err');

      if (!photoOk) photoData = null;

      var prev = isNew ? null : p;
      var prevCons = prev ? consentOf(prev) : {};
      var consentRecord = {
        termsAccepted: true,
        termsVersion: TERMS_VERSION,
        acceptedAt: prevCons.acceptedAt || Date.now(),
        updatedAt: Date.now(),
        parentName: parentName,
        relationship: relationship,
        parentConsent: true,
        photoConsent: photoOk,
        photoConsentAt: photoOk ? (prevCons.photoConsentAt || Date.now()) : null,
        photoConsentWithdrawnAt: photoOk ? null : (prevCons.photoConsent === true ? Date.now() : (prevCons.photoConsentWithdrawnAt || null))
      };

      if (isNew) {
        var np = {
          id: newId(),
          name: name,
          className: className,
          school: school,
          dob: dob,
          photo: photoData,
          dream: chosen,
          consent: consentRecord,
          active: true,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          milestones: {},
          progress: {}
        };
        data.profiles.push(np);
        state.profileId = np.id;
        saveProfiles().then(function () {
          toast('प्रोफ़ाइल बन गई। स्वागत है ' + name + '!');
          go('#/learn');
        });
      } else {
        p.name = name;
        p.className = className;
        p.school = school;
        p.dob = dob;
        p.photo = photoData;
        p.dream = chosen;
        p.consent = consentRecord;
        p.updatedAt = Date.now();
        saveProfiles().then(function () {
          toast('प्रोफ़ाइल सहेज दी गई।');
          go('#/learn');
        });
      }
    };
  }

  function ageBoxHtml(p) {
    var a = calcAge(p ? p.dob : null);
    if (!a) {
      return '<span class="muted small">उम्र: जन्मतिथि चुनने पर स्वतः दिखेगी (Age is calculated automatically from the date of birth).</span>';
    }
    return '<span class="age-chip">' + IC('clock') + '</span>' +
      '<span><strong>उम्र (Age):</strong> ' + esc(formatAge(a)) + ' · ' + esc(formatAgeFull(a)) + '</span>';
  }

  function resizeImage(file, maxSize) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = reject;
      reader.onload = function () {
        var img = new Image();
        img.onerror = reject;
        img.onload = function () {
          var scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          var w = Math.round(img.width * scale);
          var h = Math.round(img.height * scale);
          var canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          try {
            resolve(canvas.toDataURL('image/jpeg', 0.82));
          } catch (e) {
            resolve(reader.result);
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ================= स्क्रीन: सीखें ================= */
  function renderLearn() {
    var p = currentProfile();
    if (!p) {
      view().innerHTML =
        '<div class="card empty-state">' +
          '<div class="empty-icon">' + IC('mascotWave') + '</div>' +
          '<h2>पहले अपनी प्रोफ़ाइल चुनें</h2>' +
          '<p class="muted">सीखना शुरू करने के लिए अपना नाम चुनें या नई प्रोफ़ाइल बनाएँ।</p>' +
          '<button class="btn btn-primary big" data-go="#/profiles">प्रोफ़ाइल चुनें</button>' +
        '</div>';
      bindGo();
      return;
    }

    var cards = C.modules.map(function (mod) {
      var pct = modulePercent(p, mod);
      return '<div class="module-card wide" style="--accent:' + mod.color + '" data-go="#/module/' + mod.id + '/0">' +
        '<div class="module-icon">' + IC(mod.icon) + '</div>' +
        '<div class="grow">' +
          '<h3>' + esc(mod.title) + '</h3>' +
          '<p class="muted small">' + esc(mod.tagline) + '</p>' +
          '<div class="progress"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
        '</div>' +
        '<div class="module-foot"><span class="small muted">' + pct + '% पूरा</span><span class="go-arrow">' + IC('next') + '</span></div>' +
      '</div>';
    }).join('');

    var ms = Object.keys(C.milestones).map(function (key) {
      var got = p.milestones && p.milestones[key];
      return '<div class="ms-card' + (got ? ' earned' : '') + '">' +
        '<div class="ms-icon">' + IC(got ? 'medal' : 'lock') + '</div>' +
        '<strong>' + esc(C.milestones[key].label) + '</strong>' +
        '<span class="small muted">' + (got ? 'पूरा हुआ' : 'अभी बाकी है') + '</span>' +
      '</div>';
    }).join('');

    view().innerHTML =
      '<div class="page-head">' +
        '<h2>सीखने की दुनिया</h2>' +
        '<p class="muted">नमस्ते ' + esc(p.name) + '! ' +
          (p.className ? esc(classLabel(p.className)) + ' · ' : '') +
          'उम्र: ' + esc(formatAge(ageOfProfile(p))) +
          ' — एक अध्याय चुनो और आगे बढ़ो।</p>' +
      '</div>' +
      '<div class="learn-list">' + cards + '</div>' +
      '<h3 class="section-title">सीखने के माइलस्टोन</h3>' +
      '<div class="ms-grid">' + ms + '</div>' +
      '<div class="row-actions">' +
        '<button class="btn btn-ghost" data-go="#/home">' + IC('back') + ' होम</button>' +
        '<button class="btn btn-outline" id="editProfile">' + IC('edit') + ' प्रोफ़ाइल बदलो</button>' +
        '<button class="btn btn-ghost" id="resetProgress">' + IC('bin') + ' प्रगति रीसेट करें</button>' +
      '</div>';

    bindGo();
    $('editProfile').onclick = function () {
      withFacilitator('प्रोफ़ाइल बदलने के लिए PIN डालें', function () {
        go('#/profile-form/' + p.id);
      });
    };
    $('resetProgress').onclick = function () {
      withFacilitator('प्रगति रीसेट करने के लिए PIN डालें', function () {
        openModal(
          '<h3>प्रगति रीसेट करें?</h3>' +
          '<p class="muted">' + esc(p.name) + ' की सारी सीखने की प्रगति हट जाएगी। प्रोफ़ाइल बनी रहेगी।</p>' +
          '<div class="modal-actions">' +
            '<button class="btn btn-ghost" id="mCancel">रद्द करें</button>' +
            '<button class="btn btn-danger" id="mOk">हाँ, रीसेट करें</button>' +
          '</div>'
        );
        $('mCancel').onclick = closeModal;
        $('mOk').onclick = function () {
          p.progress = {};
          p.milestones = {};
          p.lastModule = null;
          p.lastStep = 0;
          p.updatedAt = Date.now();
          saveProfiles().then(function () {
            closeModal();
            toast('प्रगति रीसेट कर दी गई।');
            renderLearn();
          });
        };
      });
    };
  }

  /* ================= स्क्रीन: अध्याय / कदम ================= */
  function renderStep(moduleId, stepIndex) {
    var mod = C.moduleById(moduleId);
    if (!mod) return go('#/learn');
    var p = currentProfile();
    if (!p) return go('#/profiles');
    if (stepIndex < 0) stepIndex = 0;
    if (stepIndex >= mod.steps.length) stepIndex = mod.steps.length - 1;
    var step = mod.steps[stepIndex];

    var progressHtml = '<div class="step-progress">';
    for (var i = 0; i < mod.steps.length; i++) {
      progressHtml += '<span class="step-dot' + (i === stepIndex ? ' active' : (i < stepIndex ? ' past' : '')) + '"></span>';
    }
    progressHtml += '</div>';

    var body = '';
    var nextLabel = stepIndex >= mod.steps.length - 1 ? 'अध्याय समाप्त' : 'आगे →';

    if (step.type === 'meet') {
      body =
        '<div class="step-meet">' +
          '<div class="mascot big">' + IC(step.icon || 'mascotWave') + '</div>' +
          '<h2>' + esc(step.title) + '</h2>' +
          '<p class="lead">' + esc(step.text) + '</p>' +
          '<ul class="point-list">' + (step.points || []).map(function (t) {
            return '<li><span class="tick">' + IC('check') + '</span>' + esc(t) + '</li>';
          }).join('') + '</ul>' +
        '</div>';
    } else if (step.type === 'story') {
      body =
        '<h2>' + esc(step.title) + '</h2>' +
        '<p class="story-name">' + esc(step.heading || '') + '</p>' +
        '<div class="story-grid">' + step.panels.map(function (pan) {
          return '<div class="story-panel"><div class="story-icon">' + IC(pan.icon) + '</div><p>' + esc(pan.text) + '</p></div>';
        }).join('') + '</div>';
    } else if (step.type === 'learn') {
      body =
        '<h2>' + esc(step.title) + '</h2>' +
        '<div class="learn-grid">' + step.cards.map(function (c) {
          return '<div class="learn-card"><div class="learn-icon">' + IC(c.icon) + '</div>' +
            '<h4>' + esc(c.label) + '</h4><p>' + esc(c.text) + '</p></div>';
        }).join('') + '</div>';
    } else if (step.type === 'activity' || step.type === 'practical') {
      body = '<div id="activityHost"></div>';
    } else if (step.type === 'done') {
      var ms = step.milestone ? C.milestones[step.milestone] : null;
      body =
        '<div class="step-done">' +
          '<div class="done-badge">' + IC('medal') + '</div>' +
          '<h2>' + esc(step.title) + '</h2>' +
          '<p class="lead">' + esc(step.text) + '</p>' +
          (ms ? '<div class="earned-chip">' + IC('medal') + '<span>माइलस्टोन: ' + esc(ms.label) + '</span></div>' : '') +
          '<div class="done-actions">' +
            '<button class="btn btn-outline big" data-go="#/learn">' + IC('home') + ' सीखने की सूची</button>' +
            '<button class="btn btn-primary big" id="nextChapter">अगला अध्याय →</button>' +
          '</div>' +
        '</div>';
    }

    var nextBtnHtml = (step.type === 'activity' || step.type === 'practical')
      ? '<button class="btn btn-primary big" id="stepNext" hidden>' + nextLabel + '</button>'
      : '<button class="btn btn-primary big" id="stepNext">' + nextLabel + '</button>';

    view().innerHTML =
      '<div class="chapter-head" style="--accent:' + mod.color + '">' +
        '<div class="chapter-icon">' + IC(mod.icon) + '</div>' +
        '<div class="grow">' +
          '<h2>' + esc(mod.title) + '</h2>' +
          '<p class="muted small">कदम ' + (stepIndex + 1) + ' / ' + mod.steps.length + ' · ' + esc(step.title) + '</p>' +
        '</div>' +
      '</div>' +
      progressHtml +
      '<div class="step-body card">' + body + '</div>' +
      '<div class="row-actions">' +
        '<button class="btn btn-ghost" data-go="#/home">' + IC('home') + ' होम</button>' +
        (stepIndex > 0 ? '<button class="btn btn-outline" data-go="#/module/' + mod.id + '/' + (stepIndex - 1) + '">' + IC('back') + ' पीछे</button>' : '') +
        '<span class="flex"></span>' +
        nextBtnHtml +
      '</div>';

    bindGo();

    var nextBtn = $('stepNext');
    if (nextBtn) {
      nextBtn.onclick = function () {
        recordStep(mod.id, stepIndex);
        if (stepIndex >= mod.steps.length - 1) {
          completeModule(mod.id);
          toast('अध्याय पूरा हुआ! बधाई हो!');
          go('#/learn');
        } else {
          go('#/module/' + mod.id + '/' + (stepIndex + 1));
        }
      };
    }

    var nextChapterBtn = $('nextChapter');
    if (nextChapterBtn) {
      nextChapterBtn.onclick = function () {
        recordStep(mod.id, stepIndex);
        completeModule(mod.id);
        var idx = 0;
        for (var i = 0; i < C.modules.length; i++) if (C.modules[i].id === mod.id) idx = i;
        var nxt = C.modules[idx + 1];
        if (nxt) {
          go('#/module/' + nxt.id + '/0');
        } else {
          toast('आपने तीनों अध्याय पूरे कर लिए! बहुत बढ़िया!');
          go('#/achievements');
        }
      };
    }

    if (step.type === 'activity' || step.type === 'practical') {
      var host = $('activityHost');
      global.Activities.render(host, step.activity, {
        onTaskDone: function () {
          recordActivity(mod.id, step.activity.id, step.activity.milestone);
        },
        onDone: function () {
          recordStep(mod.id, stepIndex);
          var btn = $('stepNext');
          if (btn) {
            btn.hidden = false;
            btn.scrollIntoView({ block: 'center', behavior: 'smooth' });
          }
        }
      });
    } else {
      recordStep(mod.id, stepIndex);
    }
  }

  /* ================= स्क्रीन: उपलब्धियाँ ================= */
  function renderAchievements() {
    var p = currentProfile();
    if (!p) return go('#/profiles');

    var ms = Object.keys(C.milestones).map(function (key) {
      var got = p.milestones && p.milestones[key];
      return '<div class="ms-card big' + (got ? ' earned' : '') + '">' +
        '<div class="ms-icon">' + IC(got ? 'medal' : 'lock') + '</div>' +
        '<strong>' + esc(C.milestones[key].label) + '</strong>' +
        '<p class="small muted">' + esc(C.milestones[key].text) + '</p>' +
        '<span class="small muted">' + (got ? 'पूरा हुआ · ' + formatDate(got) : 'अभी बाकी है') + '</span>' +
      '</div>';
    }).join('');

    var activities = [];
    C.modules.forEach(function (mod) {
      var pr = p.progress && p.progress[mod.id];
      if (!pr) return;
      mod.steps.forEach(function (step) {
        if ((step.type === 'activity' || step.type === 'practical') && step.activity) {
          if (pr.activities[step.activity.id]) {
            activities.push('<li><span class="tick">' + IC('check') + '</span>' + esc(mod.title) + ' — ' + esc(step.activity.title) + '</li>');
          }
        }
      });
    });

    view().innerHTML =
      '<div class="page-head">' +
        '<h2>' + esc(p.name) + ' की सीखने की यात्रा</h2>' +
        '<p class="muted">यहाँ कोई रैंकिंग या तुलना नहीं है — केवल आपकी अपनी प्रगति है।</p>' +
      '</div>' +
      '<div class="ms-grid big">' + ms + '</div>' +
      '<h3 class="section-title">पूरी की गई गतिविधियाँ</h3>' +
      (activities.length
        ? '<ul class="point-list card">' + activities.join('') + '</ul>'
        : '<div class="card empty-state"><p class="muted">अभी कोई गतिविधि पूरी नहीं हुई। पहला अध्याय शुरू करो!</p></div>') +
      '<div class="row-actions">' +
        '<button class="btn btn-ghost" data-go="#/home">' + IC('home') + ' होम</button>' +
        '<button class="btn btn-primary" data-go="#/learn">सीखना जारी रखें</button>' +
      '</div>';
    bindGo();
  }

  /* ================= स्क्रीन: मदद / गोपनीयता ================= */
  function renderHelp() {
    view().innerHTML =
      '<div class="page-head"><h2>मदद, गोपनीयता और जानकारी</h2>' +
      '<p class="muted">Ujjawal बालमित्र — Ujjawal Computer Lab के लिए।</p></div>' +

      '<div class="card about-logo"><img src="assets/logo.png" alt="Ujjawal — Giving wings to Balmitra dreams"></div>' +

      '<div class="help-grid">' +
        '<div class="card"><h3>' + IC('shield') + ' गोपनीयता</h3>' +
        '<ul class="point-list">' +
          '<li>बच्चों के नाम, फ़ोटो और प्रगति केवल इसी कंप्यूटर/ब्राउज़र में सुरक्षित रहती है।</li>' +
          '<li>कोई भी जानकारी इंटरनेट पर नहीं भेजी जाती और न ही सार्वजनिक वेबसाइट पर दिखाई जाती है।</li>' +
          '<li>फ़ोटो और व्यक्तिगत जानकारी संग्रह करने से पहले माता-पिता / संस्था की अनुमति लें।</li>' +
          '<li>हर प्रोफ़ाइल में सहमति रिकॉर्ड दर्ज होता है — नियम स्वीकृति, अभिभावक की सहमति और अलग फ़ोटो-सहमति।</li>' +
          '<li>अभिभावक किसी भी समय फ़ोटो-सहमति वापस ले सकते हैं; फ़ोटो तुरंत दिखनी बंद हो जाती है।</li>' +
          '<li>व्यवस्थापक पैनल से किसी भी बच्चे का रिकॉर्ड हटाया या निर्यात किया जा सकता है।</li>' +
        '</ul></div>' +

        '<div class="card"><h3>' + IC('lock') + ' सुरक्षा</h3>' +
        '<ul class="point-list">' +
          '<li>इस ऐप में कभी भी असली पासवर्ड या OTP नहीं माँगा जाता।</li>' +
          '<li>व्यवस्थापक पासवर्ड और फैसिलिटेटर PIN छिपे रूप (hash) में सुरक्षित रहते हैं।</li>' +
          '<li>व्यवस्थापक पैनल बच्चों के लिए नहीं है — यह शिक्षक/व्यवस्थापक के लिए है।</li>' +
        '</ul></div>' +

        '<div class="card"><h3>' + IC('download') + ' ऑफ़लाइन उपयोग</h3>' +
        '<ul class="point-list">' +
          '<li>पूरा ऐप बिना इंटरनेट के चलता है।</li>' +
          '<li>Windows पर START-WINDOWS.bat दो बार दबाएँ।</li>' +
          '<li>Mac पर START-MAC.command दो बार दबाएँ।</li>' +
          '<li>ऑफ़लाइन संस्करण का डेटा और वेबसाइट का डेटा अलग-अलग रहता है — पर अब अपलोड से सिंक हो सकता है: "व्यवस्थापक → लैब डेटा" में बैकअप फ़ाइल अपलोड करें और "सिंक" चुनें।</li>' +
        '</ul></div>' +

        '<div class="card"><h3>' + IC('help') + ' सीखने का तरीका</h3>' +
        '<ul class="point-list">' +
          '<li>हर अध्याय में: Ujjawal से मिलो → कहानी → चित्रों से सीखो → खेल → असली काम → बधाई।</li>' +
          '<li>हर खेल में संकेत (hint) बटन उपलब्ध है।</li>' +
          '<li>प्रगति अपने आप सहेजी जाती है।</li>' +
        '</ul></div>' +
      '</div>' +

      '<div class="row-actions"><button class="btn btn-primary" data-go="#/home">' + IC('home') + ' होम</button></div>';
    bindGo();
  }

  /* ================= शुरुआत ================= */
  function init() {
    Store.init().then(function (mode) {
      var el = $('storageMode');
      if (el) el.textContent = 'स्टोरेज: ' + mode;
      return loadAll();
    }).then(function () {
      if (location.hash === '#/setup' && data.settings && data.settings.setupDone) {
        location.hash = '#/home';
      }
      route();
    });

    window.addEventListener('hashchange', route);

    var brand = $('brandHome');
    if (brand) brand.addEventListener('click', function () { go('#/home'); });

    Array.prototype.forEach.call(document.querySelectorAll('[data-nav]'), function (n) {
      n.addEventListener('click', function () {
        var t = n.getAttribute('data-nav');
        if (t === 'home') go('#/home');
        else if (t === 'learn') go('#/learn');
        else if (t === 'admin') go('#/admin');
        else if (t === 'help') go('#/help');
      });
    });

    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }

  global.App = {
    init: init,
    go: go,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    download: download,
    formatDate: formatDate,
    esc: esc,
    $: $,
    view: view,
    bindGo: bindGo,
    avatarHtml: avatarHtml,
    dreamOf: dreamOf,
    verifyPassword: verifyPassword,
    verifyPin: verifyPin,
    verifyMaster: verifyMaster,
    hasMaster: hasMaster,
    askPin: askPin,
    withFacilitator: withFacilitator,
    getProfile: getProfile,
    currentProfile: currentProfile,
    state: state,
    data: data,
    saveProfiles: saveProfiles,
    saveSettings: saveSettings,
    saveLabs: saveLabs,
    loadAll: loadAll,
    modulePercent: modulePercent,
    calcAge: calcAge,
    formatAge: formatAge,
    formatAgeFull: formatAgeFull,
    ageOfProfile: ageOfProfile,
    todayISO: todayISO,
    photoAllowed: photoAllowed,
    consentOf: consentOf,
    classList: classList,
    classLabel: classLabel,
    RELATIONSHIPS: RELATIONSHIPS,
    TERMS_VERSION: TERMS_VERSION
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
