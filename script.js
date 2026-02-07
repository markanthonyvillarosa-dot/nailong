const title = document.getElementById('title');
const subtitle = document.getElementById('subtitle');

const actions = document.getElementById('actions');
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');

const result = document.getElementById('result');
const resultText = document.getElementById('resultText');
const againBtn = document.getElementById('againBtn');

const nailongImg = document.getElementById('nailongImg');
const nailongVideo = document.getElementById('nailongVideo');
const nailongFallback = document.getElementById('nailongFallback');

let noCount = 0;

const noButtonTexts = [
  'No',
  'Really sure?',
  'Sure na sure?',
  'Last chance?',
  'No talaga?',
];

function showResult(message) {
  actions.hidden = true;
  result.hidden = false;
  resultText.textContent = message;
}

function reset() {
  noCount = 0;
  actions.hidden = false;
  result.hidden = true;

  title.textContent = 'Will you be my Valentine?';
  subtitle.textContent = 'Please say yes.';
  noBtn.textContent = 'No';

  // Reset button pressure effects
  yesBtn.style.transform = '';
  yesBtn.style.minWidth = '';
  noBtn.style.transform = '';
  noBtn.style.opacity = '';
  noBtn.style.pointerEvents = '';
}

function applyNoPressure() {
  // Grow YES each time NO is clicked (playful)
  const scale = Math.min(1 + noCount * 0.18, 2.6);
  yesBtn.style.transform = `scale(${scale})`;
  // Keep YES from wrapping too small when scaled
  yesBtn.style.minWidth = `${Math.round(84 + noCount * 10)}px`;

  // Make NO a bit less prominent
  const noScale = Math.max(1 - noCount * 0.06, 0.72);
  noBtn.style.transform = `scale(${noScale})`;
  noBtn.style.opacity = String(Math.max(1 - noCount * 0.12, 0.35));

  // After enough NOs, make it effectively "hard to insist".
  if (noCount >= 8) {
    noBtn.style.pointerEvents = 'none';
    noBtn.style.opacity = '0.25';
  }
}

async function loadNailongImage() {
  if (!nailongFallback) return;

  const videoCandidates = ['nailong.mp4', 'nailong.webm', 'assets/nailong.mp4', 'assets/nailong.webm'];
  const imageCandidates = [
    'nailong.jpg',
    'nailong.png',
    'nailong.webp',
    'assets/nailong.jpg',
    'assets/nailong.png',
    'assets/nailong.webp',
  ];

  const tryShowVideo = (src) =>
    new Promise((resolve) => {
      if (!nailongVideo) return resolve(false);

      // Reset listeners
      nailongVideo.oncanplay = null;
      nailongVideo.onerror = null;

      nailongVideo.hidden = false;
      nailongImg && (nailongImg.hidden = true);
      nailongFallback.hidden = true;

      nailongVideo.src = src;
      nailongVideo.load();

      nailongVideo.oncanplay = () => {
        // Attempt play; if it fails, keep it visible anyway (user gesture might be needed).
        nailongVideo.play().catch(() => {});
        resolve(true);
      };
      nailongVideo.onerror = () => {
        nailongVideo.hidden = true;
        resolve(false);
      };
    });

  const tryShowImage = (src) =>
    new Promise((resolve) => {
      if (!nailongImg) return resolve(false);

      const probe = new Image();
      probe.onload = () => {
        nailongImg.src = src;
        nailongImg.hidden = false;
        nailongVideo && (nailongVideo.hidden = true);
        nailongFallback.hidden = true;
        resolve(true);
      };
      probe.onerror = () => resolve(false);
      probe.src = src;
    });

  // Prefer video if available.
  for (const src of videoCandidates) {
    // eslint-disable-next-line no-await-in-loop
    const ok = await tryShowVideo(src);
    if (ok) return;
  }

  // Otherwise fallback to image.
  for (const src of imageCandidates) {
    // eslint-disable-next-line no-await-in-loop
    const ok = await tryShowImage(src);
    if (ok) return;
  }

  // Final fallback: text badge.
  nailongVideo && (nailongVideo.hidden = true);
  nailongImg && (nailongImg.hidden = true);
  nailongFallback.hidden = false;
}

yesBtn.addEventListener('click', () => {
  showResult('YES! Date tayo. Ikaw ang favorite kong tao.');
});

noBtn.addEventListener('click', () => {
  noCount += 1;

  const idx = Math.min(noCount, noButtonTexts.length - 1);
  noBtn.textContent = noButtonTexts[idx];

  applyNoPressure();
});

againBtn.addEventListener('click', reset);

loadNailongImage();
reset();
