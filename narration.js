/* ==========================================================
   narration.js - every line Ms. Maya says, one clip id per line
   (same format as the sample, so VO Studio can read it).
   A recorded clip vo/<clip id>.mp3 plays if it exists; otherwise
   the browser voice reads the line.
   ========================================================== */
(function () {
  'use strict';
  var NARRATION = window.NARRATION = {
    open1: "Good morning, and welcome to Greenwood School! It is festival day. Our volunteers are disagreeing, invitations are waiting, and visitors will be here soon.",
    open2: "We have everything we need, except someone who can bring people together through communication. Will you be our Communication Ambassador?",
    open3: "Here is your Communication Passport. Each chapter has six missions, and each chapter you finish adds a badge.",
    ch1: "First stop, the planning room. The volunteers are talking about the festival. Watch closely and help them communicate.",
    ch2: "The gates are open and families are arriving! Our visitors need clear information. Can you help them?",
    ch3: "The match is starting and the closing ceremony is near. Your final task is to help our speakers connect with their audiences.",
    m1: "The planning is finished! Here is your Communication Connector badge. The welcome desk needs you next.",
    m2: "The welcome desk is ready! Here is your Message Master badge. Did you hear that whistle? Off to the sports ground!",
    m3: "All eighteen missions are complete! Here is your Confident Communicator badge. Come back to the main stage with me.",
    finale: "Today you explored how listening, choosing the right words and expressing ideas can bring people together. Communication is not just about speaking. It is about understanding and connecting with others."
  };
  var SCREENS = {
    story: ['open1', 'open2', 'open3'],
    chapter1: ['ch1'], chapter2: ['ch2'], chapter3: ['ch3'],
    milestone1: ['m1'], milestone2: ['m2'], milestone3: ['m3'],
    finale: ['finale']
  };
  var App = window.App = window.App || {};
  App.NARRATION = {}; App.NARRATION_IDS = SCREENS;
  Object.keys(SCREENS).forEach(function (k) { App.NARRATION[k] = SCREENS[k].map(function (id) { return NARRATION[id]; }); });
})();
