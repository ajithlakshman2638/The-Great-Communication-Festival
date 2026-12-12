/* ==========================================================
   kit.js - shared tools: element builder, sounds, voice-over,
   and drag-and-drop with a tap / keyboard alternative.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App = window.App || {};
  App.scale = 1;
  App.reduced = function () { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; };

  /* h('div.cls.other', {attrs}, children|html) */
  App.h = function (sel, attrs, kids) {
    var p = sel.split('.'), n = document.createElement(p[0] || 'div');
    if (p.length > 1) n.className = p.slice(1).join(' ');
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'on') Object.keys(attrs.on).forEach(function (e) { n.addEventListener(e, attrs.on[e]); });
      else if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
    });
    if (n.tagName === 'BUTTON' && !n.hasAttribute('type')) n.type = 'button';
    if (typeof kids === 'string') n.innerHTML = kids;
    else (kids || []).forEach(function (k) { if (k) n.appendChild(k); });
    return n;
  };
  App.img = function (path, cls, alt) { return '<img class="' + (cls || '') + '" src="Assets/Images/' + path + '.webp" alt="' + (alt || '') + '" draggable="false">'; };

  /* ---------- sounds: short neutral tones, never "right" or "wrong" ---------- */
  var ctx = null, muted = false;
  function tone(f, at, len, type, vol, to) {
    var t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + len + .02);
  }
  App.sound = function (name) {
    if (muted) return;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      if (name === 'tap') tone(540, 0, .06, 'sine', .08, 360);
      if (name === 'place') { tone(300, 0, .09, 'triangle', .12, 420); tone(520, .06, .08, 'sine', .06); }
      if (name === 'stamp') { tone(140, 0, .16, 'triangle', .3, 60); tone(700, .03, .04, 'square', .02); }
      if (name === 'badge') [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * .1, .3, 'triangle', .09); });
    } catch (e) { /* audio is optional */ }
  };

  /* ---------- background music: loops continuously, ducks under voice-over ---------- */
  var bgm = null, bgmArmed = false, BGM_VOL = 0.85, BGM_DUCK = 0.45;
  function bgmEnsure() {
    if (bgm) return bgm;
    bgm = new Audio('BGM.mp3');
    bgm.loop = true;
    bgm.preload = 'auto';
    bgm.volume = BGM_VOL;
    return bgm;
  }
  function bgmSetVol(v) { if (bgm) bgm.volume = v; }
  function bgmUnlock(e) {
    if (e && e.target && e.target.closest && e.target.closest('#btnSound')) return;
    App.Bgm.start();
  }
  App.Bgm = {
    start: function () {
      if (muted) return;
      var a = bgmEnsure();
      if (!a.paused) { this.disarm(); return; }
      var p = a.play();
      if (p && p.then) {
        p.then(function () { App.Bgm.disarm(); }).catch(function () { App.Bgm.arm(); });
      }
    },
    pause: function () { if (bgm && !bgm.paused) bgm.pause(); },
    arm: function () {
      if (bgmArmed) return;
      bgmArmed = true;
      document.addEventListener('pointerdown', bgmUnlock);
      document.addEventListener('keydown', bgmUnlock);
    },
    disarm: function () {
      if (!bgmArmed) return;
      bgmArmed = false;
      document.removeEventListener('pointerdown', bgmUnlock);
      document.removeEventListener('keydown', bgmUnlock);
    }
  };

  /* ---------- voice-over: recorded clip if present, else browser voice ---------- */
  var clip = null, missing = {}, voice = null;
  function pickVoice() {
    var vs = (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(function (v) { return /^en/i.test(v.lang); });
    var pref = [/en.IN/i, /Google UK English Female/i, /(Libby|Sonia|Aria|Jenny|Zira)/i, /Samantha|Karen/i, /en.GB/i];
    for (var i = 0; i < pref.length; i++) for (var j = 0; j < vs.length; j++) if (pref[i].test(vs[j].name) || pref[i].test(vs[j].lang)) return vs[j];
    return vs[0] || null;
  }
  App.Voice = {
    say: function (text, id) {
      this.stop();
      if (muted) return;
      var self = this;
      if (id && !missing[id]) {
        var a = clip = new Audio('vo/' + id + '.mp3');
        bgmSetVol(BGM_DUCK);
        a.onended = function () { if (clip === a) { clip = null; bgmSetVol(BGM_VOL); } };
        a.onerror = function () { missing[id] = true; if (clip === a) { clip = null; bgmSetVol(BGM_VOL); self.say(text); } };
        var p = a.play(); if (p && p.catch) p.catch(function () { if (clip === a) bgmSetVol(BGM_VOL); });
        return;
      }
      if (!window.speechSynthesis) return;
      var u = new SpeechSynthesisUtterance(text);
      voice = voice || pickVoice(); if (voice) { u.voice = voice; u.lang = voice.lang; }
      u.rate = .96; u.pitch = 1.08;
      bgmSetVol(BGM_DUCK);
      u.onend = u.onerror = function () { bgmSetVol(BGM_VOL); };
      speechSynthesis.speak(u);
    },
    stop: function () { if (clip) { clip.onerror = null; clip.onended = null; clip.pause(); clip = null; } if (window.speechSynthesis) speechSynthesis.cancel(); bgmSetVol(BGM_VOL); }
  };
  App.mute = function (on) { if (on !== undefined) { muted = on; if (on) { App.Voice.stop(); App.Bgm.pause(); } else App.Bgm.start(); } return muted; };

  /* ---------- drag(el, {onDrop(target), onTap()}) ----------
     Targets are elements with [data-drop]. A short press without moving, or
     Enter / Space on the keyboard, calls onTap instead.                    */
  App.drag = function (el, opt) {
    el.classList.add('draggable');
    el.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      var sx = e.clientX, sy = e.clientY, r = el.getBoundingClientRect(), ghost = null, over = null;
      try { el.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      function move(ev) {
        if (!ghost) {
          if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 7) return;
          ghost = el.cloneNode(true); ghost.classList.add('drag-ghost');
          ghost.style.width = el.offsetWidth + 'px'; ghost.style.height = el.offsetHeight + 'px';
          document.getElementById('app').appendChild(ghost);
          el.classList.add('is-dragging');
        }
        var a = document.getElementById('app').getBoundingClientRect();
        ghost.style.left = (r.left + ev.clientX - sx - a.left) / App.scale + 'px';
        ghost.style.top = (r.top + ev.clientY - sy - a.top) / App.scale + 'px';
        var t = document.elementFromPoint(ev.clientX, ev.clientY);
        t = t && t.closest('[data-drop]');
        if (t !== over) { if (over) over.classList.remove('is-over'); over = t; if (over) over.classList.add('is-over'); }
      }
      function done(ev) {
        el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', done); el.removeEventListener('pointercancel', done);
        if (over) over.classList.remove('is-over');
        if (!ghost) return;
        ghost.remove(); el.classList.remove('is-dragging');
        el._dragged = true; setTimeout(function () { el._dragged = false; }, 0);
        if (ev.type === 'pointerup' && over) opt.onDrop(over);
      }
      el.addEventListener('pointermove', move); el.addEventListener('pointerup', done); el.addEventListener('pointercancel', done);
    });
    el.addEventListener('click', function () { if (!el._dragged) opt.onTap(); });
    return el;
  };
})();
