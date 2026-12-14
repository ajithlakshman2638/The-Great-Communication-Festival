/* ==========================================================
   main.js - screens, navigation, progress and the report.
   Same policy as the original EOS: every item must be answered,
   Next locks it, there is no going back, and no right / wrong
   feedback appears before the report.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App, h = App.h, img = App.img, Q = window.CONTENT.questions;
  var $ = function (id) { return document.getElementById(id); };
  var CHAPTERS = [
    { name: 'Listen & Connect', badge: 'Communication Connector', pic: 'badge1', bg: 'bg_hq' },
    { name: 'Inform & Guide', badge: 'Message Master', pic: 'badge2', bg: 'bg_welcome' },
    { name: 'Express & Inspire', badge: 'Confident Communicator', pic: 'badge3', bg: 'bg_stadium' }
  ];
  var S = null, host, busy = false, line = 0, locked = false;

  function esc(s) { return s.replace(/&/g, '&amp;'); }
  function fresh(learnerId) {
    S = { screen: 'cover', currentIndex: 0, milestoneNumber: 1, learnerId: learnerId, attemptId: generateUuid(), startedAt: new Date().toISOString(),
      submittedAt: null, submitted: false, submitting: false, optionOrderMap: {}, answers: {}, lockedQids: {}, activityLog: {}, resultCache: null };
    S.optionOrderMap = buildOptionOrderMap(S.learnerId, S.attemptId);
  }
  function save() { LMSAdapter.saveState(S); }
  function mission() { return Q[S.currentIndex]; }
  function chapter() {
    if (S.screen === 'mission') return Math.floor(S.currentIndex / 6) + 1;
    if (S.screen === 'chapter' || S.screen === 'milestone') return S.milestoneNumber;
    return 0;
  }

  /* ---------- Ms. Maya with a speech bubble: the story screens ---------- */
  function maya(key, extra) {
    var lines = App.NARRATION[key], ids = App.NARRATION_IDS[key];
    var dots = lines.length > 1 ? '<span class="maya__dots">' + lines.map(function (x, i) { return '<i' + (i === line ? ' class="is-on"' : '') + '></i>'; }).join('') + '</span>' : '';
    var wrap = h('div.maya', {}, img('Characters/maya', 'maya__pic') + '<div class="maya__side"><div class="maya__talk"><h2>Ms. Maya</h2><p>' + lines[line] + '</p>' + dots + '</div></div>');
    if (extra) wrap.querySelector('.maya__side').appendChild(extra);
    App.Voice.say(lines[line], ids[line]);
    return wrap;
  }
  function backdrop(name) { host.appendChild(h('div.scene__bg', { style: 'background-image:url(Assets/Images/Backgrounds/' + name + '.webp)' })); }
  function passport(upTo) {
    return h('div.passport', { role: 'img', 'aria-label': 'Communication Passport with ' + upTo + ' of 3 badges' }, img('Objects/passport') + CHAPTERS.map(function (c, i) {
      return '<span class="passport__slot passport__slot--' + (i + 1) + (i === upTo - 1 ? ' is-new' : '') + '">' + (i < upTo ? img('Badges/' + c.pic) : '') + '</span>';
    }).join(''));
  }
  function bar(name, x) {
    return '<li><div><span>' + esc(name) + '<small>' + x.correct + ' of ' + x.total + ' correct</small></span><b>' + x.rankPoints + ' / ' + x.maxRankPoints + '</b></div><i><u style="width:' + (x.maxRankPoints ? x.rankPoints / x.maxRankPoints * 100 : 0) + '%"></u></i></li>';
  }

  var SCREENS = {
    cover: {
      title: 'Level 2 · Language & Communication EOS', task: 'Press Start to enter the festival.', next: 'Start',
      draw: function () {
        backdrop('bg_campus');
        host.appendChild(h('div.cover', {}, '<div class="cover__badges" aria-hidden="true">' + CHAPTERS.map(function (c) { return img('Badges/' + c.pic); }).join('') + '</div><h2>The Great Communication Festival</h2><p>End of Skill Assessment</p><ul><li><b>3</b>chapters</li><li><b>18</b>missions</li><li><b>20</b>minutes</li><li><b>120</b>Rank Points</li></ul>'));
        host.appendChild(h('div.cover__maya', {}, img('Characters/maya')));
      },
      go: function () { S.startedAt = new Date().toISOString(); to('story'); }
    },
    story: {
      title: 'A Mission for You', task: 'Meet Ms. Maya, the festival coordinator.',
      next: function () { return line < 2 ? 'Next' : 'Accept'; },
      draw: function () { backdrop('bg_campus'); host.appendChild(maya('story', line === 2 ? passport(0) : null)); },
      go: function () { if (line < 2) { line++; render(); } else { S.milestoneNumber = 1; to('chapter'); } }
    },
    chapter: {
      title: function () { return 'Chapter ' + S.milestoneNumber + ' · ' + CHAPTERS[S.milestoneNumber - 1].name; },
      task: 'Here are your next six missions.', next: 'Begin',
      draw: function () {
        var n = S.milestoneNumber; backdrop(CHAPTERS[n - 1].bg);
        host.appendChild(maya('chapter' + n, h('ol.tickets', {}, Q.slice(n * 6 - 6, n * 6).map(function (q) { return '<li><b>' + q.number + '</b>' + App.MISSIONS[q.qid].title + '</li>'; }).join(''))));
      },
      go: function () { S.currentIndex = S.milestoneNumber * 6 - 6; to('mission'); }
    },
    mission: {
      title: function () { return 'Mission ' + (S.currentIndex + 1) + ' · ' + App.MISSIONS[mission().qid].title; },
      task: function () { return App.MISSIONS[mission().qid].task; }, next: 'Next',
      draw: function () {
        var q = mission(), root = h('div.scene'); host.appendChild(root);
        root.setAttribute('role', 'group'); root.setAttribute('aria-label', App.MISSIONS[q.qid].title);
        App.MISSIONS[q.qid].mount(root, {
          order: S.optionOrderMap[q.qid],
          set: function (o) { if (S.lockedQids[q.qid]) return; if (o === null) delete S.answers[q.qid]; else S.answers[q.qid] = [o]; save(); buttons(); },
          log: function (x) { if (!S.lockedQids[q.qid]) S.activityLog[q.qid] = x; }
        });
      },
      ready: function () { return !!S.answers[mission().qid]; },
      go: function () {
        var n = S.currentIndex + 1;
        S.lockedQids[mission().qid] = true; LMSAdapter.setProgress(Math.round(n / 18 * 100)); save();
        stamped(n, function () {
          if (n % 6 === 0) { S.milestoneNumber = n / 6; to('milestone'); } else { S.currentIndex = n; to('mission'); }
        });
      }
    },
    milestone: {
      title: function () { return 'Chapter ' + S.milestoneNumber + ' Complete'; },
      task: function () { return 'You finished all six missions in ' + CHAPTERS[S.milestoneNumber - 1].name + '.'; },
      next: function () { return S.milestoneNumber < 3 ? 'Continue' : 'Main stage'; },
      draw: function () {
        var n = S.milestoneNumber; backdrop(CHAPTERS[n - 1].bg); App.sound('badge');
        host.appendChild(maya('milestone' + n, passport(n)));
      },
      go: function () { if (S.milestoneNumber < 3) { S.milestoneNumber++; to('chapter'); } else to('finale'); }
    },
    finale: {
      title: 'Communication Champion', task: 'All 18 choices are locked in. Submit to open your report.',
      next: function () { return S.submitting ? 'Submitting' : 'Submit'; }, ready: function () { return !S.submitting; },
      draw: function () {
        backdrop('bg_stage');
        host.appendChild(maya('finale', h('div.champion', {}, CHAPTERS.map(function (c, i) { return img('Badges/' + c.pic, 'champion__part champion__part--' + i); }).join('') + img('Badges/champion', 'champion__big', 'Communication Champion emblem'))));
      },
      go: function () {
        if (S.submitted || S.submitting) return;
        S.submitting = true; S.submittedAt = new Date().toISOString(); buttons();
        var res = evaluateAssessment(S);
        LMSAdapter.submit(res.payload).then(function () { S.submitted = true; S.submitting = false; S.resultCache = res; to('report'); App.sound('badge'); });
      }
    },
    report: {
      title: 'Your EOS Report', task: 'Your submission is recorded. Well done on finishing the festival!', next: null,
      draw: function () {
        var r = S.resultCache || evaluateAssessment(S), b = r.bandObj;
        host.appendChild(h('div.report', {},
          '<section class="report__score">' + img('Badges/champion', '', 'Communication Champion emblem') + '<span class="band band--' + b.band.toLowerCase() + '">' + b.band + ' band</span><h2>' + b.title + '</h2><p class="report__big">' + r.totalRankPoints + '<span> / ' + r.maxRankPoints + ' Rank Points</span></p><p>' + r.percent.toFixed(1) + '%, ' + r.totalCorrect + ' of ' + r.totalQuestions + ' correct</p></section>' +
          '<section><h3>Results by topic</h3><ul class="bars">' + r.byIlm.map(function (x) { return bar(x.name, x); }).join('') + '</ul></section>' +
          '<section><h3>Results by thinking level</h3><ul class="bars">' + Object.keys(r.byThinking).map(function (k) { return bar(r.byThinking[k].label, r.byThinking[k]); }).join('') + '</ul><h3>Badges for completing chapters</h3><div class="report__badges">' + CHAPTERS.map(function (c) { return '<span>' + img('Badges/' + c.pic) + c.badge + '</span>'; }).join('') + '</div></section>'));
        if (/[?&]qa=1/.test(location.search)) {   // reviewers only: ?qa=1 shows the LMS payload
          var btn = h('button.btn.btn--secondary.btn--qa', {}, 'LMS payload');
          btn.onclick = function () { $('payloadView').textContent = JSON.stringify(r.payload, null, 2); openModal('payloadModal'); };
          host.appendChild(btn);
        }
      }
    }
  };

  function val(x) { return typeof x === 'function' ? x() : x; }
  function to(screen) { S.screen = screen; line = 0; save(); render(); }

  function buttons() {
    var sc = SCREENS[S.screen], label = val(sc.next), ok = !sc.ready || sc.ready();
    $('footbar').hidden = label === null;   // the report has nowhere further to go
    $('btnNextLabel').textContent = label || '';
    $('btnNext').disabled = !ok || busy; $('btnNext').classList.toggle('is-ready', ok && !busy);
  }
  function trail() {
    var at = S.screen === 'mission' ? S.currentIndex : -1, n = Object.keys(S.lockedQids).length, ch = chapter();
    $('trail').hidden = S.screen === 'cover';   // the cover already shows the three badges
    $('trail').innerHTML = CHAPTERS.map(function (c, i) {
      var dots = ''; for (var k = i * 6; k < i * 6 + 6; k++) dots += '<i class="' + (k < n ? 'is-done' : '') + (k === at ? ' is-now' : '') + '"></i>';
      return '<li class="leg leg--' + (i + 1) + (ch === i + 1 ? ' is-current' : '') + '"><span class="sr-only">' + esc(c.name) + ': ' + Math.max(0, Math.min(6, n - i * 6)) + ' of 6 missions complete</span><span class="leg__dots" aria-hidden="true">' + dots + '<b class="' + (n >= i * 6 + 6 ? 'is-got' : '') + '">' + img('Badges/' + c.pic) + '</b></span></li>';
    }).join('');
  }
  function render() {
    var sc = SCREENS[S.screen];
    App.Voice.stop();
    $('app').dataset.chapter = chapter();
    host.innerHTML = ''; host.className = 'stage-host is-' + S.screen;
    $('stageTitle').textContent = val(sc.title); $('taskText').textContent = val(sc.task);
    locked = false; $('btnListen').hidden = $('gate').hidden = S.screen !== 'mission';
    sc.draw(); trail(); buttons();
    void host.offsetWidth; host.classList.add('enter');
    if (S.screen === 'mission') listenFirst();
  }

  /* The question is read out first. Everything stays on screen, but nothing in the
     mission responds until the clip ends; the bar in the footer follows the clip. */
  function question() {
    var said = [].map.call(host.querySelectorAll('.bubble p, .leaflet p, .chat, .poster p, .wall p, .tv__cap, button[data-o], .strip'), function (n) { return n.textContent.trim(); });
    return [$('taskText').textContent].concat(said).map(function (x) { return /[.!?”]$/.test(x) ? x : x + '.'; }).join(' ');
  }
  function listenFirst() {
    var g = $('gate'), root = host.querySelector('.scene');
    locked = true; root.inert = true; host.classList.add('is-locked'); g.classList.remove('is-open');
    $('gateText').textContent = 'Listen to the question'; $('btnListen').disabled = true;
    App.Voice.say(question(), mission().qid, {
      tick: function (part, left) {
        var s = Math.ceil(left); $('gateFill').style.width = part * 100 + '%'; $('gateBar').setAttribute('aria-valuenow', Math.round(part * 100));
        $('gateTime').textContent = s ? Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) : '';
      },
      done: function () {
        locked = false; root.inert = false; host.classList.remove('is-locked'); g.classList.add('is-open');
        $('gateText').textContent = 'Your turn! You can answer now.'; $('btnListen').disabled = false; App.sound('place');
      }
    });
  }

  /* "Mission complete" stamp: the same for every response */
  function stamped(n, then) {
    var m = $('stamped'); busy = true; buttons(); trail(); App.Voice.stop(); App.sound('stamp');
    m.innerHTML = '<div><small>Mission ' + n + '</small>Complete</div>'; m.classList.add('is-show'); m.setAttribute('aria-hidden', 'false');
    setTimeout(function () { m.classList.remove('is-show'); m.setAttribute('aria-hidden', 'true'); busy = false; then(); $('workspace').focus({ preventScroll: true }); }, 1150);
  }

  var opener = null;
  function openModal(id) { opener = document.activeElement; $(id).hidden = false; $(id).querySelector('.btn').focus(); }
  function closeModals() { $('helpModal').hidden = $('payloadModal').hidden = true; if (opener) opener.focus(); opener = null; }

  function fit() {
    var vw = window.innerWidth, vh = window.innerHeight, sc = App.scale = Math.min(vw / 1280, vh / 720);
    $('app').style.transform = 'translate(' + (-640 * sc) + 'px,' + (-360 * sc) + 'px) scale(' + sc + ')';
    $('rotateMsg').classList.toggle('is-show', vh > vw && vw < 700);
  }

  function boot() {
    host = $('stageHost');
    var init = LMSAdapter.init(), old = init.savedState;
    if (init.mode !== 'standalone' && old && old.submitted) { S = old; S.screen = 'report'; } else fresh(init.learnerId);
    fit(); window.addEventListener('resize', fit);
    document.addEventListener('dragstart', function (e) { e.preventDefault(); });
    $('btnNext').onclick = function () { var sc = SCREENS[S.screen]; if (busy || (sc.ready && !sc.ready())) return; App.sound('tap'); sc.go(); };
    $('btnListen').onclick = function () { App.Voice.say(question(), mission().qid); };
    ['pointerdown', 'click', 'keydown'].forEach(function (n) {
      host.addEventListener(n, function (e) {
        if (!locked) return;
        e.stopPropagation(); if (e.key !== 'Tab') e.preventDefault();
        if (n === 'pointerdown') { var g = $('gate'); g.classList.remove('is-nudged'); void g.offsetWidth; g.classList.add('is-nudged'); }
      }, true);
    });
    $('btnSound').onclick = function () {
      var m = App.mute(!App.mute()), b = $('btnSound'); b.classList.toggle('is-muted', m); b.setAttribute('aria-pressed', m);
      b.setAttribute('aria-label', m ? 'Turn sound on' : 'Mute sound'); b.dataset.tip = m ? 'Sound off' : 'Sound on'; if (!m) App.sound('tap');
    };
    $('btnHelp').onclick = function () { openModal('helpModal'); };
    $('btnHelpClose').onclick = $('btnPayloadClose').onclick = closeModals;
    $('btnFull').hidden = !document.fullscreenEnabled;
    $('btnFull').onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); };
    document.addEventListener('keydown', function (e) {
      var open = document.querySelector('.modal:not([hidden])'); if (!open) return;
      if (e.key === 'Escape') closeModals();
      if (e.key === 'Tab') { e.preventDefault(); open.querySelector('.btn').focus(); }
    });
    var tip = $('tooltip');
    document.querySelectorAll('[data-tip]').forEach(function (b) {
      function show() { var r = b.getBoundingClientRect(); tip.textContent = b.dataset.tip; tip.style.left = r.left + r.width / 2 + 'px'; tip.style.top = r.bottom + 8 + 'px'; tip.classList.add('is-show'); }
      function hide() { tip.classList.remove('is-show'); }
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(); });
      b.addEventListener('focus', function () { if (b.matches(':focus-visible')) show(); });
      ['pointerleave', 'blur', 'click'].forEach(function (n) { b.addEventListener(n, hide); });
    });
    render();
    App.Bgm.start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
