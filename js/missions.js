/* ==========================================================
   missions.js - the 18 game missions.
   Each mission is a game layer over ONE original EOS item.
   `o` is always the ORIGINAL option index (0 = A, 1 = B, 2 = C) and
   api.set(o) records it. Nothing here knows or shows which option is
   correct: that stays in content.js / assessment.js.

   api.order   options in the learner's shuffled order
   api.set(o)  record a response (o = null clears it)
   api.log(x)  keep extra activity data (not scored)
   ========================================================== */
(function () {
  'use strict';
  var App = window.App, h = App.h, img = App.img;

  function scene(root, bg, cls) {
    root.className = 'scene ' + (cls || '');
    root.innerHTML = '<div class="scene__bg" style="background-image:url(Assets/Images/Backgrounds/' + bg + '.webp)"></div>';
  }
  function person(root, name, cls) { var n = h('div.person.' + cls, {}, img('Characters/' + name)); root.appendChild(n); return n; }
  function bubble(root, text, cls) { var n = h('div.bubble.' + cls, {}, '<p>' + text + '</p>'); root.appendChild(n); return n; }
  function again(n, cls) { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); }
  /* drag a fixed control (dial, lamp, camera, plug) without moving an element around */
  function track(el, onMove, onEnd) {
    el.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      el.setPointerCapture(e.pointerId);
      var moved = false, sx = e.clientX, sy = e.clientY;
      function mv(ev) { if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return; moved = true; onMove(ev, sx, sy); }
      function up(ev) {
        el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
        onEnd(ev, moved);
      }
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
  }
  function arrows(el, fn) {
    el.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (d) { e.preventDefault(); fn(d); }
    });
  }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  /* Pieces that go into ONE place: shared by several missions with very different looks. */
  function oneSlot(api, pieces, place) {
    function put(p) {
      pieces.forEach(function (x) { x.classList.toggle('is-used', x === p); x.setAttribute('aria-pressed', x === p); });
      place(+p.dataset.o, p);
      api.set(+p.dataset.o);
    }
    pieces.forEach(function (p) {
      App.drag(p, { onDrop: function (t) { if (t.dataset.drop === 'slot') put(p); }, onTap: function () { put(p); } });
    });
  }

  /* Cards put in order in numbered slots. Tap = next free slot; tap a placed card = take it out. */
  function sorter(opt) {
    var slots = opt.slots, cards = opt.cards, tray = opt.tray, held = slots.map(function () { return null; });
    function paint() {
      cards.forEach(function (c) { var i = held.indexOf(c); (i < 0 ? tray : slots[i]).appendChild(c); c.classList.toggle('is-placed', i >= 0); });
      slots.forEach(function (s, i) { s.classList.toggle('is-full', !!held[i]); });
      opt.change(held.map(function (c) { return c ? +c.dataset.key : null; }));
    }
    function put(c, i) {
      var from = held.indexOf(c), other = held[i];
      if (from >= 0) held[from] = other && other !== c ? other : null;
      held[i] = c; App.sound('place'); paint();
    }
    cards.forEach(function (c) {
      App.drag(c, {
        onDrop: function (t) {
          var i = slots.indexOf(t);
          if (i >= 0) put(c, i);
          else if (held.indexOf(c) >= 0) { held[held.indexOf(c)] = null; paint(); }
        },
        onTap: function () {
          var at = held.indexOf(c), free = held.indexOf(null);
          if (at >= 0) { held[at] = null; App.sound('tap'); paint(); } else if (free >= 0) put(c, free);
          c.focus({ preventScroll: true });
        }
      });
    });
    paint();
  }

  var M = App.MISSIONS = {};

  /* 1 - pin the listening badge on a volunteer */
  M['L2-LC-001'] = {
    title: 'The Listening Challenge', task: 'Tara is explaining a problem. Pin the Active Listener badge on the volunteer who has earned it.',
    mount: function (root, api) {
      scene(root, 'bg_hq', 'm1');
      person(root, 'tara', 'p-left');
      bubble(root, 'My stall is right beside the loud stage. I am worried nobody will hear me!', 'b-tara');
      var who = [['listen_think', 'Thinks about a reply while listening carefully'], ['listen_reply', 'Listens carefully and responds thoughtfully'], ['listen_notes', 'Focuses on the main points while Tara speaks']];
      var row = h('div.seats');
      var seats = api.order.map(function (o) {
        var s = h('button.seat', { 'data-drop': 'seat', 'data-o': o, 'aria-pressed': 'false' }, '<span class="seat__pic">' + img('Characters/' + who[o][0]) + '</span><span class="seat__cap">' + who[o][1] + '</span>' + img('Objects/ear_badge', 'seat__badge'));
        s.addEventListener('click', function () { pin(s); });
        row.appendChild(s); return s;
      });
      root.appendChild(row);
      var b = h('button.the-badge', { 'aria-label': 'Active Listener badge. Choose a volunteer to pin it on.' }, img('Objects/ear_badge') + '<span>Active Listener</span>');
      var holder = h('div.badge-holder', {}, [b]);
      root.appendChild(holder);
      App.drag(b, { onDrop: function (t) { if (seats.indexOf(t) >= 0) pin(t); }, onTap: function () { again(row, 'is-hinting'); } });
      function pin(s) {
        seats.forEach(function (x) { x.classList.toggle('is-pinned', x === s); x.setAttribute('aria-pressed', x === s); });
        holder.classList.add('is-empty'); App.sound('stamp'); api.set(+s.dataset.o);
      }
    }
  };

  /* 2 - rubber-stamp the meeting record */
  M['L2-LC-002'] = {
    title: 'The Meeting Detective', task: 'Read what Sam does in the meeting. Stamp his record with the skill he is showing.',
    mount: function (root, api) {
      scene(root, 'bg_hq', 'm2');
      person(root, 'sam', 'p-left');
      bubble(root, '“So Priya wants a longer break, and Ali wants more games. Now, here is my idea…”', 'b-sam');
      var text = ['Asks questions and clarifies ideas', 'Shows understanding of others’ ideas', 'Notices tone and body language'];
      var rec = h('div.record', { 'data-drop': 'slot' }, '<b class="record__clip"></b><h3>Meeting record: Sam</h3><p><span>What we saw</span>He summarises others’ points before he responds.</p><p><span>Active listening skill</span></p><div class="record__box"><i>Stamp here</i></div>');
      root.appendChild(rec);
      var rack = h('div.rack'), list = api.order.map(function (o) { var s = h('button.stamp', { 'data-o': o }, img('Objects/stamp') + '<span>' + text[o] + '</span>'); rack.appendChild(s); return s; });
      root.appendChild(rack);
      oneSlot(api, list, function (o) { rec.querySelector('.record__box').innerHTML = '<b class="ink">' + text[o] + '</b>'; rec.classList.add('is-full'); again(rec, 'is-hit'); App.sound('stamp'); });
    }
  };

  /* 3 - give Mia something to say */
  M['L2-LC-003'] = {
    title: 'Resolve the Conflict', task: 'Mia keeps interrupting Leo and ignoring his views. Choose the words that will help her improve.',
    mount: function (root, api) {
      scene(root, 'bg_hq', 'm3');
      person(root, 'mia', 'p-mia'); person(root, 'leo', 'p-leo');
      bubble(root, 'You keep cutting me off. You have not heard my side!', 'b-leo');
      var say = ['“Leo, what are your concerns? I want to understand them before I reply.”', '“Let me explain my points more clearly, so I can persuade you.”', '“Let me pause and consider your ideas before I give my opinion.”'];
      var slot = h('div.mia-says', { 'data-drop': 'slot' }, '<i>What should Mia say?</i>'); root.appendChild(slot);
      var tray = h('div.balloons'), list = api.order.map(function (o) { var b = h('button.balloon', { 'data-o': o }, '<span>' + say[o] + '</span>'); tray.appendChild(b); return b; });
      root.appendChild(tray);
      oneSlot(api, list, function (o) { slot.innerHTML = '<p>' + say[o] + '</p>'; slot.classList.add('is-full'); again(slot, 'pop'); App.sound('place'); });
    }
  };

  /* 4 - fly a message into the phone */
  M['L2-LC-004'] = {
    title: 'Message Delivery', task: 'You need the meeting link from your friend Riya. Fly the informal message into the chat.',
    mount: function (root, api) {
      scene(root, 'bg_campus', 'm4');
      var msg = ['Hey! Can you send me the meeting link?', 'Could you send me the meeting link quickly?', 'Please send me the meeting link soon.'];
      var ph = h('div.phone', { 'data-drop': 'slot' }, '<div class="phone__top"><b>R</b><span>Riya<small>online</small></span></div><div class="phone__chat"><p class="msg msg--in">The festival meeting starts in 10 minutes!</p><div class="phone__out"><i>Land a message here</i></div></div>');
      root.appendChild(ph);
      var sky = h('div.planes'), list = api.order.map(function (o, i) {
        var p = h('button.plane.plane--' + i, { 'data-o': o }, '<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M4 44L116 4 84 84 54 60z" fill="#fff"/><path d="M116 4L54 60l-6 26-10-32z" fill="#cdbbee"/><path d="M4 44L116 4 38 54z" fill="#ece4f8"/></svg><span>' + msg[o] + '</span>');
        sky.appendChild(p); return p;
      });
      root.appendChild(sky);
      oneSlot(api, list, function (o) { var out = ph.querySelector('.phone__out'); out.innerHTML = '<p class="msg msg--out">' + msg[o] + '</p>'; out.classList.add('is-full'); again(out, 'pop'); App.sound('place'); });
    }
  };

  /* 5 - fit the missing jigsaw piece */
  M['L2-LC-005'] = {
    title: 'The Official Email', task: 'This professional email has a piece missing. Fit the closing that suits it best.',
    mount: function (root, api) {
      scene(root, 'bg_hq', 'm5');
      var end = ['Catch you later', 'See you soon', 'Best regards'];
      var mail = h('div.mail', {}, '<div class="mail__bar"><i></i><i></i><i></i><span>New message</span></div><p class="mail__row"><b>To</b>Principal, Greenwood School</p><p class="mail__row"><b>Subject</b>Festival schedule update</p><div class="mail__body"><p>Dear Principal,</p><p>The festival schedule is ready. All the stalls will open at 10 a.m. Please let us know if you would like any changes.</p></div>');
      var slot = h('div.hole', { 'data-drop': 'slot' }, '<i>Closing</i>');
      mail.appendChild(h('div.mail__end', {}, [slot, h('span.mail__sign', {}, 'The Festival Team')])); root.appendChild(mail);
      var tray = h('div.jigs'), list = api.order.map(function (o, i) { var j = h('button.jig.jig--' + i, { 'data-o': o }, '<span>' + end[o] + '</span>'); tray.appendChild(j); return j; });
      root.appendChild(tray);
      oneSlot(api, list, function (o, p) { slot.innerHTML = '<div class="jig jig--' + list.indexOf(p) + '"><span>' + end[o] + '</span></div>'; slot.classList.add('is-full'); again(slot, 'pop'); App.sound('place'); });
    }
  };

  /* 6 - turn the scanner dial */
  M['L2-LC-006'] = {
    title: 'Communication Inspector', task: 'Scan both chats. Turn the dial to what they reveal about both writers.',
    mount: function (root, api) {
      scene(root, 'bg_hq', 'm6');
      var out = ['Both are experimenting with different communication styles', 'Aman’s message will fail, while Sara’s will still be understood', 'Both lack awareness of how context shapes communication'];
      root.appendChild(h('div.chats', {}, '<div class="chat"><h3>Aman <span>to his teacher</span></h3><p>Yo sir! Gimme that list ASAP, gotta bounce lol</p></div><div class="chat"><h3>Sara <span>to her friend</span></h3><p>Dear Nisha, I am writing to enquire whether you will be attending the festival.</p></div><b class="beam"></b>'));
      var dial = h('div.dial', { 'aria-hidden': 'true' }, '<i></i>'), plates = h('div.plates'), ang = [-38, 0, 38], now = -1;
      var list = api.order.map(function (o, i) {
        var p = h('button.plate', { 'data-o': o, 'aria-pressed': 'false' }, '<i></i><span>' + out[o] + '</span>');
        p.addEventListener('click', function () { turn(i); });
        arrows(p, function (d) { var k = clamp(i + d, 0, 2); turn(k); list[k].focus(); });
        plates.appendChild(p); return p;
      });
      root.appendChild(h('div.scanner', {}, [h('h3', {}, 'Message scanner'), dial, plates]));
      function turn(i) {
        if (i === now) return; now = i;
        dial.style.setProperty('--a', ang[i] + 'deg'); dial.classList.add('is-on'); root.classList.add('is-scanning');
        list.forEach(function (p, k) { p.classList.toggle('is-lit', k === i); p.setAttribute('aria-pressed', k === i); });
        App.sound('tap'); api.set(+list[i].dataset.o);
      }
      function aim(ev) {
        var r = dial.getBoundingClientRect(), a = Math.atan2(ev.clientY - r.top - r.height / 2, ev.clientX - r.left - r.width / 2) * 57.3;
        turn(Math.abs(a) > 120 ? (a < 0 ? 0 : 2) : a < -19 ? 0 : a > 19 ? 2 : 1);
      }
      track(dial, aim, function (ev, moved) { if (!moved) turn((now + 1) % 3); });
    }
  };

  /* 7 - hand a book to the family */
  M['L2-LC-007'] = {
    title: 'The Visitor Guide', task: 'Hand this family the book that does the main job of a travel guide.',
    mount: function (root, api) {
      scene(root, 'bg_welcome', 'm7');
      person(root, 'family', 'p-family').dataset.drop = 'slot';
      bubble(root, 'Hello! We are new here. May we have a travel guide, please?', 'b-family');
      var hand = h('div.handed', { 'data-drop': 'slot' }, '<i>Hand it over here</i>'); root.appendChild(hand);
      var t = ['Feel inspired to explore this destination', 'Plan and navigate your trip', 'The cultural history of this place'], pic = ['cover_inspire', 'cover_plan', 'cover_history'];
      var shelf = h('div.shelf'), list = api.order.map(function (o) { var b = h('button.book', { 'data-o': o }, img('Objects/' + pic[o]) + '<span>' + t[o] + '</span>'); shelf.appendChild(b); return b; });
      root.appendChild(shelf);
      oneSlot(api, list, function (o) { hand.innerHTML = '<div class="book">' + img('Objects/' + pic[o]) + '<span>' + t[o] + '</span></div>'; hand.classList.add('is-full'); again(hand, 'pop'); App.sound('place'); });
    }
  };

  /* 8 - flip the page, then print it */
  M['L2-LC-008'] = {
    title: 'The Food Explorer', task: 'Our travel guide needs a local food section. Flip through the drafts and print the one to include.',
    mount: function (root, api) {
      scene(root, 'bg_welcome', 'm8');
      var pages = [
        '<h3>Dishes, with descriptions and context</h3><div class="dish">' + img('Objects/food_dosa') + '<p><b>Masala dosa</b>A crisp rice pancake with a potato filling. Families here often share it at breakfast.</p></div><p class="line"><b>Ragi mudde</b>Soft millet balls served with curry, a favourite of local farmers.</p>',
        '<h3>Restaurants, ranked by price and location</h3><div class="dish">' + img('Objects/food_restaurant') + '<ol><li><b>Hill View Café</b>₹, 200 m away</li><li><b>Market Kitchen</b>₹₹, 500 m away</li><li><b>Lake Terrace</b>₹₹₹, 2 km away</li></ol></div>',
        '<h3>Recipes and cooking instructions</h3><div class="dish">' + img('Objects/food_recipe') + '<ol><li>Soak the rice and dal overnight.</li><li>Grind them into a smooth batter.</li><li>Spread on a hot pan and cook until crisp.</li></ol></div>'];
      var at = 0, printed = -1, seen = { 0: 1 };
      var page = h('div.guide__page', { 'aria-live': 'polite' });
      var book = h('div.guide', {}, [h('div.guide__left', {}, '<small>Greenwood Travel Guide</small><h2>Local food</h2><p>A section for visitors who are new to our town</p>'), page]);
      var prev = h('button.turn.turn--l', { 'aria-label': 'Previous draft' }, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>');
      var next = h('button.turn.turn--r', { 'aria-label': 'Next draft' }, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>');
      var press = h('button.press'), dots = h('div.dots', { 'aria-hidden': 'true' }, '<i></i><i></i><i></i>');
      [book, prev, next, press, dots].forEach(function (n) { root.appendChild(n); });
      function paint() {
        var all = Object.keys(seen).length === 3, here = printed === at;
        page.classList.toggle('is-printed', here); press.classList.toggle('is-done', here); press.disabled = !all;
        press.textContent = here ? 'This page is printed' : all ? 'Print this page' : 'See all 3 drafts first';
        [].forEach.call(dots.children, function (x, i) { x.className = (i === at ? 'is-on ' : '') + (i === printed ? 'is-printed' : ''); });
      }
      function show(d) {
        at = (at + d + 3) % 3; seen[at] = 1; page.innerHTML = pages[api.order[at]] + '<b class="printed">Printed</b>';
        if (d) { page.style.setProperty('--from', d > 0 ? '70deg' : '-70deg'); again(page, 'flip'); App.sound('tap'); }
        paint();
      }
      prev.onclick = function () { show(-1); }; next.onclick = function () { show(1); };
      press.onclick = function () { printed = at; App.sound('stamp'); paint(); api.set(api.order[at]); };
      show(0);
    }
  };

  /* 9 - finish the comic strip */
  M['L2-LC-009'] = {
    title: 'The Confused Visitor', task: 'This guide uses local phrases but never explains them. Finish the comic: how are readers likely to feel?',
    mount: function (root, api) {
      scene(root, 'bg_welcome', 'm9');
      var t = ['They appreciate the authentic cultural touch', 'They are inspired to learn the local language', 'They feel excluded rather than immersed'], pic = ['react_enjoy', 'react_inspired', 'react_excluded'];
      var last = h('div.panel.panel--2', { 'data-drop': 'slot' }, '<em>And then…</em><i>Drop a photo here</i>');
      root.appendChild(h('div.comic', {}, [h('div.panel.panel--1', {}, '<em>The guide says…</em><div class="leaflet"><small>Greenwood Travel Guide</small><p>At lunch, everyone asks <b>“Oota aaytha?”</b></p><p>At the gate, listen for <b>“Banni, kootkolli!”</b></p></div>'), last]));
      var tray = h('div.photos'), list = api.order.map(function (o, i) { var p = h('button.photo.photo--' + i, { 'data-o': o }, '<span class="photo__pic">' + img('Characters/' + pic[o]) + '</span><span>' + t[o] + '</span>'); tray.appendChild(p); return p; });
      root.appendChild(tray);
      oneSlot(api, list, function (o) { last.innerHTML = '<em>And then…</em>' + img('Characters/' + pic[o]) + '<p>' + t[o] + '</p>'; last.classList.add('is-full'); again(last, 'pop'); App.sound('place'); });
    }
  };

  /* 10 - plug the cable into a purpose */
  M['L2-LC-010'] = {
    title: 'The Action Poster', task: 'The glowing line is a call to action. Plug its cable into the job it does.',
    mount: function (root, api) {
      scene(root, 'bg_welcome', 'm10');
      var t = ['Provides background context on the topic', 'Guides the audience towards a specific response', 'Summarises the main point of the announcement'];
      root.appendChild(h('div.poster', {}, img('Objects/poster_donate') + '<h3>Village Library Drive</h3><p>Many children here have no storybooks at home.</p><p class="cta">Bring one book to Stall 5 today!</p>'));
      var wire = h('div.cable', { 'aria-hidden': 'true' }, '<svg viewBox="0 0 1248 508"><path class="cable__b"/><path class="cable__a"/></svg>'); root.appendChild(wire);
      var col = h('div.sockets'), list = api.order.map(function (o) {
        var s = h('button.socket', { 'data-o': o, 'aria-pressed': 'false' }, '<i></i><span>' + t[o] + '</span>');
        s.addEventListener('click', function () { join(s); }); col.appendChild(s); return s;
      });
      root.appendChild(col);
      var plug = h('button.plug', { 'aria-label': 'Cable plug. Choose a socket to plug it into.' }, '<i></i>'); root.appendChild(plug);
      var joined = null, A = [452, 436];
      function draw(x, y) {
        var d = 'M' + A[0] + ' ' + A[1] + ' C' + (A[0] + 110) + ' ' + (A[1] + 50) + ' ' + (x - 130) + ' ' + y + ' ' + x + ' ' + y;
        wire.querySelectorAll('path').forEach(function (p) { p.setAttribute('d', d); });
        plug.style.left = x + 'px'; plug.style.top = y + 'px';
      }
      function local(x, y) { var r = root.getBoundingClientRect(); return [(x - r.left) / App.scale, (y - r.top) / App.scale]; }
      function home() {
        if (!joined) return draw(590, 400);
        var i = list.indexOf(joined); draw(col.offsetLeft + 44, col.offsetTop + joined.offsetTop + joined.offsetHeight / 2); return i;
      }
      function join(s) {
        joined = s; list.forEach(function (x) { x.classList.toggle('is-live', x === s); x.setAttribute('aria-pressed', x === s); });
        root.classList.add('is-live'); home(); App.sound('place'); api.set(+s.dataset.o);
      }
      function under(ev) { plug.style.visibility = 'hidden'; var t = document.elementFromPoint(ev.clientX, ev.clientY); plug.style.visibility = ''; return t && t.closest('.socket'); }
      track(plug, function (ev) { var p = local(ev.clientX, ev.clientY), t = under(ev); draw(p[0], p[1]); list.forEach(function (x) { x.classList.toggle('is-over', x === t); }); },
        function (ev, moved) { list.forEach(function (x) { x.classList.remove('is-over'); }); var t = moved && ev.type === 'pointerup' && under(ev); if (t) join(t); else { home(); if (!moved) again(col, 'is-hinting'); } });
      home();
    }
  };

  /* 11 - arrange the announcement (only the opening is scored) */
  M['L2-LC-011'] = {
    title: 'The Missing Library Book', task: 'Put all three parts of the announcement in order. Think carefully about what should come first.',
    mount: function (root, api) {
      scene(root, 'bg_hq', 'm11');
      var t = ['Please be honest and behave responsibly.', 'Keeping a borrowed book too long has consequences.', 'We are looking for a blue book with a star on the cover. Return it to the library desk.'];
      var tag = ['A plea', 'The consequences', 'The book and where to return it'];
      root.appendChild(h('div.lost', {}, img('Objects/poster_book') + '<span>Missing library book</span>'));
      var board = h('div.speaker', {}, img('Objects/megaphone', 'speaker__horn'));
      var slots = ['Opening', 'Middle', 'Ending'].map(function (n, i) { var s = h('div.slot', { 'data-drop': 'slot' }, '<b>' + (i + 1) + '</b><em>' + n + '</em>'); board.appendChild(s); return s; });
      root.appendChild(board);
      var tray = h('div.strips', { 'data-drop': 'tray' }); root.appendChild(tray);
      var cards = api.order.map(function (o) { return h('button.strip', { 'data-key': o }, '<small>' + tag[o] + '</small><span>' + t[o] + '</span>'); });
      sorter({ slots: slots, cards: cards, tray: tray, change: function (k) { api.log(k); api.set(k.indexOf(null) < 0 ? k[0] : null); } });
    }
  };

  /* 12 - repair the poster with a tool */
  M['L2-LC-012'] = {
    title: 'Fix the Announcement', task: 'This announcement has a weak ending. Pick the repair tool that tackles its biggest weakness.',
    mount: function (root, api) {
      scene(root, 'bg_campus', 'm12');
      var t = ['It does not tell people what they should do', 'It does not tell people why littering is harmful', 'Its language is too simple for the audience'], pic = ['tool_hand', 'tool_magnifier', 'tool_roller'];
      var wall = h('div.wall', { 'data-drop': 'slot' }, img('Objects/poster_litter', 'wall__pic') + '<div><h3>Our park, our home</h3><p>Every evening, wrappers and bottles are left on the path.</p><p class="weak">Littering is bad.</p></div><div class="wall__tag"><i>Use a tool on the ending</i></div>');
      root.appendChild(wall);
      var box = h('div.toolbox'), list = api.order.map(function (o) { var b = h('button.tool', { 'data-o': o }, img('Objects/' + pic[o]) + '<span>' + t[o] + '</span>'); box.appendChild(b); return b; });
      root.appendChild(box);
      oneSlot(api, list, function (o) { var g = wall.querySelector('.wall__tag'); g.innerHTML = img('Objects/' + pic[o]) + '<span><small>Biggest weakness</small>' + t[o] + '</span>'; g.classList.add('is-full'); again(wall, 'is-hit'); App.sound('stamp'); });
    }
  };

  /* 13 - push a channel up on the mixing desk */
  M['L2-LC-013'] = {
    title: 'The Commentary Studio', task: 'We go live in seconds! Push up the channel with the most effective commentary mix.',
    mount: function (root, api) {
      scene(root, 'bg_stadium', 'm13');
      person(root, 'commentator', 'p-left');
      var mix = [['Formal tone', 'Complex vocabulary', 'Long sentences'], ['Precise statistics', 'Neutral tone', 'Factual descriptions'], ['Accurate jargon', 'Varied pace', 'Descriptive language']];
      var bars = ''; for (var i = 0; i < 30; i++) bars += '<i style="animation-delay:-' + (i * 137 % 900) + 'ms"></i>';
      var desk = h('div.desk', {}, '<div class="desk__air"><b>On air</b><span>' + bars + '</span></div>'), row = h('div.desk__row');
      var list = api.order.map(function (o, i) {
        var c = h('button.channel', { 'data-o': o, 'aria-pressed': 'false' }, '<span class="channel__mix">' + mix[o].map(function (x) { return '<b>' + x + '</b>'; }).join(' ') + '</span><span class="fader"><i></i></span><em>Channel ' + (i + 1) + '</em>');
        track(c, function (ev, sx, sy) { if (sy - ev.clientY > 20 * App.scale) up(c); }, function (ev, moved) { if (!moved) up(c); });
        c.addEventListener('click', function (e) { if (e.detail === 0) up(c); });   // keyboard
        row.appendChild(c); return c;
      });
      desk.appendChild(row); root.appendChild(desk);
      function up(c) {
        if (c.classList.contains('is-up')) return;
        list.forEach(function (x) { x.classList.toggle('is-up', x === c); x.setAttribute('aria-pressed', x === c); });
        desk.classList.add('is-live'); App.sound('place'); api.set(+c.dataset.o);
      }
    }
  };

  /* 14 - replay room buzzers */
  M['L2-LC-014'] = {
    title: 'The Goal Replay', task: 'Watch the replay and read the commentary. Hit the buzzer that names the problem.',
    mount: function (root, api) {
      scene(root, 'bg_stadium', 'm14');
      var t = ['Its informal language does not suit commentary', 'It lacks the energy and detail the moment deserves', 'It does not mention which player scored'];
      var tv = h('div.tv', {}, '<div class="tv__screen"><svg viewBox="0 0 560 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="560" height="230" fill="#7cc4ee"/><rect y="110" width="560" height="120" fill="#58ad4c"/><path d="M0 146h560M0 192h560" stroke="#4d9d42" stroke-width="18"/><path d="M372 180V50h150v130" fill="none" stroke="#fff" stroke-width="8"/><path d="M386 56v118M406 56v118M426 56v118M446 56v118M466 56v118M486 56v118M506 56v118M376 72h142M376 94h142M376 116h142M376 138h142M376 160h142" stroke="#fff" stroke-width="1.6" opacity=".75"/><g class="kicker"><circle cx="92" cy="76" r="15" fill="#7a4a2b"/><path d="M92 102v36" stroke="#e5484d" stroke-width="26" stroke-linecap="round"/><path d="M88 146l-12 44" stroke="#2b2350" stroke-width="12" stroke-linecap="round"/><path class="leg" d="M96 146l12 44" stroke="#2b2350" stroke-width="12" stroke-linecap="round"/></g><g class="ball"><circle cx="134" cy="192" r="13" fill="#fff" stroke="#222" stroke-width="2"/><path d="M134 184l7 5-3 8h-8l-3-8z" fill="#222"/></g></svg><b class="tv__rec">Replay</b></div><p class="tv__cap">“The ball went in.”</p>');
      var play = h('button.tv__play', {}, 'Play again'); play.onclick = function () { App.sound('tap'); again(tv, 'is-playing'); }; tv.appendChild(play);
      root.appendChild(tv); tv.classList.add('is-playing');
      var row = h('div.buzzers'), list = api.order.map(function (o, i) {
        var b = h('button.buzzer.buzzer--' + i, { 'data-o': o, 'aria-pressed': 'false' }, '<i></i><span>' + t[o] + '</span>');
        b.addEventListener('click', function () { list.forEach(function (x) { x.classList.toggle('is-down', x === b); x.setAttribute('aria-pressed', x === b); }); App.sound('stamp'); api.set(o); });
        row.appendChild(b); return b;
      });
      root.appendChild(row);
    }
  };

  /* 15 - aim the crowd camera */
  M['L2-LC-015'] = {
    title: 'The Final Minute', task: 'The final minute is tense, but the commentator’s tone stays calm. Point the camera at the most likely listener reaction.',
    mount: function (root, api) {
      scene(root, 'bg_stadium', 'm15');
      var t = ['This commentary is hard to follow.', 'This commentary lacks excitement.', 'I appreciate this steady, neutral tone.'], pic = ['fan_confused', 'fan_bored', 'fan_calm'];
      var wave = 'M0 15'; for (var i = 0; i < 15; i++) wave += ' q5 -7 10 0 t10 0';
      root.appendChild(h('div.score', {}, '<b>Green 1</b><span>89:42</span><b>1 Blue</b>'));
      root.appendChild(h('div.calm', {}, '<em>Commentator</em><svg viewBox="0 0 300 30" aria-hidden="true"><path d="' + wave + '"/></svg><em>Same calm tone</em>'));
      var stand = h('div.stand'), cam = h('button.cam', { 'aria-label': 'Crowd camera. Use the arrow keys to move it.' }, '<i></i><i></i><i></i><i></i><b>Camera</b>');
      var W = 388, now = -1, list = api.order.map(function (o, i) {
        var f = h('button.fan', { 'data-o': o, 'aria-pressed': 'false' }, '<span>' + t[o] + '</span>' + img('Characters/' + pic[o]));
        f.addEventListener('click', function () { aim(i); }); stand.appendChild(f); return f;
      });
      stand.appendChild(cam); root.appendChild(stand); cam.style.left = W + 'px';
      function aim(i) {
        now = i; cam.style.left = W * i + 'px'; cam.classList.add('is-on'); stand.classList.add('is-on');
        list.forEach(function (f, k) { f.classList.toggle('is-shot', k === i); f.setAttribute('aria-pressed', k === i); });
        App.sound('tap'); api.set(+list[i].dataset.o);
      }
      var x0 = null;
      track(cam, function (ev, sx) { if (x0 === null) { x0 = parseFloat(cam.style.left); cam.classList.add('is-moving'); } cam.style.left = clamp(x0 + (ev.clientX - sx) / App.scale, 0, W * 2) + 'px'; },
        function (ev, moved) { x0 = null; cam.classList.remove('is-moving'); aim(moved ? Math.round(parseFloat(cam.style.left) / W) : Math.round(parseFloat(cam.style.left) / W)); });
      arrows(cam, function (d) { aim(clamp((now < 0 ? 1 : now) + d, 0, 2)); });
      cam.addEventListener('click', function (e) { if (e.detail === 0) aim(now < 0 ? 1 : now); });
    }
  };

  /* 16 - swing the spotlight */
  M['L2-LC-016'] = {
    title: 'The Speech Rehearsal', task: 'Our speaker varies their tone and pace. Swing the spotlight to the purpose of doing this.',
    mount: function (root, api) {
      scene(root, 'bg_stage', 'm16');
      var t = ['To show the audience that you have rehearsed well', 'To deliver all your points with equal clarity', 'To help the audience follow and engage with the content'], pic = ['speech_rehearsed', 'speech_equal', 'speech_engage'];
      root.appendChild(h('div.dark'));
      var light = h('div.light', { 'aria-hidden': 'true' }, '<svg viewBox="0 0 1248 508"><defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c9" stop-opacity=".95"/><stop offset="1" stop-color="#ffe98a" stop-opacity=".2"/></linearGradient></defs><polygon fill="url(#lg)"/></svg>'); root.appendChild(light);
      root.appendChild(h('div.voice', {}, '<b>The speaker’s voice</b><svg viewBox="0 0 260 36" aria-hidden="true"><path d="M0 18 q6 -10 12 0 t12 0 t12 0 q4 -34 9 0 t9 0 t9 0 t9 0 q14 -12 28 0 t28 0 q3 -34 7 0 t7 0 t7 0 t7 0 t7 0 q12 -14 24 0 t24 0 t24 0"/></svg>'));
      var row = h('div.spots'), X = [224, 624, 1024], now = -1, poly = light.querySelector('polygon');
      var list = api.order.map(function (o, i) { var s = h('button.spot', { 'data-o': o, 'aria-pressed': 'false' }, '<span class="spot__pic">' + img('Objects/' + pic[o]) + '</span><span class="spot__cap">' + t[o] + '</span>'); s.addEventListener('click', function () { aim(i); }); row.appendChild(s); return s; });
      root.appendChild(row);
      var lamp = h('button.lamp', { 'aria-label': 'Spotlight. Use the arrow keys to swing it.' }, '<i></i>'); root.appendChild(lamp);
      function beam(x) { poly.setAttribute('points', '606,44 642,44 ' + (x + 168) + ',350 ' + (x - 168) + ',350'); lamp.style.setProperty('--a', Math.atan2(624 - x, 300) * 57.3 + 'deg'); root.classList.add('is-lit'); }
      function aim(i) {
        now = i; beam(X[i]); list.forEach(function (s, k) { s.classList.toggle('is-lit', k === i); s.setAttribute('aria-pressed', k === i); });
        App.sound('place'); api.set(+list[i].dataset.o);
      }
      var x = 624;
      track(lamp, function (ev) { var r = root.getBoundingClientRect(); x = clamp((ev.clientX - r.left) / App.scale, 200, 1048); beam(x); },
        function (ev, moved) { aim(moved ? (x < 424 ? 0 : x > 824 ? 2 : 1) : (now + 1) % 3); });
      arrows(lamp, function (d) { aim(clamp((now < 0 ? 1 : now) + d, 0, 2)); });
    }
  };

  /* 17 - choose a game plan, then set out its steps (only the plan is scored) */
  M['L2-LC-017'] = {
    title: 'The Surprise Question', task: 'Open the best game plan for Anu. Then put its actions in order on the stepping stones.',
    mount: function (root, api) {
      scene(root, 'bg_welcome', 'm17');
      person(root, 'anu', 'p-left');
      bubble(root, 'A visitor at the science fair just asked Anu a question she did not expect!', 'b-anu');
      var plan = [
        { n: 'Admit and redirect', s: ['Admit you are not sure', 'Turn to the display board', 'Let the visitor read it'] },
        { n: 'Pause and organise', s: ['Pause for a moment', 'Restate the question', 'Organise a response'] },
        { n: 'Answer immediately', s: ['Start answering at once', 'Grab the nearest exhibit', 'Use it as your answer'] }];
      var mixed = [[1, 2, 0], [2, 0, 1], [1, 2, 0]], row = h('div.plans'), work = h('div.stones', {}, '<p class="stones__wait">Open a game plan to get its action cards</p>');
      var list = api.order.map(function (o) {
        var p = h('button.plan', { 'data-o': o, 'aria-pressed': 'false' }, '<b>' + plan[o].n + '</b> ' + mixed[o].map(function (i) { return '<span>' + plan[o].s[i] + '</span>'; }).join(' '));
        p.addEventListener('click', function () { if (!p.classList.contains('is-open')) open(o); }); row.appendChild(p); return p;
      });
      root.appendChild(row); root.appendChild(work);
      function open(o) {
        App.sound('place');
        list.forEach(function (p) { var on = +p.dataset.o === o; p.classList.toggle('is-open', on); p.setAttribute('aria-pressed', on); });
        var tray = h('div.stones__tray', { 'data-drop': 'tray' }), path = h('div.stones__path');
        var slots = [1, 2, 3].map(function (n) { var s = h('div.stone', { 'data-drop': 'slot' }, '<b>' + n + '</b>'); path.appendChild(s); return s; });
        work.innerHTML = ''; work.appendChild(path); work.appendChild(tray);
        sorter({ slots: slots, tray: tray, cards: mixed[o].map(function (i) { return h('button.act', { 'data-key': i }, '<span>' + plan[o].s[i] + '</span>'); }),
          change: function (k) { api.log({ plan: o, steps: k }); api.set(k.indexOf(null) < 0 ? o : null); } });
      }
    }
  };

  /* 18 - catch the audience's thought */
  M['L2-LC-018'] = {
    title: 'The Grand Finale Speech', task: 'The speaker presents well but keeps looking at their notes. Catch the thought the audience is most likely to have.',
    mount: function (root, api) {
      scene(root, 'bg_stage', 'm18');
      person(root, 'speaker_notes', 'p-speaker');
      var t = ['“Does this speaker really know the topic?”', '“This presentation is too detailed to follow.”', '“The speaker is nervous, but well prepared.”'];
      root.appendChild(h('div.crowd', { 'aria-hidden': 'true' }, ['listen_think', 'leo', 'listen_reply', 'mia', 'listen_notes'].map(function (n) { return img('Characters/' + n); }).join('')));
      var net = h('div.catcher', { 'data-drop': 'slot' }, '<i>The audience is thinking…</i>'); root.appendChild(net);
      var sky = h('div.clouds'), list = api.order.map(function (o, i) { var c = h('button.cloud.cloud--' + i, { 'data-o': o }, '<span>' + t[o] + '</span>'); sky.appendChild(c); return c; });
      root.appendChild(sky);
      oneSlot(api, list, function (o) { net.innerHTML = '<p>' + t[o] + '</p>'; net.classList.add('is-full'); again(net, 'pop'); App.sound('place'); });
    }
  };
})();
