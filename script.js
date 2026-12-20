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
let correctChars = 0, totalTypedChars = 0, mistakes = 0;
let audioCtx = null, noiseBuffer = null, soundEnabled = true;

// Picks a fresh sentence and renders each character as its own <span>
function loadNewText() {
  let nextIndex = Math.floor(Math.random() * sentences.length);
  if (nextIndex === currentIndex) nextIndex = (nextIndex + 1) % sentences.length;
  currentIndex = nextIndex;

  const sentence = sentences[currentIndex];
  typingInput.removeAttribute("maxlength"); // Allow extra typos without cutting off later words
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

// Plays a realistic mechanical key click (short filtered noise + subtle body thock)
function playKeySound(key) {
  if (!soundEnabled) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  if (!audioCtx) {
    audioCtx = new AudioCtx();
    // Create a tiny 30ms white-noise buffer once for the crisp keycap click
    noiseBuffer = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * 0.03), audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (audioCtx.state === "suspended") audioCtx.resume();

  const now = audioCtx.currentTime;
  const pitchShift = 0.94 + Math.random() * 0.12; // Slight natural variation per keypress
  const isSpace = key === " ";
  const isBack = key === "Backspace";

  // 1. Crisp click burst (bandpass-filtered noise)
  const noise = audioCtx.createBufferSource();
  noise.buffer = noiseBuffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = (isSpace ? 1200 : isBack ? 1500 : 2200) * pitchShift;
  filter.Q.value = 1.4;
  const clickGain = audioCtx.createGain();
  clickGain.gain.setValueAtTime(0.18, now);
  clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
  noise.connect(filter).connect(clickGain).connect(audioCtx.destination);
  noise.start(now);

  // 2. Soft low "thock" when the key bottoms out
  const thock = audioCtx.createOscillator();
  thock.type = "triangle";
  thock.frequency.setValueAtTime((isSpace ? 115 : isBack ? 140 : 175) * pitchShift, now);
  thock.frequency.exponentialRampToValueAtTime(55, now + 0.028);
  const thockGain = audioCtx.createGain();
  thockGain.gain.setValueAtTime(0.12, now);
  thockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
  thock.connect(thockGain).connect(audioCtx.destination);
  thock.start(now);
  thock.stop(now + 0.032);
}

// Plays key sound immediately on keydown so audio feels 100% synced with fingers
function handleKeydown(event) {
  if (event.repeat || typingInput.disabled) return;
  if (event.key.length === 1 || event.key === "Backspace") {
    playKeySound(event.key);
  }
}

// Compares input word-by-word so one missed letter never turns the rest of the sentence red
function handleTyping() {
  const typed = typingInput.value;
  if (typed.length > 0 && timerId === null) startTimer();

  const targetWords = sentences[currentIndex].split(" ");
  const typedWords = typed.length === 0 ? [""] : typed.trimStart().split(/\s+/);
  const spans = textDisplay.querySelectorAll("span");
  spans.forEach((span) => { span.className = ""; });

  correctChars = 0;
  mistakes = 0;
  totalTypedChars = 0;

  let spanIndex = 0;
  for (let w = 0; w < targetWords.length; w++) {
    const targetWord = targetWords[w];
    const typedWord = w < typedWords.length ? typedWords[w] : "";
    const isCurrentWord = w === typedWords.length - 1;
    const isPastWord = w < typedWords.length - 1;

    for (let c = 0; c < targetWord.length; c++) {
      if (c < typedWord.length) {
        const isMatch = typedWord[c] === targetWord[c];
        spans[spanIndex].className = isMatch ? "correct" : "incorrect";
        totalTypedChars++;
        if (isMatch) correctChars++; else mistakes++;
      } else if (isPastWord) {
        spans[spanIndex].className = "incorrect"; // Skipped letter in a finished word
        totalTypedChars++;
        mistakes++;
      } else if (isCurrentWord && c === typedWord.length) {
        spans[spanIndex].className = "current";
      }
      spanIndex++;
    }

    // Count extra letters typed beyond the word length as mistakes
    if (typedWord.length > targetWord.length) {
      const extra = typedWord.length - targetWord.length;
      totalTypedChars += extra;
      mistakes += extra;
    }

    // Handle the space character after every word except the last
    if (w < targetWords.length - 1) {
      if (isPastWord) {
        spans[spanIndex].className = "correct";
        totalTypedChars++;
        correctChars++;
      } else if (isCurrentWord && typedWord.length >= targetWord.length) {
        spans[spanIndex].className = "current";
      }
      spanIndex++;
    }
  }

  updateStats();

  // Finish cleanly once the last word is typed (or completed with trailing space)
  const lastIdx = targetWords.length - 1;
  const lastTyped = typedWords[lastIdx] || "";
  if (typedWords.length > targetWords.length || (typedWords.length === targetWords.length && lastTyped.length >= targetWords[lastIdx].length)) {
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
  correctChars = totalTypedChars = mistakes = 0;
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
  themeBtn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
  localStorage.setItem("theme", isDark ? "dark" : "light");
}

// Apply saved theme on page load
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  themeBtn.setAttribute("aria-label", "Switch to light theme");
}

// Turns typing sound effects on or off
function toggleSound() {
  soundEnabled = !soundEnabled;
  soundBtn.classList.toggle("muted", !soundEnabled);
  soundBtn.setAttribute("aria-pressed", String(soundEnabled));
  soundBtn.setAttribute("aria-label", soundEnabled ? "Mute typing sound" : "Unmute typing sound");
}

soundBtn.addEventListener("click", toggleSound);
themeBtn.addEventListener("click", toggleTheme);
typingInput.addEventListener("keydown", handleKeydown);
typingInput.addEventListener("input", handleTyping);
restartBtn.addEventListener("click", restartTest);
loadNewText(); // Initialize first sentence on page load
