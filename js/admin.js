/* ============================================================
   Ujjawal बालमित्र - व्यवस्थापक पैनल (Admin Panel)
   लॉगिन, बच्चों के रिकॉर्ड, प्रगति, निर्यात, बैकअप और पुनर्स्थापना
   ============================================================ */
(function (global) {
  'use strict';

  var C = global.UjContent;

  function esc(s) { return global.App.esc(s); }
  function IC(n) { return C.icon(n); }
  function el(id) { return document.getElementById(id); }
  function view() { return global.App.view(); }

  function authed() {
    return global.App.state.adminLoggedIn === true;
  }

  function activeProfiles() {
    return global.App.data.profiles.filter(function (p) { return p.active !== false; });
  }

  function moduleProgress(p, mod) {
    if (!p.progress || !p.progress[mod.id]) return { done: 0, total: mod.steps.length, pct: 0, completed: false };
    var pr = p.progress[mod.id];
    var done = 0;
    for (var i = 0; i < mod.steps.length; i++) if (pr.steps[i]) done++;
    return {
      done: done,
      total: mod.steps.length,
      pct: Math.round((done / mod.steps.length) * 100),
      completed: !!pr.completed
    };
  }

  function isCompleteProfile(p) {
    return !!(p.name && p.dream);
  }

  /* ---------------- CSV ---------------- */
  function csvCell(v) {
    var s = String(v == null ? '' : v);
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function exportCsv() {
    var A = global.App;
    var rows = [];
    rows.push(['नाम', 'कक्षा', 'स्कूल', 'जन्मतिथि', 'उम्र', 'सपना', 'सक्रिय', 'बनाई गई',
      'अभिभावक', 'संबंध', 'सहमति तिथि', 'नियम संस्करण', 'फ़ोटो सहमति',
      'माइलस्टोन', 'कंप्यूटर %', 'मोबाइल %', 'सुरक्षा %', 'पूरी गतिविधियाँ'].map(csvCell).join(','));
    global.App.data.profiles.forEach(function (p) {
      var activities = 0;
      C.modules.forEach(function (mod) {
        var pr = p.progress && p.progress[mod.id];
        if (pr) activities += Object.keys(pr.activities || {}).length;
      });
      var cons = A.consentOf(p);
      var age = A.calcAge(p.dob);
      rows.push([
        p.name,
        A.classLabel(p.className) || '-',
        p.school || '-',
        p.dob || '-',
        age ? A.formatAge(age) : '-',
        (A.dreamOf(p.dream) || {}).label || '-',
        p.active !== false ? 'हाँ' : 'नहीं',
        A.formatDate(p.createdAt),
        cons.parentName || '-',
        cons.relationship || '-',
        cons.acceptedAt ? A.formatDate(cons.acceptedAt) : '-',
        cons.termsVersion || '-',
        cons.photoConsent === true ? 'हाँ' : (cons.photoConsent === false ? 'नहीं/वापस ली' : 'दर्ज नहीं'),
        Object.keys(p.milestones || {}).length,
        moduleProgress(p, C.modules[0]).pct,
        moduleProgress(p, C.modules[1]).pct,
        moduleProgress(p, C.modules[2]).pct,
        activities
      ].map(csvCell).join(','));
    });
    var csv = '\ufeff' + rows.join('\r\n');
    global.App.download('ujjawal-balmitra-records-' + Date.now() + '.csv', csv, 'text/csv;charset=utf-8');
    global.App.toast('CSV फ़ाइल डाउनलोड हो गई।');
  }

  /* ---------------- बैकअप / पुनर्स्थापना ---------------- */
  function backup() {
    Store.exportAll().then(function (all) {
      var payload = {
        app: 'Ujjawal Balmitra',
        version: 1,
        exportedAt: new Date().toISOString(),
        note: 'यह फ़ाइल केवल इसी ऐप में पुनर्स्थापित की जा सकती है।',
        data: all
      };
      global.App.download('ujjawal-balmitra-backup-' + Date.now() + '.json', JSON.stringify(payload, null, 2));
      global.App.toast('बैकअप फ़ाइल बन गई। इसे सुरक्षित जगह रखें।');
    });
  }

  function restore(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(reader.result);
        var payload = parsed && parsed.data ? parsed.data : parsed;
        if (!payload || typeof payload !== 'object') throw new Error('bad file');
        Store.importAll(payload).then(function () {
          return global.App.loadAll();
        }).then(function () {
          global.App.toast('डेटा पुनर्स्थापित हो गया।');
          global.App.go('#/admin/dashboard');
        });
      } catch (e) {
        global.App.toast('फ़ाइल ठीक नहीं है। सही बैकअप फ़ाइल चुनें।', 'err');
      }
    };
    reader.readAsText(file);
  }

  /* ---------------- रेंडर ---------------- */
  function render(name, arg) {
    if (name === 'logout') {
      global.App.state.adminLoggedIn = false;
      global.App.toast('आप लॉगआउट हो गए।');
      global.App.go('#/admin/login');
      return;
    }
    if (!authed() && name !== 'login') {
      global.App.go('#/admin/login');
      return;
    }
    switch (name) {
      case 'login': return renderLogin();
      case 'dashboard': return renderDashboard();
      case 'master': return renderMaster();
      case 'children': return renderChildren();
      case 'child': return renderChild(arg);
      case 'settings': return renderSettings();
      default: return renderDashboard();
    }
  }

  function adminShell(title, bodyHtml) {
    view().innerHTML =
      '<div class="admin-head">' +
        '<div class="admin-title"><div class="admin-badge">' + IC('lock') + '</div>' +
        '<div><h2>व्यवस्थापक पैनल</h2><p class="muted small">' + esc(title) + '</p></div></div>' +
        '<div class="admin-actions">' +
          '<button class="btn btn-ghost" data-go="#/home">' + IC('home') + ' ऐप</button>' +
          '<button class="btn btn-ghost" data-go="#/admin/logout">लॉगआउट</button>' +
        '</div>' +
      '</div>' +
      '<div class="admin-tabs">' +
        '<button class="tab" data-go="#/admin/dashboard">डैशबोर्ड</button>' +
        '<button class="tab master" data-go="#/admin/master">मास्टर डैशबोर्ड — सभी गतिविधियाँ</button>' +
        '<button class="tab" data-go="#/admin/children">बच्चों के रिकॉर्ड</button>' +
        '<button class="tab" data-go="#/admin/settings">सेटिंग्स और बैकअप</button>' +
      '</div>' +
      '<div class="admin-body">' + bodyHtml + '</div>';
    global.App.bindGo();
  }

  function renderLogin() {
    view().innerHTML =
      '<div class="card login-card">' +
        '<div class="admin-badge big">' + IC('lock') + '</div>' +
        '<h2>व्यवस्थापक लॉगिन</h2>' +
        '<p class="muted">यह क्षेत्र केवल शिक्षक / व्यवस्थापक के लिए है।</p>' +
        '<label class="field-label">पासवर्ड</label>' +
        '<input class="field" type="password" id="adPw" placeholder="व्यवस्थापक पासवर्ड">' +
        '<button class="btn btn-primary big" id="adLogin">लॉगिन करें</button>' +
        '<p class="note">पासवर्ड भूल गए? ऐप के डेटा को रीसेट करना होगा — दस्तावेज़ में दिए चरण देखें।</p>' +
      '</div>';

    function doLogin() {
      var pw = el('adPw').value;
      if (global.App.verifyPassword(pw)) {
        global.App.state.adminLoggedIn = true;
        global.App.toast('स्वागत है, व्यवस्थापक!');
        global.App.go('#/admin/dashboard');
      } else {
        global.App.toast('पासवर्ड गलत है।', 'err');
      }
    }
    el('adLogin').onclick = doLogin;
    el('adPw').onkeydown = function (e) { if (e.key === 'Enter') doLogin(); };
    el('adPw').focus();
  }

  function renderDashboard() {
    var all = global.App.data.profiles;
    var total = all.length;
    var active = activeProfiles().length;
    var completed = all.filter(isCompleteProfile).length;

    var moduleStats = C.modules.map(function (mod) {
      var completedCount = 0;
      var startedCount = 0;
      all.forEach(function (p) {
        var mp = moduleProgress(p, mod);
        if (mp.completed) completedCount++;
        else if (mp.done > 0) startedCount++;
      });
      return { mod: mod, completedCount: completedCount, startedCount: startedCount };
    });

    var pending = 0;
    all.forEach(function (p) {
      if (p.active === false) return;
      C.modules.forEach(function (mod) {
        var mp = moduleProgress(p, mod);
        if (!mp.completed) pending++;
      });
    });

    var recent = all.slice().sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); }).slice(0, 5);

    var classCounts = {};
    var photoConsentYes = 0, photoConsentNo = 0;
    all.forEach(function (p) {
      var key = p.className ? String(p.className) : '—';
      classCounts[key] = (classCounts[key] || 0) + 1;
      var cons = global.App.consentOf(p);
      if (cons.photoConsent === true) photoConsentYes++;
      else photoConsentNo++;
    });
    var classHtml = Object.keys(classCounts).sort(function (a, b) {
      if (a === '—') return 1;
      if (b === '—') return -1;
      return parseInt(a, 10) - parseInt(b, 10);
    }).map(function (k) {
      return '<div class="class-chip"><strong>' + (k === '—' ? 'कक्षा दर्ज नहीं' : 'कक्षा ' + k) + '</strong>' +
        '<span>' + classCounts[k] + ' बच्चे</span></div>';
    }).join('') || '<p class="muted small">अभी कोई रिकॉर्ड नहीं।</p>';

    adminShell('एक नज़र में पूरी जानकारी',
      '<div class="stat-grid">' +
        '<div class="stat-card"><div class="stat-icon">' + IC('people') + '</div>' +
          '<div class="stat-num">' + total + '</div><div class="stat-label">कुल पंजीकृत बच्चे</div></div>' +
        '<div class="stat-card"><div class="stat-icon">' + IC('check') + '</div>' +
          '<div class="stat-num">' + completed + '</div><div class="stat-label">पूरी प्रोफ़ाइल</div></div>' +
        '<div class="stat-card"><div class="stat-icon">' + IC('shield') + '</div>' +
          '<div class="stat-num">' + active + '</div><div class="stat-label">सक्रिय प्रोफ़ाइल</div></div>' +
        '<div class="stat-card"><div class="stat-icon">' + IC('clock') + '</div>' +
          '<div class="stat-num">' + pending + '</div><div class="stat-label">बाकी सीखने के अध्याय</div></div>' +
      '</div>' +

      '<h3 class="section-title">कक्षा-वार बच्चे (Class-wise counts)</h3>' +
      '<div class="card"><div class="class-grid">' + classHtml + '</div>' +
        '<p class="small muted">फ़ोटो-सहमति: ' + photoConsentYes + ' बच्चों के लिए दर्ज, ' + photoConsentNo +
        ' बच्चों के लिए दर्ज नहीं/वापस ली गई। विवरण हर बच्चे की प्रोफ़ाइल में देखें।</p>' +
      '</div>' +

      '<h3 class="section-title">अध्याय पूर्णता सारांश</h3>' +
      '<div class="card">' +
        moduleStats.map(function (m) {
          return '<div class="bar-row">' +
            '<div class="bar-label"><span class="mini-icon">' + IC(m.mod.icon) + '</span>' + esc(m.mod.title) + '</div>' +
            '<div class="progress tall"><div class="progress-fill" style="width:' +
              (total ? Math.round((m.completedCount / total) * 100) : 0) + '%;background:' + m.mod.color + '"></div></div>' +
            '<div class="bar-num">' + m.completedCount + ' / ' + total + ' पूरा</div>' +
          '</div>';
        }).join('') +
      '</div>' +

      '<h3 class="section-title">हाल की गतिविधि</h3>' +
      '<div class="card">' +
        (recent.length
          ? '<ul class="point-list">' + recent.map(function (p) {
              return '<li><span class="tick">' + IC('people') + '</span><strong>' + esc(p.name) + '</strong> — ' +
                esc((global.App.dreamOf(p.dream) || {}).label || 'सपना नहीं चुना') +
                ' · अंतिम गतिविधि: ' + global.App.formatDate(p.updatedAt) + '</li>';
            }).join('') + '</ul>'
          : '<p class="muted">अभी कोई रिकॉर्ड नहीं है। बच्चों की प्रोफ़ाइल बनाएँ।</p>') +
      '</div>' +

      '<div class="row-actions">' +
        '<button class="btn btn-primary big" data-go="#/admin/children">' + IC('people') + ' बच्चों के रिकॉर्ड</button>' +
        '<button class="btn btn-outline big" id="csvBtn">' + IC('download') + ' CSV निर्यात</button>' +
        '<button class="btn btn-outline big" id="backupBtn">' + IC('save') + ' बैकअप</button>' +
      '</div>'
    );

    el('csvBtn').onclick = exportCsv;
    el('backupBtn').onclick = backup;
  }

  /* ================= मास्टर डैशबोर्ड — सभी गतिविधियाँ ================= */
  function allActivities() {
    var list = [];
    C.modules.forEach(function (mod) {
      mod.steps.forEach(function (step) {
        if ((step.type === 'activity' || step.type === 'practical') && step.activity) {
          list.push({
            id: step.activity.id,
            title: step.activity.title,
            moduleId: mod.id,
            moduleTitle: mod.title,
            color: mod.color
          });
        }
      });
    });
    return list;
  }

  function activityLog() {
    var A = global.App;
    var events = [];
    A.data.profiles.forEach(function (p) {
      if (!p.progress) return;
      Object.keys(p.progress).forEach(function (mid) {
        var pr = p.progress[mid];
        if (!pr || !pr.activities) return;
        Object.keys(pr.activities).forEach(function (aid) {
          var ts = pr.activities[aid];
          if (typeof ts !== 'number') return;
          events.push({ name: p.name, profileId: p.id, moduleId: mid, activityId: aid, ts: ts });
        });
      });
    });
    events.sort(function (a, b) { return b.ts - a.ts; });
    return events;
  }

  function renderMaster() {
    var A = global.App;

    /* गेट 1: मास्टर पासवर्ड अभी बना नहीं */
    if (!A.hasMaster()) {
      adminShell('मास्टर व्यवस्थापक — पहली बार सेटअप',
        '<div class="card login-card">' +
          '<div class="admin-badge big">' + IC('medal') + '</div>' +
          '<h2>मास्टर व्यवस्थापक बनाएँ</h2>' +
          '<p class="muted">मास्टर डैशबोर्ड में <strong>सभी बच्चों की सारी गतिविधियाँ</strong> ' +
            'एक जगह दिखती हैं — गतिविधि-वार सारांश, पूरा मैट्रिक्स और समय-रेखा। ' +
            'इसके लिए अलग मास्टर पासवर्ड बनाएँ।</p>' +
          '<label class="field-label">मास्टर पासवर्ड (कम से कम 6 अक्षर)</label>' +
          '<input class="field" type="password" id="msPw1" placeholder="नया मास्टर पासवर्ड">' +
          '<label class="field-label">मास्टर पासवर्ड दोबारा</label>' +
          '<input class="field" type="password" id="msPw2">' +
          '<button class="btn btn-primary big" id="msCreate">मास्टर डैशबोर्ड बनाएँ</button>' +
          '<p class="note">यह पासवर्ड सादे रूप में कहीं नहीं रहता (सुरक्षित hash में)। ' +
            'भूल जाने पर सेटिंग्स से दोबारा बनाया जा सकता है।</p>' +
        '</div>');
      el('msCreate').onclick = function () {
        var a = el('msPw1').value, b = el('msPw2').value;
        if (a.length < 6) return A.toast('मास्टर पासवर्ड कम से कम 6 अक्षर का रखें।', 'err');
        if (a !== b) return A.toast('पासवर्ड मेल नहीं खाते।', 'err');
        var salt = global.UjHash.makeSalt();
        var s = A.data.settings;
        s.masterSalt = salt;
        s.masterHash = global.UjHash.hashPassword(a, salt);
        A.saveSettings().then(function () {
          A.state.masterLoggedIn = true;
          A.toast('मास्टर डैशबोर्ड तैयार है!');
          renderMaster();
        });
      };
      return;
    }

    /* गेट 2: मास्टर लॉगिन */
    if (!A.state.masterLoggedIn) {
      adminShell('मास्टर डैशबोर्ड — लॉगिन',
        '<div class="card login-card">' +
          '<div class="admin-badge big">' + IC('medal') + '</div>' +
          '<h2>मास्टर व्यवस्थापक लॉगिन</h2>' +
          '<p class="muted">सभी गतिविधियाँ देखने के लिए मास्टर पासवर्ड डालें।</p>' +
          '<label class="field-label">मास्टर पासवर्ड</label>' +
          '<input class="field" type="password" id="msLogin" placeholder="मास्टर पासवर्ड">' +
          '<button class="btn btn-primary big" id="msLoginBtn">देखें</button>' +
        '</div>');
      var doLogin = function () {
        if (A.verifyMaster(el('msLogin').value)) {
          A.state.masterLoggedIn = true;
          A.toast('मास्टर डैशबोर्ड खुल गया।');
          renderMaster();
        } else {
          A.toast('मास्टर पासवर्ड गलत है।', 'err');
        }
      };
      el('msLoginBtn').onclick = doLogin;
      el('msLogin').onkeydown = function (e) { if (e.key === 'Enter') doLogin(); };
      el('msLogin').focus();
      return;
    }

    /* डैशबोर्ड */
    var acts = allActivities();
    var profiles = A.data.profiles;
    var events = activityLog();

    var totalSlots = acts.length * profiles.length;
    var doneSlots = events.length;
    var todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    var todayCount = events.filter(function (e) { return e.ts >= todayStart.getTime(); }).length;

    /* गतिविधि-वार सारांश */
    var actRows = acts.map(function (act) {
      var doneBy = 0, lastTs = 0;
      profiles.forEach(function (p) {
        var pr = p.progress && p.progress[act.moduleId];
        if (pr && pr.activities && pr.activities[act.id]) {
          doneBy++;
          var ts = pr.activities[act.id];
          if (typeof ts === 'number' && ts > lastTs) lastTs = ts;
        }
      });
      var pending = profiles.length - doneBy;
      return '<tr>' +
        '<td><span class="mini-icon" style="background:' + act.color + '22;border-radius:8px;padding:4px;display:inline-block;width:30px;height:30px">' +
          IC(C.moduleById(act.moduleId).icon) + '</span></td>' +
        '<td><strong>' + esc(act.title) + '</strong><br><span class="small muted">' + esc(act.moduleTitle) + '</span></td>' +
        '<td><span class="chip on">' + doneBy + ' पूरी</span></td>' +
        '<td><span class="chip ' + (pending > 0 ? 'off' : 'on') + '">' + pending + ' बाकी</span></td>' +
        '<td>' + (lastTs ? esc(A.formatDate(lastTs)) : '—') + '</td>' +
      '</tr>';
    }).join('');

    /* मैट्रिक्स: बच्चे × गतिविधियाँ */
    var matrixHead = '<tr><th class="sticky">बच्चे का नाम</th>' + acts.map(function (a) {
      return '<th class="matrix-col" title="' + esc(a.title) + '">' + esc(a.title.replace(/ .*/, '')) + '<br><span class="tiny">' + esc(a.moduleTitle.split(' ')[0]) + '</span></th>';
    }).join('') + '<th>कुल</th></tr>';

    var matrixRows = profiles.map(function (p) {
      var cells = acts.map(function (act) {
        var pr = p.progress && p.progress[act.moduleId];
        var ts = pr && pr.activities && pr.activities[act.id];
        return '<td class="matrix-cell">' + (ts ? '<span class="tick-ok" title="' + (typeof ts === 'number' ? esc(A.formatDate(ts)) : 'पूरा') + '">' + IC('check') + '</span>' : '<span class="tick-no">—</span>') + '</td>';
      }).join('');
      var myDone = acts.filter(function (act) {
        var pr = p.progress && p.progress[act.moduleId];
        return pr && pr.activities && pr.activities[act.id];
      }).length;
      return '<tr><td class="sticky"><strong>' + esc(p.name) + '</strong><br><span class="tiny muted">' + esc(A.classLabel(p.className) || 'कक्षा दर्ज नहीं') + '</span></td>' +
        cells + '<td><strong>' + myDone + '/' + acts.length + '</strong></td></tr>';
    }).join('');

    /* गतिविधि लॉग */
    var logRows = events.slice(0, 30).map(function (e) {
      var act = acts.filter(function (a) { return a.id === e.activityId; })[0];
      var mod = C.moduleById(e.moduleId);
      return '<tr>' +
        '<td>' + esc(A.formatDate(e.ts)) + '</td>' +
        '<td><strong>' + esc(e.name) + '</strong></td>' +
        '<td>' + esc(act ? act.title : e.activityId) + '</td>' +
        '<td><span class="tiny" style="color:' + (mod ? mod.color : '#666') + '">' + esc(mod ? mod.title : e.moduleId) + '</span></td>' +
      '</tr>';
    }).join('');

    adminShell('मास्टर डैशबोर्ड — सभी गतिविधियाँ (Master Dashboard)',
      '<div class="stat-grid">' +
        '<div class="stat-card"><div class="stat-icon">' + IC('people') + '</div>' +
          '<div class="stat-num">' + profiles.length + '</div><div class="stat-label">कुल बच्चे</div></div>' +
        '<div class="stat-card"><div class="stat-icon">' + IC('hand') + '</div>' +
          '<div class="stat-num">' + acts.length + '</div><div class="stat-label">कुल गतिविधियाँ (सभी अध्याय)</div></div>' +
        '<div class="stat-card"><div class="stat-icon">' + IC('check') + '</div>' +
          '<div class="stat-num">' + doneSlots + '</div><div class="stat-label">पूरी हुई गतिविधियाँ (कुल)</div></div>' +
        '<div class="stat-card"><div class="stat-icon">' + IC('clock') + '</div>' +
          '<div class="stat-num">' + Math.max(0, totalSlots - doneSlots) + '</div><div class="stat-label">बाकी गतिविधियाँ</div></div>' +
        '<div class="stat-card"><div class="stat-icon">' + IC('medal') + '</div>' +
          '<div class="stat-num">' + todayCount + '</div><div class="stat-label">आज पूरी हुईं</div></div>' +
      '</div>' +

      '<h3 class="section-title">गतिविधि-वार सारांश (Activity-wise Summary)</h3>' +
      '<div class="card table-card">' +
        '<table class="records"><thead><tr>' +
          '<th></th><th>गतिविधि</th><th>पूरी</th><th>बाकी</th><th>अंतिम बार</th>' +
        '</tr></thead><tbody>' + actRows + '</tbody></table>' +
      '</div>' +

      '<h3 class="section-title">गतिविधि मैट्रिक्स — किसने क्या किया (Who did what)</h3>' +
      '<div class="card table-card matrix-wrap">' +
        (profiles.length
          ? '<table class="records matrix"><thead>' + matrixHead + '</thead><tbody>' + matrixRows + '</tbody></table>'
          : '<p class="muted">अभी कोई बच्चा पंजीकृत नहीं है।</p>') +
      '</div>' +

      '<h3 class="section-title">गतिविधि लॉग (Activity Log — नवीनतम 30)</h3>' +
      '<div class="card table-card">' +
        (logRows
          ? '<table class="records"><thead><tr><th>दिनांक</th><th>बच्चा</th><th>गतिविधि</th><th>अध्याय</th></tr></thead><tbody>' + logRows + '</tbody></table>'
          : '<p class="muted">अभी कोई गतिविधि दर्ज नहीं हुई।</p>') +
      '</div>' +

      '<div class="row-actions">' +
        '<button class="btn btn-primary big" id="msCsv">' + IC('download') + ' गतिविधि रिपोर्ट (CSV)</button>' +
        '<button class="btn btn-ghost" id="msLock">मास्टर डैशबोर्ड बंद करें</button>' +
      '</div>');

    el('msCsv').onclick = function () { exportActivityCsv(acts); };
    el('msLock').onclick = function () {
      A.state.masterLoggedIn = false;
      A.toast('मास्टर डैशबोर्ड बंद कर दिया गया।');
      renderMaster();
    };
  }

  function exportActivityCsv(acts) {
    var A = global.App;
    var rows = [];
    var head = ['बच्चे का नाम', 'कक्षा', 'स्कूल'];
    acts.forEach(function (a) { head.push(a.title + ' (' + a.moduleTitle + ')'); });
    head.push('कुल पूरी');
    rows.push(head.map(csvCell).join(','));
    A.data.profiles.forEach(function (p) {
      var row = [p.name, A.classLabel(p.className) || '-', p.school || '-'];
      var done = 0;
      acts.forEach(function (a) {
        var pr = p.progress && p.progress[a.moduleId];
        var ts = pr && pr.activities && pr.activities[a.id];
        if (ts) done++;
        row.push(typeof ts === 'number' ? A.formatDate(ts) : (ts ? 'पूरा' : 'बाकी'));
      });
      row.push(done + '/' + acts.length);
      rows.push(row.map(csvCell).join(','));
    });
    var csv = '\ufeff' + rows.join('\r\n');
    A.download('ujjawal-master-activity-report-' + Date.now() + '.csv', csv, 'text/csv;charset=utf-8');
    A.toast('गतिविधि रिपोर्ट डाउनलोड हो गई।');
  }

  function renderChildren() {
    var all = global.App.data.profiles;
    var rows = all.map(function (p) {
      var A = global.App;
      var ms = Object.keys(p.milestones || {}).length;
      var age = A.calcAge(p.dob);
      return '<tr data-id="' + esc(p.id) + '">' +
        '<td>' + A.avatarHtml(p, 'tiny') + '</td>' +
        '<td><strong>' + esc(p.name) + '</strong><br><span class="small muted">' +
          esc((A.dreamOf(p.dream) || {}).label || '-') + '</span></td>' +
        '<td>' + esc(A.classLabel(p.className) || '—') + '</td>' +
        '<td>' + esc(p.school || '—') + '</td>' +
        '<td>' + esc(p.dob || '—') + '<br><span class="small muted">उम्र: ' + esc(age ? A.formatAge(age) : '—') + '</span></td>' +
        '<td>' + A.formatDate(p.createdAt) + '</td>' +
        '<td>' + ms + ' माइलस्टोन</td>' +
        '<td>' + (p.active === false ? '<span class="chip off">निष्क्रिय</span>' : '<span class="chip on">सक्रिय</span>') + '</td>' +
        '<td class="row-actions tight">' +
          '<button class="btn btn-outline small-btn" data-view="' + esc(p.id) + '">देखें</button>' +
          '<button class="btn btn-ghost small-btn" data-del="' + esc(p.id) + '">हटाएँ</button>' +
        '</td>' +
      '</tr>';
    }).join('');

    adminShell('सभी बच्चों के रिकॉर्ड',
      '<div class="toolbar">' +
        '<div class="search-box">' + IC('search') + '<input class="field" id="searchInput" placeholder="नाम से खोजें…"></div>' +
        '<button class="btn btn-outline" id="csvBtn2">' + IC('download') + ' CSV निर्यात</button>' +
      '</div>' +
      '<div class="card table-card">' +
        (all.length
          ? '<table class="records" id="recordsTable"><thead><tr>' +
            '<th></th><th>नाम और सपना</th><th>कक्षा</th><th>स्कूल</th><th>जन्मतिथि / उम्र</th>' +
            '<th>बनाई गई</th><th>प्रगति</th><th>स्थिति</th><th>कार्य</th>' +
            '</tr></thead><tbody>' + rows + '</tbody></table>'
          : '<div class="empty-state"><div class="empty-icon">' + IC('mascotWave') + '</div>' +
            '<p class="muted">अभी कोई बच्चा पंजीकृत नहीं है। ऐप में जाकर पहली प्रोफ़ाइल बनाएँ।</p></div>') +
      '</div>'
    );

    el('csvBtn2').onclick = exportCsv;

    var search = el('searchInput');
    if (search) {
      search.oninput = function () {
        var q = search.value.trim().toLowerCase();
        var table = el('recordsTable');
        if (!table) return;
        Array.prototype.forEach.call(table.tBodies[0].rows, function (r) {
          var hay = (r.cells[1].textContent + ' ' + r.cells[2].textContent + ' ' + r.cells[3].textContent).toLowerCase();
          r.style.display = hay.indexOf(q) === -1 ? 'none' : '';
        });
      };
    }

    Array.prototype.forEach.call(document.querySelectorAll('[data-view]'), function (n) {
      n.onclick = function () { global.App.go('#/admin/child/' + n.getAttribute('data-view')); };
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-del]'), function (n) {
      n.onclick = function () { confirmDelete(n.getAttribute('data-del')); };
    });
  }

  function confirmDelete(id) {
    var p = global.App.getProfile(id);
    if (!p) return;
    global.App.openModal(
      '<h3>रिकॉर्ड हटाएँ?</h3>' +
      '<p class="muted"><strong>' + esc(p.name) + '</strong> का पूरा रिकॉर्ड (प्रोफ़ाइल, फ़ोटो और प्रगति) स्थायी रूप से हट जाएगा। यह वापस नहीं आएगा।</p>' +
      '<div class="modal-actions">' +
        '<button class="btn btn-ghost" id="delCancel">रद्द करें</button>' +
        '<button class="btn btn-danger" id="delOk">हाँ, हटाएँ</button>' +
      '</div>'
    );
    el('delCancel').onclick = global.App.closeModal;
    el('delOk').onclick = function () {
      var idx = global.App.data.profiles.indexOf(p);
      if (idx >= 0) global.App.data.profiles.splice(idx, 1);
      global.App.saveProfiles().then(function () {
        global.App.closeModal();
        global.App.toast('रिकॉर्ड हटा दिया गया।');
        if (global.App.state.profileId === id) global.App.state.profileId = null;
        global.App.go('#/admin/children');
      });
    };
  }

  function renderChild(id) {
    var p = global.App.getProfile(id);
    if (!p) { global.App.go('#/admin/children'); return; }

    var moduleHtml = C.modules.map(function (mod) {
      var mp = moduleProgress(p, mod);
      var acts = [];
      mod.steps.forEach(function (step) {
        if ((step.type === 'activity' || step.type === 'practical') && step.activity) {
          var done = p.progress && p.progress[mod.id] && p.progress[mod.id].activities[step.activity.id];
          acts.push('<li><span class="tick">' + IC(done ? 'check' : 'clock') + '</span>' +
            esc(step.activity.title) + (done ? ' — पूरा' : ' — बाकी') + '</li>');
        }
      });
      return '<div class="card">' +
        '<div class="bar-label"><span class="mini-icon">' + IC(mod.icon) + '</span><strong>' + esc(mod.title) + '</strong></div>' +
        '<div class="progress tall"><div class="progress-fill" style="width:' + mp.pct + '%;background:' + mod.color + '"></div></div>' +
        '<p class="small muted">' + mp.done + ' / ' + mp.total + ' कदम' + (mp.completed ? ' · अध्याय पूरा' : '') + '</p>' +
        '<ul class="point-list compact">' + acts.join('') + '</ul>' +
      '</div>';
    }).join('');

    var msHtml = Object.keys(C.milestones).map(function (k) {
      var got = p.milestones && p.milestones[k];
      return '<div class="ms-card small' + (got ? ' earned' : '') + '">' +
        '<div class="ms-icon">' + IC(got ? 'medal' : 'lock') + '</div>' +
        '<strong>' + esc(C.milestones[k].label) + '</strong>' +
        '<span class="small muted">' + (got ? global.App.formatDate(got) : 'बाकी') + '</span></div>';
    }).join('');

    var A = global.App;
    var cons = A.consentOf(p);
    var age = A.calcAge(p.dob);

    var classOpts = '<option value="">— कक्षा चुनें —</option>' + A.classList().map(function (c) {
      return '<option value="' + c + '"' + (String(p.className) === c ? ' selected' : '') + '>' + A.classLabel(c) + '</option>';
    }).join('');

    var photoConsentState = cons.photoConsent === true
      ? '<span class="chip on">फ़ोटो-सहमति दर्ज</span>'
      : (cons.photoConsent === false
        ? '<span class="chip off">सहमति नहीं / वापस ली गई</span>'
        : '<span class="chip off">सहमति दर्ज नहीं</span>');

    adminShell('बच्चे की प्रोफ़ाइल',
      '<div class="card profile-detail">' +
        '<div class="detail-left">' +
          A.avatarHtml(p, 'big') +
          '<h2>' + esc(p.name) + '</h2>' +
          '<p class="muted">' + esc(A.classLabel(p.className) || 'कक्षा दर्ज नहीं') + '</p>' +
          '<p class="muted">' + esc(p.school || 'स्कूल दर्ज नहीं') + '</p>' +
          '<p class="muted">' + esc((A.dreamOf(p.dream) || {}).label || 'सपना नहीं चुना') + '</p>' +
          '<p class="small muted">जन्मतिथि: ' + esc(p.dob || '—') + '<br>उम्र: ' + esc(age ? A.formatAgeFull(age) : '—') + '</p>' +
          '<p class="small muted">बनाई गई: ' + A.formatDate(p.createdAt) + '<br>' +
            'अंतिम अद्यतन: ' + A.formatDate(p.updatedAt) + '</p>' +
          '<span class="chip ' + (p.active === false ? 'off' : 'on') + '">' + (p.active === false ? 'निष्क्रिय' : 'सक्रिय') + '</span>' +
        '</div>' +
        '<div class="detail-right">' +
          '<h3>प्रोफ़ाइल बदलें</h3>' +
          '<label class="field-label">नाम</label>' +
          '<input class="field" id="cdName" value="' + esc(p.name) + '">' +
          '<label class="field-label">कक्षा (Class / Kaksha)</label>' +
          '<select class="field" id="cdClass">' + classOpts + '</select>' +
          '<label class="field-label">स्कूल का नाम (School Name)</label>' +
          '<input class="field" id="cdSchool" value="' + esc(p.school || '') + '">' +
          '<label class="field-label">जन्मतिथि (Date of Birth)</label>' +
          '<input class="field" type="date" id="cdDob" value="' + esc(p.dob || '') + '" max="' + A.todayISO() + '" min="1900-01-01">' +
          '<div class="age-box" id="cdAgeBox"><span class="muted small">उम्र: ' + esc(age ? A.formatAgeFull(age) : '—') + '</span></div>' +
          '<label class="field-label">सपना</label>' +
          '<select class="field" id="cdDream">' +
            '<option value="">— चुनें —</option>' +
            C.dreams.map(function (d) {
              return '<option value="' + d.id + '"' + (p.dream === d.id ? ' selected' : '') + '>' + esc(d.label) + '</option>';
            }).join('') +
          '</select>' +
          '<label class="field-label">फ़ोटो</label>' +
          '<div class="photo-actions">' +
            '<input type="file" id="cdFile" accept="image/*" class="hidden-input">' +
            '<button class="btn btn-outline" id="cdUpload">' + IC('camera') + ' फ़ोटो बदलें</button>' +
            '<button class="btn btn-ghost" id="cdRemovePhoto">' + IC('bin') + ' फ़ोटो हटाएँ</button>' +
          '</div>' +
          '<p class="note small">फ़ोटो तभी दिखती है जब फ़ोटो-सहमति दर्ज हो। अनुमति के बिना फ़ोटो नहीं दिखाई जाती।</p>' +
          '<div class="row-actions tight">' +
            '<button class="btn btn-primary" id="cdSave">' + IC('save') + ' सहेजें</button>' +
            '<button class="btn btn-outline" id="cdToggle">' + (p.active === false ? 'सक्रिय करें' : 'निष्क्रिय करें') + '</button>' +
            '<button class="btn btn-danger" id="cdDelete">' + IC('bin') + ' रिकॉर्ड हटाएँ</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<h3 class="section-title">सहमति रिकॉर्ड (Consent Record)</h3>' +
      '<div class="card consent-card">' +
        '<div class="consent-grid">' +
          '<div><span class="muted small">नियम एवं गोपनीयता स्वीकृति</span><br>' +
            (cons.termsAccepted ? '<span class="chip on">स्वीकृत</span>' : '<span class="chip off">दर्ज नहीं</span>') + '</div>' +
          '<div><span class="muted small">स्वीकृति दिनांक</span><br>' + esc(cons.acceptedAt ? A.formatDate(cons.acceptedAt) : '—') + '</div>' +
          '<div><span class="muted small">नियम संस्करण</span><br>' + esc(cons.termsVersion || '—') + '</div>' +
          '<div><span class="muted small">अभिभावक का नाम</span><br>' + esc(cons.parentName || '—') + '</div>' +
          '<div><span class="muted small">बच्चे से संबंध</span><br>' + esc(cons.relationship || '—') + '</div>' +
          '<div><span class="muted small">फ़ोटो-सहमति</span><br>' + photoConsentState + '</div>' +
          '<div><span class="muted small">फ़ोटो-सहमति दिनांक</span><br>' + esc(cons.photoConsentAt ? A.formatDate(cons.photoConsentAt) : '—') + '</div>' +
          '<div><span class="muted small">सहमति वापसी दिनांक</span><br>' + esc(cons.photoConsentWithdrawnAt ? A.formatDate(cons.photoConsentWithdrawnAt) : '—') + '</div>' +
          '<div><span class="muted small">रिकॉर्ड प्रकार</span><br>' +
            (cons.migrated
              ? '<span class="chip off">पुराना रिकॉर्ड — सहमति स्थानांतरित, कृपया जाँचकर पुष्टि करें</span>'
              : '<span class="chip on">नया रिकॉर्ड — सहमति फ़ॉर्म से दर्ज</span>') + '</div>' +
        '</div>' +
        '<div class="row-actions tight">' +
          (cons.photoConsent === true
            ? '<button class="btn btn-danger" id="cdWithdrawPhoto">फ़ोटो-सहमति वापस लें</button>'
            : '<button class="btn btn-green" id="cdGrantPhoto">फ़ोटो-सहमति दर्ज करें</button>') +
        '</div>' +
        '<p class="small muted">सहमति वापस लेते ही बच्चे की फ़ोटो हर जगह दिखनी बंद हो जाती है। रिकॉर्ड और सीखने की प्रगति बनी रहती है।</p>' +
      '</div>' +

      '<h3 class="section-title">सीखने के माइलस्टोन</h3>' +
      '<div class="ms-grid">' + msHtml + '</div>' +

      '<h3 class="section-title">अध्याय और गतिविधियाँ</h3>' +
      '<div class="learn-list">' + moduleHtml + '</div>' +

      '<div class="row-actions">' +
        '<button class="btn btn-ghost" data-go="#/admin/children">' + IC('back') + ' सूची में वापस</button>' +
      '</div>'
    );

    var photoData = A.photoAllowed(p) ? p.photo : (p.photo || null);

    el('cdDob').oninput = el('cdDob').onchange = function () {
      var a = A.calcAge(el('cdDob').value);
      el('cdAgeBox').innerHTML = '<span class="muted small">उम्र: ' + esc(a ? A.formatAgeFull(a) : '—') + '</span>';
    };
    el('cdUpload').onclick = function () {
      if (A.consentOf(p).photoConsent !== true) {
        return global.App.toast('पहले फ़ोटो-सहमति दर्ज करें, फिर फ़ोटो बदलें।', 'err');
      }
      el('cdFile').click();
    };
    el('cdFile').onchange = function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      resize(file, 360).then(function (url) {
        photoData = url;
        global.App.toast('नई फ़ोटो तैयार है — सहेजें दबाएँ।');
      });
    };
    el('cdRemovePhoto').onclick = function () {
      photoData = null;
      global.App.toast('फ़ोटो हटा दी जाएगी — सहेजें दबाएँ।');
    };

    var withdrawBtn = el('cdWithdrawPhoto');
    if (withdrawBtn) {
      withdrawBtn.onclick = function () {
        p.consent = p.consent || {};
        p.consent.photoConsent = false;
        p.consent.photoConsentAt = null;
        p.consent.photoConsentWithdrawnAt = Date.now();
        p.consent.updatedAt = Date.now();
        p.photo = null;
        p.updatedAt = Date.now();
        global.App.saveProfiles().then(function () {
          global.App.toast('फ़ोटो-सहमति वापस ले ली गई। फ़ोटो अब नहीं दिखेगी।');
          renderChild(id);
        });
      };
    }
    var grantBtn = el('cdGrantPhoto');
    if (grantBtn) {
      grantBtn.onclick = function () {
        p.consent = p.consent || {};
        p.consent.photoConsent = true;
        p.consent.photoConsentAt = Date.now();
        p.consent.photoConsentWithdrawnAt = null;
        p.consent.updatedAt = Date.now();
        p.updatedAt = Date.now();
        global.App.saveProfiles().then(function () {
          global.App.toast('फ़ोटो-सहमति दर्ज कर दी गई।');
          renderChild(id);
        });
      };
    }

    el('cdSave').onclick = function () {
      var name = el('cdName').value.trim();
      var dob = el('cdDob').value;
      if (name.length < 2) return global.App.toast('नाम ठीक से लिखें।', 'err');
      if (dob && !A.calcAge(dob)) return global.App.toast('जन्मतिथि सही नहीं है। आज या उससे पहले की तारीख चुनें।', 'err');
      p.name = name;
      p.className = el('cdClass').value || '';
      p.school = el('cdSchool').value.trim();
      p.dob = dob;
      p.dream = el('cdDream').value || null;
      if (A.consentOf(p).photoConsent === true) {
        p.photo = photoData;
      } else {
        p.photo = null;
      }
      p.updatedAt = Date.now();
      global.App.saveProfiles().then(function () {
        global.App.toast('प्रोफ़ाइल सहेज दी गई।');
        renderChild(id);
      });
    };
    el('cdToggle').onclick = function () {
      p.active = (p.active === false);
      p.updatedAt = Date.now();
      global.App.saveProfiles().then(function () {
        global.App.toast(p.active ? 'प्रोफ़ाइल सक्रिय कर दी गई।' : 'प्रोफ़ाइल निष्क्रिय कर दी गई।');
        renderChild(id);
      });
    };
    el('cdDelete').onclick = function () { confirmDelete(id); };
  }

  function resize(file, maxSize) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = reject;
      reader.onload = function () {
        var img = new Image();
        img.onerror = reject;
        img.onload = function () {
          var scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          var canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          try { resolve(canvas.toDataURL('image/jpeg', 0.82)); }
          catch (e) { resolve(reader.result); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function renderSettings() {
    var s = global.App.data.settings;

    adminShell('सेटिंग्स, बैकअप और पुनर्स्थापना',
      '<div class="card">' +
        '<h3>व्यवस्थापक पासवर्ड बदलें</h3>' +
        '<label class="field-label">नया पासवर्ड</label>' +
        '<input class="field" type="password" id="pwNew" placeholder="कम से कम 6 अक्षर">' +
        '<label class="field-label">नया पासवर्ड दोबारा</label>' +
        '<input class="field" type="password" id="pwNew2">' +
        '<button class="btn btn-primary" id="pwSave">पासवर्ड बदलें</button>' +
      '</div>' +

      '<div class="card">' +
        '<h3>फैसिलिटेटर PIN बदलें</h3>' +
        '<p class="muted small">यह PIN प्रोफ़ाइल बनाने/बदलने और प्रगति रीसेट करने के लिए लगता है।</p>' +
        '<label class="field-label">नया PIN (4-6 अंक)</label>' +
        '<input class="field" type="password" inputmode="numeric" id="pinNew">' +
        '<label class="field-label">नया PIN दोबारा</label>' +
        '<input class="field" type="password" inputmode="numeric" id="pinNew2">' +
        '<button class="btn btn-primary" id="pinSave">PIN बदलें</button>' +
      '</div>' +

      '<div class="card">' +
        '<h3>मास्टर व्यवस्थापक पासवर्ड बदलें</h3>' +
        '<p class="muted small">मास्टर डैशबोर्ड (सभी गतिविधियों की पूरी जानकारी) इसी पासवर्ड से खुलता है।</p>' +
        '<label class="field-label">नया मास्टर पासवर्ड</label>' +
        '<input class="field" type="password" id="msNew" placeholder="कम से कम 6 अक्षर">' +
        '<label class="field-label">नया मास्टर पासवर्ड दोबारा</label>' +
        '<input class="field" type="password" id="msNew2">' +
        '<button class="btn btn-primary" id="msSave">मास्टर पासवर्ड बदलें</button>' +
      '</div>' +

      '<div class="card">' +
        '<h3>डेटा बैकअप और पुनर्स्थापना</h3>' +
        '<ul class="point-list">' +
          '<li>बैकअप में सभी बच्चों के रिकॉर्ड, फ़ोटो और प्रगति शामिल होती है।</li>' +
          '<li>बैकअप फ़ाइल को सुरक्षित जगह (ताले वाली अलमारी / पासवर्ड-सुरक्षित ड्राइव) में रखें।</li>' +
          '<li>पुनर्स्थापना में वर्तमान डेटा बैकअप फ़ाइल से बदल जाएगा।</li>' +
        '</ul>' +
        '<div class="row-actions tight">' +
          '<button class="btn btn-primary" id="backupBtn2">' + IC('save') + ' बैकअप बनाएँ</button>' +
          '<input type="file" id="restoreFile" accept=".json,application/json" class="hidden-input">' +
          '<button class="btn btn-outline" id="restoreBtn">' + IC('download') + ' बैकअप से पुनर्स्थापित करें</button>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<h3>पूरा डेटा मिटाएँ</h3>' +
        '<p class="muted small">यह सभी बच्चों के रिकॉर्ड और सेटिंग्स मिटा देगा। केवल तभी करें जब लैब कंप्यूटर किसी और को सौंपना हो।</p>' +
        '<button class="btn btn-danger" id="wipeBtn">' + IC('bin') + ' सारा डेटा मिटाएँ</button>' +
      '</div>' +

      '<div class="card">' +
        '<h3>संस्था की जानकारी</h3>' +
        '<label class="field-label">लैब का नाम</label>' +
        '<input class="field" id="labName" value="' + esc(s.labName || 'Ujjawal Computer Lab') + '">' +
        '<button class="btn btn-outline" id="labSave">सहेजें</button>' +
      '</div>'
    );

    el('pwSave').onclick = function () {
      var a = el('pwNew').value, b = el('pwNew2').value;
      if (a.length < 6) return global.App.toast('पासवर्ड कम से कम 6 अक्षर का रखें।', 'err');
      if (a !== b) return global.App.toast('पासवर्ड मेल नहीं खाते।', 'err');
      var salt = global.UjHash.makeSalt();
      s.adminSalt = salt;
      s.adminHash = global.UjHash.hashPassword(a, salt);
      global.App.saveSettings().then(function () {
        global.App.toast('पासवर्ड बदल दिया गया।');
        el('pwNew').value = ''; el('pwNew2').value = '';
      });
    };

    el('pinSave').onclick = function () {
      var a = el('pinNew').value, b = el('pinNew2').value;
      if (!/^\d{4,6}$/.test(a)) return global.App.toast('PIN 4 से 6 अंकों का रखें।', 'err');
      if (a !== b) return global.App.toast('PIN मेल नहीं खाते।', 'err');
      var salt = global.UjHash.makeSalt();
      s.pinSalt = salt;
      s.pinHash = global.UjHash.hashPassword(a, salt);
      global.App.saveSettings().then(function () {
        global.App.toast('PIN बदल दिया गया।');
        el('pinNew').value = ''; el('pinNew2').value = '';
      });
    };

    el('msSave').onclick = function () {
      var a = el('msNew').value, b = el('msNew2').value;
      if (a.length < 6) return global.App.toast('मास्टर पासवर्ड कम से कम 6 अक्षर का रखें।', 'err');
      if (a !== b) return global.App.toast('मास्टर पासवर्ड मेल नहीं खाते।', 'err');
      var salt = global.UjHash.makeSalt();
      s.masterSalt = salt;
      s.masterHash = global.UjHash.hashPassword(a, salt);
      global.App.state.masterLoggedIn = true;
      global.App.saveSettings().then(function () {
        global.App.toast('मास्टर पासवर्ड बदल दिया गया।');
        el('msNew').value = ''; el('msNew2').value = '';
      });
    };

    el('backupBtn2').onclick = backup;
    el('restoreBtn').onclick = function () { el('restoreFile').click(); };
    el('restoreFile').onchange = function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) restore(f);
    };

    el('wipeBtn').onclick = function () {
      global.App.openModal(
        '<h3>सारा डेटा मिटाएँ?</h3>' +
        '<p class="muted">सभी बच्चों के रिकॉर्ड, फ़ोटो, प्रगति और सेटिंग्स मिट जाएँगी। यह वापस नहीं आएगा।</p>' +
        '<div class="modal-actions">' +
          '<button class="btn btn-ghost" id="wipeCancel">रद्द करें</button>' +
          '<button class="btn btn-danger" id="wipeOk">हाँ, सब मिटाएँ</button>' +
        '</div>'
      );
      el('wipeCancel').onclick = global.App.closeModal;
      el('wipeOk').onclick = function () {
        Store.clearAll().then(function () {
          return global.App.loadAll();
        }).then(function () {
          global.App.state.adminLoggedIn = false;
          global.App.state.profileId = null;
          global.App.closeModal();
          global.App.toast('सारा डेटा मिटा दिया गया।');
          global.App.go('#/setup');
        });
      };
    };

    el('labSave').onclick = function () {
      s.labName = el('labName').value.trim() || 'Ujjawal Computer Lab';
      global.App.saveSettings().then(function () {
        global.App.toast('सहेज दिया गया।');
      });
    };
  }

  global.Admin = { render: render, exportCsv: exportCsv, backup: backup, restore: restore };
})(window);
