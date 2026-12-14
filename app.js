const timerDisplay = document.querySelector('#timer');
const instruction = document.querySelector('#breathingInstruction');
const breathingCircle = document.querySelector('#breathingCircle');
const startPauseButton = document.querySelector('#startPauseButton');
const resetButton = document.querySelector('#resetButton');
const soundToggle = document.querySelector('#soundToggle');
const voiceToggle = document.querySelector('#voiceToggle');
const noiseToggle = document.querySelector('#noiseToggle');
const durationButtons = [...document.querySelectorAll('.duration')];
const completionOverlay = document.querySelector('#completionOverlay');
const doneButton = document.querySelector('#doneButton');

let selectedSeconds = 60;
let remainingSeconds = selectedSeconds;
let intervalId = null;
let phaseTimeouts = [];
let isRunning = false;
let audioContext = null;
let noiseSource = null;
let noiseGain = null;

function getAudioContext() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  if (!audioContext) audioContext = new AudioContext();
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function speak(text) {
  if (!voiceToggle.checked || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const message = new SpeechSynthesisUtterance(text);
  message.rate = 0.82;
  message.pitch = 0.92;
  message.volume = 0.82;
  window.speechSynthesis.speak(message);
}

function startWhiteNoise() {
  if (!noiseToggle.checked || noiseSource) return;
  const context = getAudioContext();
  if (!context) return;
  const bufferSize = context.sampleRate * 3;
  const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < bufferSize; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 2.8;
  }
  noiseSource = context.createBufferSource();
  noiseGain = context.createGain();
  noiseGain.gain.value = 0.075;
  noiseSource.buffer = buffer;
  noiseSource.loop = true;
  noiseSource.connect(noiseGain).connect(context.destination);
  noiseSource.start();
}

function stopWhiteNoise() {
  if (noiseSource) noiseSource.stop();
  noiseSource = null;
  noiseGain = null;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');
  return `${minutes}:${secs}`;
}

function updateTimer() {
  timerDisplay.textContent = formatTime(remainingSeconds);
  timerDisplay.setAttribute('aria-label', `${Math.floor(remainingSeconds / 60)} minutes and ${remainingSeconds % 60} seconds remaining`);
}

function clearBreathingCycle() {
  phaseTimeouts.forEach(clearTimeout);
  phaseTimeouts = [];
}

function runBreathingCycle() {
  clearBreathingCycle();
  if (!isRunning) return;

  instruction.textContent = 'Breathe in slowly';
  speak('Breathe in slowly');
  phaseTimeouts.push(setTimeout(() => {
    if (isRunning) {
      instruction.textContent = 'Pause gently';
      speak('Pause gently');
    }
  }, 4000));
  phaseTimeouts.push(setTimeout(() => {
    if (isRunning) {
      instruction.textContent = 'Breathe out slowly';
      speak('Breathe out slowly');
    }
  }, 6000));
  phaseTimeouts.push(setTimeout(runBreathingCycle, 10000));
}

function setRunning(running) {
  isRunning = running;
  breathingCircle.classList.toggle('active', running);
  startPauseButton.textContent = running ? 'Pause' : (remainingSeconds === selectedSeconds ? 'Start session' : 'Continue');
  durationButtons.forEach(button => button.disabled = running);

  if (running) {
    getAudioContext();
    startWhiteNoise();
    runBreathingCycle();
  }
  else {
    clearBreathingCycle();
    stopWhiteNoise();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    instruction.textContent = remainingSeconds === selectedSeconds ? 'Ready when you are' : 'Paused — take your time';
  }
}

function playChime() {
  if (!soundToggle.checked) return;
  const context = getAudioContext();
  if (!context) return;
  const gain = context.createGain();
  gain.connect(context.destination);
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 2.2);

  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    oscillator.start(context.currentTime + index * 0.12);
    oscillator.stop(context.currentTime + 2.3);
  });
}

function completeSession() {
  clearInterval(intervalId);
  intervalId = null;
  setRunning(false);
  instruction.textContent = 'Session complete';
  startPauseButton.textContent = 'Start again';
  playChime();
  completionOverlay.hidden = false;
  doneButton.focus();
}

function startTimer() {
  setRunning(true);
  intervalId = setInterval(() => {
    remainingSeconds -= 1;
    updateTimer();
    if (remainingSeconds <= 0) completeSession();
  }, 1000);
}

startPauseButton.addEventListener('click', () => {
  if (remainingSeconds <= 0) resetSession();
  if (isRunning) {
    clearInterval(intervalId);
    intervalId = null;
    setRunning(false);
  } else {
    startTimer();
  }
});

function resetSession() {
  clearInterval(intervalId);
  intervalId = null;
  remainingSeconds = selectedSeconds;
  setRunning(false);
  updateTimer();
}

resetButton.addEventListener('click', resetSession);

durationButtons.forEach(button => {
  button.addEventListener('click', () => {
    durationButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    selectedSeconds = Number(button.dataset.minutes) * 60;
    resetSession();
  });
});

doneButton.addEventListener('click', () => {
  completionOverlay.hidden = true;
  resetSession();
  startPauseButton.focus();
});

noiseToggle.addEventListener('change', () => {
  if (!isRunning) return;
  if (noiseToggle.checked) startWhiteNoise();
  else stopWhiteNoise();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !completionOverlay.hidden) doneButton.click();
});

updateTimer();
