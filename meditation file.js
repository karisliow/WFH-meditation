const timerDisplay = document.querySelector('#timer');
const instruction = document.querySelector('#breathingInstruction');
const breathingCircle = document.querySelector('#breathingCircle');
const startPauseButton = document.querySelector('#startPauseButton');
const resetButton = document.querySelector('#resetButton');
const soundToggle = document.querySelector('#soundToggle');
const durationButtons = [...document.querySelectorAll('.duration')];
const completionOverlay = document.querySelector('#completionOverlay');
const doneButton = document.querySelector('#doneButton');

let selectedSeconds = 60;
let remainingSeconds = selectedSeconds;
let intervalId = null;
let phaseTimeouts = [];
let isRunning = false;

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
  phaseTimeouts.push(setTimeout(() => {
    if (isRunning) instruction.textContent = 'Pause gently';
  }, 4000));
  phaseTimeouts.push(setTimeout(() => {
    if (isRunning) instruction.textContent = 'Breathe out slowly';
  }, 6000));
  phaseTimeouts.push(setTimeout(runBreathingCycle, 10000));
}

function setRunning(running) {
  isRunning = running;
  breathingCircle.classList.toggle('active', running);
  startPauseButton.textContent = running ? 'Pause' : (remainingSeconds === selectedSeconds ? 'Start session' : 'Continue');
  durationButtons.forEach(button => button.disabled = running);

  if (running) runBreathingCycle();
  else {
    clearBreathingCycle();
    instruction.textContent = remainingSeconds === selectedSeconds ? 'Ready when you are' : 'Paused — take your time';
  }
}

function playChime() {
  if (!soundToggle.checked) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const context = new AudioContext();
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

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !completionOverlay.hidden) doneButton.click();
});

updateTimer();
