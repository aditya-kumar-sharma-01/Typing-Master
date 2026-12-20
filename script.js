// Practice sentences (tech & programming topics)
const sentences = [
  "Clean code reads like well written prose and is easy for any developer to maintain.",
  "Always break a complex problem into smaller functions before writing your solution.",
  "Version control lets teams track changes safely and work on features without conflict.",
  "Good variable names explain what data holds so comments can explain why it matters.",
  "Practice building small projects every day to strengthen your core programming skills.",
  "Debugging teaches you more about how code works than writing it right the first time.",
  "Simple solutions are usually easier to test, explain, and fix under pressure.",
  "Consistent daily practice turns slow typing into smooth and accurate muscle memory.",
  "Keep your functions focused on one clear job so your codebase stays easy to read.",
  "Understanding basic data structures helps you choose the right tool for every task.",
  "Always handle edge cases like empty inputs before assuming your logic is complete.",
  "Reading error messages carefully often points directly to the line that needs fixing.",
  "A clean user interface removes clutter so people can focus on what matters most.",
  "Test your changes step by step before pushing them to your main repository branch.",
  "Good software grows through small, clear commits rather than one giant update."
];

const TOTAL_TIME = 60;
const textDisplay = document.getElementById("text-display");
const typingInput = document.getElementById("typing-input");
const timeEl = document.getElementById("time");
const wpmEl = document.getElementById("wpm");
const accuracyEl = document.getElementById("accuracy");
const mistakesEl = document.getElementById("mistakes");
const resultEl = document.getElementById("result");
const restartBtn = document.getElementById("restart-btn");
const themeBtn = document.getElementById("theme-toggle");
const soundBtn = document.getElementById("sound-toggle");

let currentIndex = -1, timeLeft = TOTAL_TIME, timerId = null;
let correctChars = 0, totalTypedChars = 0, mistakes = 0, prevLength = 0;
let audioCtx = null, soundEnabled = true;

// Picks a fresh sentence and renders each character as its own <span>
function loadNewText() {
  let nextIndex = Math.floor(Math.random() * sentences.length);
  if (nextIndex === currentIndex) nextIndex = (nextIndex + 1) % sentences.length;
  currentIndex = nextIndex;

  const sentence = sentences[currentIndex];
  typingInput.maxLength = sentence.length;
  textDisplay.replaceChildren(); // Clears previous spans safely (no innerHTML)

  for (let i = 0; i < sentence.length; i++) {
    const span = document.createElement("span");
    span.textContent = sentence[i];
    if (i === 0) span.className = "current";
    textDisplay.appendChild(span);
  }
}

// Calculates and displays live Time, WPM, Accuracy, and Mistakes
function updateStats() {
  const elapsedSeconds = TOTAL_TIME - timeLeft;
  // WPM = (correctChars / 5) / (elapsedSeconds / 60); 0 if no second has passed yet
  const wpm = elapsedSeconds === 0 ? 0 : Math.round((correctChars / 5) / (elapsedSeconds / 60));
  // Accuracy = (correctChars / totalTypedChars) * 100; 100 if nothing typed yet
  const accuracy = totalTypedChars === 0 ? 100 : Math.round((correctChars / totalTypedChars) * 100);

  timeEl.textContent = `${timeLeft}s`;
  wpmEl.textContent = wpm;
  accuracyEl.textContent = `${accuracy}%`;
  mistakesEl.textContent = mistakes;
}

// Starts a 1-second countdown on the first keystroke and stops at 0
function startTimer() {
  if (timerId !== null) return;
  timerId = setInterval(() => {
    timeLeft--;
    updateStats();
    if (timeLeft <= 0) {
      clearInterval(timerId); // Stop interval at 0 so the timer cannot go negative
      timerId = null;
      typingInput.disabled = true;
      const word = mistakes === 1 ? "mistake" : "mistakes";
      resultEl.textContent = `Time's up — ${wpmEl.textContent} WPM, ${accuracyEl.textContent} accuracy, ${mistakes} ${word}.`;
    }
  }, 1000);
}

// Plays a subtle free key-click sound using the browser's built-in Web Audio API
function playKeySound(isCorrect) {
  if (!soundEnabled) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === "suspended") audioCtx.resume();

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = isCorrect ? "triangle" : "sine";
  osc.frequency.value = isCorrect ? 520 : 180; // Soft click for correct, lower tap for wrong
  gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.04);
}

// Highlights every character live and stops when the sentence is complete
function handleTyping() {
  const typed = typingInput.value;
  if (typed.length > 0 && timerId === null) startTimer();

  const spans = textDisplay.querySelectorAll("span");
  if (typed.length > prevLength && typed.length <= spans.length) {
    const lastIdx = typed.length - 1;
    playKeySound(typed[lastIdx] === spans[lastIdx].textContent);
  }
  prevLength = typed.length;
  correctChars = 0;
  mistakes = 0;
  totalTypedChars = typed.length;

  spans.forEach((span, i) => {
    span.className = "";
    if (i < typed.length) {
      const isMatch = typed[i] === span.textContent;
      span.className = isMatch ? "correct" : "incorrect";
      if (isMatch) correctChars++; else mistakes++;
    } else if (i === typed.length) {
      span.className = "current";
    }
  });

  updateStats();

  if (typed.length === spans.length) {
    clearInterval(timerId); // Stop interval immediately when the full sentence is typed
    timerId = null;
    typingInput.disabled = true;
    const word = mistakes === 1 ? "mistake" : "mistakes";
    resultEl.textContent = `Done — ${wpmEl.textContent} WPM, ${accuracyEl.textContent} accuracy, ${mistakes} ${word}.`;
  }
}

// Clears any running timer first (prevents duplicate timers), resets state, and loads new text
function restartTest() {
  clearInterval(timerId);
  timerId = null;
  timeLeft = TOTAL_TIME;
  correctChars = totalTypedChars = mistakes = prevLength = 0;
  typingInput.value = "";
  typingInput.disabled = false;
  resultEl.textContent = "";
  loadNewText();
  updateStats();
  typingInput.focus();
}

// Switches between Light and Dark (#272822) themes and remembers the choice
function toggleTheme() {
  const isDark = document.body.classList.toggle("dark");
  themeBtn.textContent = isDark ? "Light" : "Dark";
  themeBtn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
  localStorage.setItem("theme", isDark ? "dark" : "light");
}

// Apply saved theme on page load
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  themeBtn.textContent = "Light";
  themeBtn.setAttribute("aria-label", "Switch to light theme");
}

// Turns typing sound effects on or off
function toggleSound() {
  soundEnabled = !soundEnabled;
  soundBtn.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
  soundBtn.setAttribute("aria-pressed", String(soundEnabled));
}

soundBtn.addEventListener("click", toggleSound);
themeBtn.addEventListener("click", toggleTheme);
typingInput.addEventListener("input", handleTyping);
restartBtn.addEventListener("click", restartTest);
loadNewText(); // Initialize first sentence on page load
