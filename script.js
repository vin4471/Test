// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Pomodoro timer ----------
const WORK_MINUTES = 25;
const SHORT_BREAK_MINUTES = 5;
const LONG_BREAK_MINUTES = 15;
const SESSIONS_BEFORE_LONG_BREAK = 4;

const pomodoroEl = document.getElementById("pomodoro");
const modeLabel = document.getElementById("modeLabel");
const timeDisplay = document.getElementById("timeDisplay");
const startPauseBtn = document.getElementById("startPauseBtn");
const skipBtn = document.getElementById("skipBtn");
const resetBtn = document.getElementById("resetBtn");
const cycleCountEl = document.getElementById("cycleCount");

let mode = "work";          // "work" | "short" | "long"
let timeLeft = WORK_MINUTES * 60;
let running = false;
let timerId = null;
let completedSessions = 0;
let endTime = 0;

function minutesFor(m) {
  if (m === "work") return WORK_MINUTES;
  if (m === "short") return SHORT_BREAK_MINUTES;
  return LONG_BREAK_MINUTES;
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function render() {
  timeDisplay.textContent = formatTime(timeLeft);
  document.title = `${formatTime(timeLeft)} | Doll Haven`;
  cycleCountEl.textContent = completedSessions;
  startPauseBtn.textContent = running ? "Pause" : "Start";

  if (mode === "work") {
    modeLabel.textContent = "Focus";
    pomodoroEl.classList.remove("break");
  } else {
    modeLabel.textContent = mode === "long" ? "Long break" : "Short break";
    pomodoroEl.classList.add("break");
  }
}

function setMode(newMode) {
  mode = newMode;
  timeLeft = minutesFor(mode) * 60;
  render();
}

function tick() {
  const remaining = Math.round((endTime - Date.now()) / 1000);
  timeLeft = Math.max(0, remaining);
  render();

  if (timeLeft === 0) {
    stopTimer();
    playChime();
    if (mode === "work") {
      completedSessions++;
      const nextMode =
        completedSessions % SESSIONS_BEFORE_LONG_BREAK === 0 ? "long" : "short";
      setMode(nextMode);
    } else {
      setMode("work");
    }
  }
}

function startTimer() {
  if (running) return;
  running = true;
  endTime = Date.now() + timeLeft * 1000;
  timerId = setInterval(tick, 250);
  render();
}

function stopTimer() {
  running = false;
  clearInterval(timerId);
  timerId = null;
  render();
}

startPauseBtn.addEventListener("click", () => {
  running ? stopTimer() : startTimer();
});

skipBtn.addEventListener("click", () => {
  stopTimer();
  setMode(mode === "work" ? "short" : "work");
});

resetBtn.addEventListener("click", () => {
  stopTimer();
  setMode(mode);
});

// Short, gentle chime using the Web Audio API (no audio file needed)
function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    [0, 0.25, 0.5].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.2, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.2);
    });
  } catch (e) {
    // Audio not supported or blocked; the visual change still happens.
  }
}

render();
