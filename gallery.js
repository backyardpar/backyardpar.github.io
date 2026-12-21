'use strict';
const photos = Array.from(document.querySelectorAll('#photos img'));
const notice = document.getElementById('photo-status');
let current = 0;
function showPhoto(index) {
  current = (index + photos.length) % photos.length;
  photos.forEach((photo, i) => {photo.hidden = i !== current;});
  notice.textContent = 'Photo ' + (current + 1) + ' of ' + photos.length + '. ' + photos[current].alt;
}
document.getElementById('prevBtn').addEventListener('click', () => showPhoto(current - 1));
document.getElementById('nextBtn').addEventListener('click', () => showPhoto(current + 1));
document.querySelector('.controls').hidden = false;
showPhoto(0);

// Optional extended audio description. Pause for each visual cue so speech
// never obscures the original audio. Only the static scene text is spoken.
const clip = document.getElementById('demo');
const describe = document.getElementById('describe');
const audioStatus = document.getElementById('audio-status');
if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
  const synth = window.speechSynthesis;
  const scenes = [
    [0, 'A golfer stands on green turf in a black inflatable bay, facing a projection of a golf course.'],
    [1.87, 'The drive hits the projection screen. The golfer holds the finish.'],
    [3.45, 'The golfer steps aside. The projection tracks the ball down the virtual fairway.'],
    [6.85, 'The shot drops among flowers. The golfer walks over to the real ball on the turf.']
  ];
  let enabled = false;
  let narration = null;
  let next = 0;
  function stop() {
    if (!narration) return;
    narration = null;
    synth.cancel();
  }
  function announceState() {
    describe.setAttribute('aria-pressed', String(enabled));
    audioStatus.textContent = enabled ? 'Audio description on.' : 'Audio description off.';
  }
  function position() {
    next = scenes.findIndex(([at]) => at >= clip.currentTime - .1);
    if (next < 0) next = scenes.length;
  }
  function speakScene() {
    if (!enabled || narration || clip.paused || clip.seeking || next >= scenes.length) return;
    if (clip.currentTime < scenes[next][0]) return;
    clip.pause();
    const phrase = new SpeechSynthesisUtterance(scenes[next++][1]);
    phrase.lang = 'en-US';
    narration = phrase;
    phrase.onend = () => {
      if (phrase !== narration) return;
      narration = null;
      if (enabled && !clip.ended) clip.play().catch(() => {
        audioStatus.textContent = 'Press Play to continue the video.';
      });
    };
    phrase.onerror = () => {
      if (phrase !== narration) return;
      narration = null;
      enabled = false;
      announceState();
      audioStatus.textContent = 'Narration unavailable. Read the transcript below or press Play to continue.';
    };
    synth.speak(phrase);
  }
  document.getElementById('description-option').hidden = false;
  describe.addEventListener('click', () => {
    enabled = !enabled;
    stop();
    announceState();
    if (enabled) {position();speakScene();}
  });
  clip.addEventListener('playing', () => {stop();speakScene();});
  clip.addEventListener('timeupdate', speakScene);
  clip.addEventListener('seeking', () => {stop();position();});
  clip.addEventListener('seeked', () => {position();speakScene();});
  clip.addEventListener('ended', () => {stop();next = 0;});
  window.addEventListener('pagehide', stop);
}
