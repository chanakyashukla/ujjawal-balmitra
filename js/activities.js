/* ============================================================
   Ujjawal बालमित्र - इंटरैक्टिव गतिविधि इंजन
   प्रकार: pick, multi, classify, match, click, dblclick,
           dragdrop, keyboard-find, keyboard-type
   ============================================================ */
(function (global) {
  'use strict';

  var IC = function (name) { return global.UjContent.icon(name); };
  var AMP = String.fromCharCode(38);
  var esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, AMP + 'amp;').replace(/</g, AMP + 'lt;').replace(/>/g, AMP + 'gt;')
      .replace(/"/g, AMP + 'quot;');
  };

  /* हल्की ध्वनि (पूरी तरह वैकल्पिक) */
  var audioCtx = null;
  function chime(ok) {
    try {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.value = ok ? 660 : 220;
      g.gain.value = 0.04;
      o.connect(g); g.connect(audioCtx.destination);
      o.start();
      o.frequency.setValueAtTime(ok ? 880 : 180, audioCtx.currentTime + 0.12);
      o.stop(audioCtx.currentTime + 0.22);
    } catch (e) { /* ध्वनि न मिले तो चुपचाप आगे */ }
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var Activities = {
    /* पूरी गतिविधि को container में चलाता है */
    render: function (container, activity, opts) {
      opts = opts || {};
      var tasks = activity.tasks || [];
      var index = 0;
      var solved = {};

      function paint() {
        var dots = '';
        for (var i = 0; i < tasks.length; i++) {
          dots += '<span class="task-dot' + (solved[i] ? ' done' : '') +
            (i === index ? ' active' : '') + '"></span>';
        }
        container.innerHTML =
          '<div class="activity-head">' +
            '<div class="activity-icon">' + IC(activity.icon) + '</div>' +
            '<div>' +
              '<h3>' + esc(activity.title) + '</h3>' +
              '<p class="muted">' + esc(activity.intro || '') + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="task-dots">' + dots + '</div>' +
          '<div class="task-box" id="taskBox"></div>' +
          '<div class="feedback" id="feedback" hidden></div>' +
          '<div class="activity-nav">' +
            '<button class="btn btn-ghost" id="btnHint">💡 संकेत</button>' +
            '<span class="flex"></span>' +
            '<button class="btn btn-primary" id="btnNext" hidden>आगे बढ़ो →</button>' +
          '</div>';

        var task = tasks[index];
        renderTask(document.getElementById('taskBox'), task, onSuccess);

        document.getElementById('btnHint').onclick = function () {
          showFeedback(false, task.hint || 'ध्यान से देखो और फिर कोशिश करो।', true);
        };
        document.getElementById('btnNext').onclick = function () {
          if (index < tasks.length - 1) {
            index++;
            paint();
          } else {
            finish();
          }
        };
      }

      function onSuccess(message) {
        solved[index] = true;
        if (opts.onTaskDone) opts.onTaskDone(index);
        showFeedback(true, message || 'बहुत बढ़िया!');
        var nextBtn = document.getElementById('btnNext');
        if (nextBtn) {
          nextBtn.hidden = false;
          nextBtn.textContent = index < tasks.length - 1 ? 'आगे बढ़ो →' : 'पूरा करो ✓';
        }
      }

      function showFeedback(ok, message, isHint) {
        var box = document.getElementById('feedback');
        if (!box) return;
        box.hidden = false;
        box.className = 'feedback ' + (isHint ? 'hint' : (ok ? 'ok' : 'try'));
        box.innerHTML = '<span class="fb-icon">' + (isHint ? IC('bulb') : (ok ? IC('check') : IC('warning'))) + '</span>' +
          '<div><strong>' + (isHint ? 'संकेत' : (ok ? 'शाबाश!' : 'एक बार और')) + '</strong><br>' + esc(message) + '</div>';
        if (ok) chime(true);
      }

      function onFail(message) {
        showFeedback(false, message || 'यह सही नहीं है। फिर कोशिश करो।');
      }

      function finish() {
        container.innerHTML =
          '<div class="activity-finish">' +
            '<div class="finish-icon">' + IC('check') + '</div>' +
            '<h3>गतिविधि पूरी हुई!</h3>' +
            '<p>' + esc(activity.doneMsg || 'आपने सभी काम सही किए। बहुत बढ़िया!') + '</p>' +
          '</div>';
        chime(true);
        if (opts.onDone) opts.onDone();
      }

      paint();
    }
  };

  /* ---------- हर काम (task) का रेंडर ---------- */
  function renderTask(box, task, onSuccess, onFail) {
    var html = '<div class="task-prompt">' + esc(task.prompt) + '</div>';
    box.innerHTML = html;
    var body = document.createElement('div');
    body.className = 'task-body';
    box.appendChild(body);

    switch (task.type) {
      case 'pick': renderPick(body, task, onSuccess); break;
      case 'multi': renderMulti(body, task, onSuccess); break;
      case 'classify': renderClassify(body, task, onSuccess); break;
      case 'match': renderMatch(body, task, onSuccess); break;
      case 'click': renderClick(body, task, onSuccess); break;
      case 'dblclick': renderDblClick(body, task, onSuccess); break;
      case 'dragdrop': renderDragDrop(body, task, onSuccess); break;
      case 'keyboard-find': renderKeyboardFind(body, task, onSuccess); break;
      case 'keyboard-type': renderKeyboardType(body, task, onSuccess); break;
      default: body.innerHTML = '<p>यह काम अभी उपलब्ध नहीं है।</p>';
    }
  }

  /* ---------- 1. सही विकल्प चुनो ---------- */
  function renderPick(body, task, onSuccess) {
    var wrap = document.createElement('div');
    wrap.className = 'option-grid';
    (task.options || []).forEach(function (opt, i) {
      var btn = document.createElement('button');
      btn.className = 'option-card';
      btn.innerHTML = '<div class="option-icon">' + IC(opt.icon) + '</div>' +
        '<strong>' + esc(opt.label) + '</strong>' +
        (opt.text ? '<span class="muted small">' + esc(opt.text) + '</span>' : '');
      btn.onclick = function () {
        if (opt.correct) {
          Array.prototype.forEach.call(wrap.children, function (c) { c.disabled = true; });
          btn.classList.add('correct');
          onSuccess(task.success);
        } else {
          btn.classList.add('wrong');
          setTimeout(function () { btn.classList.remove('wrong'); }, 700);
          var fb = document.getElementById('feedback');
          if (fb) {
            fb.hidden = false;
            fb.className = 'feedback try';
            fb.innerHTML = '<span class="fb-icon">' + IC('warning') + '</span>' +
              '<div><strong>एक बार और</strong><br>' + esc(task.hint || 'यह विकल्प ठीक नहीं है। फिर सोचो।') + '</div>';
          }
        }
      };
      wrap.appendChild(btn);
    });
    body.appendChild(wrap);
  }

  /* ---------- 2. कई सही विकल्प ---------- */
  function renderMulti(body, task, onSuccess) {
    var selected = {};
    var wrap = document.createElement('div');
    wrap.className = 'option-grid';
    (task.options || []).forEach(function (opt, i) {
      var btn = document.createElement('button');
      btn.className = 'option-card selectable';
      btn.innerHTML = '<div class="option-icon">' + IC(opt.icon) + '</div>' +
        '<strong>' + esc(opt.label) + '</strong>' +
        (opt.text ? '<span class="muted small">' + esc(opt.text) + '</span>' : '');
      btn.onclick = function () {
        if (btn.classList.contains('picked')) {
          btn.classList.remove('picked');
          delete selected[i];
        } else {
          btn.classList.add('picked');
          selected[i] = true;
        }
      };
      wrap.appendChild(btn);
    });
    body.appendChild(wrap);
    var check = document.createElement('button');
    check.className = 'btn btn-primary';
    check.textContent = 'जाँचो ✓';
    check.style.marginTop = '14px';
    check.onclick = function () {
      var ok = true;
      (task.options || []).forEach(function (opt, i) {
        var isSel = !!selected[i];
        if (!!opt.correct !== isSel) ok = false;
      });
      if (ok) {
        Array.prototype.forEach.call(wrap.children, function (c) { c.disabled = true; });
        check.disabled = true;
        onSuccess(task.success);
      } else {
        var fb = document.getElementById('feedback');
        if (fb) {
          fb.hidden = false;
          fb.className = 'feedback try';
          fb.innerHTML = '<span class="fb-icon">' + IC('warning') + '</span>' +
            '<div><strong>एक बार और</strong><br>' + esc(task.hint || 'सभी सही विकल्प चुनो।') + '</div>';
        }
      }
    };
    body.appendChild(check);
  }

  /* ---------- 3. सुरक्षित / असुरक्षित ---------- */
  function renderClassify(body, task, onSuccess) {
    var card = document.createElement('div');
    card.className = 'classify-card';
    card.innerHTML = '<div class="classify-icon">' + IC(task.item.icon) + '</div>' +
      '<strong>' + esc(task.item.label) + '</strong>';
    body.appendChild(card);
    var row = document.createElement('div');
    row.className = 'classify-actions';
    (task.options || []).forEach(function (opt) {
      var btn = document.createElement('button');
      btn.className = 'btn ' + (opt.correct ? 'btn-green' : 'btn-red-outline');
      btn.textContent = opt.label;
      btn.onclick = function () {
        if (opt.correct) {
          btn.classList.add('picked');
          Array.prototype.forEach.call(row.children, function (c) { c.disabled = true; });
          onSuccess(task.success);
        } else {
          btn.classList.add('wrong');
          setTimeout(function () { btn.classList.remove('wrong'); }, 700);
          var fb = document.getElementById('feedback');
          if (fb) {
            fb.hidden = false;
            fb.className = 'feedback try';
            fb.innerHTML = '<span class="fb-icon">' + IC('warning') + '</span>' +
              '<div><strong>एक बार और</strong><br>' + esc(task.hint || 'दोबारा सोचो।') + '</div>';
          }
        }
      };
      row.appendChild(btn);
    });
    body.appendChild(row);
  }

  /* ---------- 4. मिलान करो ---------- */
  function renderMatch(body, task, onSuccess) {
    var pairs = task.pairs || [];
    var leftWrap = document.createElement('div');
    var rightWrap = document.createElement('div');
    leftWrap.className = 'match-col';
    rightWrap.className = 'match-col';
    var grid = document.createElement('div');
    grid.className = 'match-grid';
    grid.appendChild(leftWrap);
    grid.appendChild(rightWrap);
    body.appendChild(grid);

    var selectedLeft = null;
    var matched = 0;
    var rightItems = shuffle(pairs.map(function (p, i) { return { p: p, i: i }; }));

    pairs.forEach(function (pair, i) {
      var b = document.createElement('button');
      b.className = 'match-item';
      b.innerHTML = '<span>' + esc(pair.left.label) + '</span>';
      b.onclick = function () {
        if (b.classList.contains('matched')) return;
        Array.prototype.forEach.call(leftWrap.children, function (c) { c.classList.remove('picked'); });
        b.classList.add('picked');
        selectedLeft = i;
      };
      leftWrap.appendChild(b);
    });

    rightItems.forEach(function (entry) {
      var b = document.createElement('button');
      b.className = 'match-item';
      b.innerHTML = '<span class="match-icon">' + IC(entry.p.right.icon) + '</span><span>' + esc(entry.p.right.label) + '</span>';
      b.onclick = function () {
        if (b.classList.contains('matched') || selectedLeft === null) return;
        if (entry.i === selectedLeft) {
          b.classList.add('matched');
          var leftBtn = leftWrap.children[selectedLeft];
          leftBtn.classList.remove('picked');
          leftBtn.classList.add('matched');
          matched++;
          selectedLeft = null;
          if (matched === pairs.length) onSuccess(task.success);
        } else {
          b.classList.add('wrong');
          setTimeout(function () { b.classList.remove('wrong'); }, 700);
          var fb = document.getElementById('feedback');
          if (fb) {
            fb.hidden = false;
            fb.className = 'feedback try';
            fb.innerHTML = '<span class="fb-icon">' + IC('warning') + '</span>' +
              '<div><strong>मेल नहीं खाया</strong><br>' + esc(task.hint || 'पहले बाईं ओर से नाम चुनो, फिर दाईं ओर से चित्र।') + '</div>';
          }
        }
      };
      rightWrap.appendChild(b);
    });
  }

  /* ---------- 5. सही चीज़ पर क्लिक (माउस) ---------- */
  function renderClick(body, task, onSuccess) {
    var scene = document.createElement('div');
    scene.className = 'click-scene';
    (task.objects || []).forEach(function (obj) {
      var b = document.createElement('button');
      b.className = 'scene-object';
      b.style.left = obj.x + '%';
      b.style.top = obj.y + '%';
      b.innerHTML = '<div class="option-icon">' + IC(obj.icon) + '</div><strong>' + esc(obj.label) + '</strong>';
      b.onclick = function () {
        if (obj.correct) {
          b.classList.add('correct');
          Array.prototype.forEach.call(scene.children, function (c) { c.disabled = true; });
          onSuccess(task.success);
        } else {
          b.classList.add('wrong');
          setTimeout(function () { b.classList.remove('wrong'); }, 700);
          var fb = document.getElementById('feedback');
          if (fb) {
            fb.hidden = false;
            fb.className = 'feedback try';
            fb.innerHTML = '<span class="fb-icon">' + IC('warning') + '</span>' +
              '<div><strong>यह नहीं</strong><br>' + esc(task.hint || 'सही चित्र पर क्लिक करो।') + '</div>';
          }
        }
      };
      scene.appendChild(b);
    });
    body.appendChild(scene);
  }

  /* ---------- 6. डबल क्लिक ---------- */
  function renderDblClick(body, task, onSuccess) {
    var last = 0;
    var stage = document.createElement('div');
    stage.className = 'dbl-stage';
    stage.innerHTML = '<div class="dbl-icon">' + IC(task.object.icon) + '</div>' +
      '<strong>' + esc(task.object.label) + '</strong>' +
      '<div class="muted small">👆👆 दो बार जल्दी-जल्दी क्लिक करो</div>';
    stage.style.cursor = 'pointer';
    function tryDouble() {
      var now = Date.now();
      if (now - last < 600) {
        stage.classList.add('open');
        onSuccess(task.success);
      } else {
        last = now;
        stage.classList.add('tap');
        setTimeout(function () { stage.classList.remove('tap'); }, 250);
      }
    }
    stage.addEventListener('click', tryDouble);
    stage.addEventListener('dblclick', function (e) { e.preventDefault(); });
    body.appendChild(stage);
  }

  /* ---------- 7. खींचकर छोड़ो ---------- */
  function renderDragDrop(body, task, onSuccess) {
    var itemsRow = document.createElement('div');
    itemsRow.className = 'drop-row';
    var slotsRow = document.createElement('div');
    slotsRow.className = 'drop-row';
    body.appendChild(itemsRow);
    body.appendChild(slotsRow);

    var dragged = null;
    var done = 0;

    (task.items || []).forEach(function (item) {
      var b = document.createElement('button');
      b.className = 'drop-item';
      b.setAttribute('draggable', 'true');
      b.dataset.id = item.id;
      b.innerHTML = '<div class="option-icon">' + IC(item.icon) + '</div><strong>' + esc(item.label) + '</strong>';
      b.addEventListener('dragstart', function () {
        dragged = item.id;
        b.classList.add('dragging');
      });
      b.addEventListener('dragend', function () {
        b.classList.remove('dragging');
      });
      b.addEventListener('click', function () {
        if (b.classList.contains('placed')) return;
        Array.prototype.forEach.call(itemsRow.children, function (c) { c.classList.remove('picked'); });
        b.classList.add('picked');
        dragged = item.id;
      });
      itemsRow.appendChild(b);
    });

    (task.slots || []).forEach(function (slot) {
      var s = document.createElement('div');
      s.className = 'drop-slot';
      s.innerHTML = '<div class="option-icon">' + IC(slot.icon) + '</div><strong>' + esc(slot.label) + '</strong>';
      s.addEventListener('dragover', function (e) {
        e.preventDefault();
        s.classList.add('hover');
      });
      s.addEventListener('dragleave', function () { s.classList.remove('hover'); });
      s.addEventListener('drop', function (e) {
        e.preventDefault();
        s.classList.remove('hover');
        place(dragged, slot, s);
      });
      s.addEventListener('click', function () {
        place(dragged, slot, s);
      });
      slotsRow.appendChild(s);
    });

    function place(itemId, slot, s) {
      if (!itemId) return;
      if (slot.accept === itemId) {
        s.classList.add('filled');
        var el = itemsRow.querySelector('[data-id="' + itemId + '"]');
        if (el) {
          el.classList.remove('picked');
          el.classList.add('placed');
          el.setAttribute('draggable', 'false');
        }
        dragged = null;
        done++;
        if (done >= (task.slots || []).length) onSuccess(task.success);
      } else {
        s.classList.add('wrong');
        setTimeout(function () { s.classList.remove('wrong'); }, 700);
        var fb = document.getElementById('feedback');
        if (fb) {
          fb.hidden = false;
          fb.className = 'feedback try';
          fb.innerHTML = '<span class="fb-icon">' + IC('warning') + '</span>' +
            '<div><strong>यहाँ नहीं</strong><br>' + esc(task.hint || 'सही जगह पर छोड़ो।') + '</div>';
        }
      }
    }
  }

  /* ---------- 8. कीबोर्ड पर कुंजी ढूँढो ---------- */
  var KEY_ROWS = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
  ];

  function buildKeyboard(onKey) {
    var kb = document.createElement('div');
    kb.className = 'keyboard';
    KEY_ROWS.forEach(function (row) {
      var r = document.createElement('div');
      r.className = 'kb-row';
      row.forEach(function (k) {
        var key = document.createElement('button');
        key.className = 'kb-key' + (/[0-9]/.test(k) ? ' num' : '');
        key.textContent = k;
        key.dataset.key = k;
        key.onclick = function () { onKey(k, key); };
        r.appendChild(key);
      });
      kb.appendChild(r);
    });
    var lastRow = document.createElement('div');
    lastRow.className = 'kb-row';
    var space = document.createElement('button');
    space.className = 'kb-key space';
    space.textContent = 'स्पेस';
    space.dataset.key = ' ';
    space.onclick = function () { onKey(' ', space); };
    var back = document.createElement('button');
    back.className = 'kb-key back';
    back.textContent = '⌫ हटाओ';
    back.onclick = function () { onKey('\b', back); };
    lastRow.appendChild(back);
    lastRow.appendChild(space);
    kb.appendChild(lastRow);
    return kb;
  }

  function renderKeyboardFind(body, task, onSuccess) {
    var kb = buildKeyboard(function (k, el) {
      if (k === '\b') return;
      if (k.toUpperCase() === String(task.answer).toUpperCase()) {
        el.classList.add('correct');
        onSuccess(task.success);
      } else {
        el.classList.add('wrong');
        setTimeout(function () { el.classList.remove('wrong'); }, 700);
        var fb = document.getElementById('feedback');
        if (fb) {
          fb.hidden = false;
          fb.className = 'feedback try';
          fb.innerHTML = '<span class="fb-icon">' + IC('warning') + '</span>' +
            '<div><strong>यह कुंजी नहीं</strong><br>' + esc(task.hint || 'दूसरी कुंजी देखो।') + '</div>';
        }
      }
    });
    body.appendChild(kb);
  }

  function renderKeyboardType(body, task, onSuccess) {
    var target = String(task.word || '').toUpperCase();
    var display = document.createElement('div');
    display.className = 'type-display';
    display.textContent = '';
    body.appendChild(display);

    var input = document.createElement('input');
    input.type = 'text';
    input.className = 'type-input';
    input.placeholder = 'यहाँ लिखो…';
    input.autocomplete = 'off';
    body.appendChild(input);

    function current() { return input.value; }
    function refresh() {
      display.innerHTML = '';
      var val = current().toUpperCase();
      for (var i = 0; i < target.length; i++) {
        var ch = target[i];
        var span = document.createElement('span');
        span.className = 'type-cell' + (val[i] ? (val[i] === ch ? ' ok' : ' bad') : '');
        span.textContent = ch;
        display.appendChild(span);
      }
      if (!target) {
        display.innerHTML = '<span class="type-cell wide">' + esc(current() || '…') + '</span>';
      }
    }

    input.addEventListener('input', refresh);
    refresh();

    body.appendChild(buildKeyboard(function (k) {
      if (k === '\b') {
        input.value = input.value.slice(0, -1);
      } else {
        input.value += (k === ' ' ? ' ' : k);
      }
      input.focus();
      refresh();
    }));

    var check = document.createElement('button');
    check.className = 'btn btn-primary';
    check.textContent = 'जाँचो ✓';
    check.style.marginTop = '12px';
    check.onclick = function () {
      var val = current().trim();
      var ok = task.anyText
        ? (val.length >= (task.minLength || 1))
        : (val.toUpperCase() === target);
      if (ok) {
        input.disabled = true;
        check.disabled = true;
        onSuccess(task.success);
      } else {
        var fb = document.getElementById('feedback');
        if (fb) {
          fb.hidden = false;
          fb.className = 'feedback try';
          fb.innerHTML = '<span class="fb-icon">' + IC('warning') + '</span>' +
            '<div><strong>एक बार और</strong><br>' + esc(task.hint || 'सही अक्षर दबाकर लिखो।') + '</div>';
        }
      }
    };
    body.appendChild(check);
  }

  global.Activities = Activities;
})(window);
