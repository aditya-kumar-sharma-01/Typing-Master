// Main typing test logic
const TOTAL_TIME = 60;

const textDisplay = document.getElementById("text-display");
const typingInput = document.getElementById("typing-input");
const timeEl = document.getElementById("time");
const wpmEl = document.getElementById("wpm");
const accuracyEl = document.getElementById("accuracy");
const mistakesEl = document.getElementById("mistakes");
const resultEl = document.getElementById("result");
const restartBtn = document.getElementById("restart-btn");

let currentIndex = -1;
let timeLeft = TOTAL_TIME;
let timerId = null;
let correctChars = 0;
let totalTypedChars = 0;
let mistakes = 0;

// Picks a new sentence and puts each letter inside its own <span>
function loadNewText() {
  let nextIndex = Math.floor(Math.random() * sentences.length);
  if (nextIndex === currentIndex) {
    nextIndex = (nextIndex + 1) % sentences.length;
  }
  currentIndex = nextIndex;

  const sentence = sentences[currentIndex];
  typingInput.removeAttribute("maxlength");
  textDisplay.replaceChildren(); // clear old spans without innerHTML

  for (let i = 0; i < sentence.length; i++) {
    const span = document.createElement("span");
    span.textContent = sentence[i];
    if (i === 0) span.className = "current";
    textDisplay.appendChild(span);
  }
}

// Updates Time, WPM, Accuracy, and Mistakes on screen
function updateStats() {
  const elapsedSeconds = TOTAL_TIME - timeLeft;
  // WPM: 5 chars = 1 word (0 if no second has passed yet)
  const wpm = elapsedSeconds === 0 ? 0 : Math.round((correctChars / 5) / (elapsedSeconds / 60));
  // Accuracy: correct / total typed * 100 (100 if nothing typed yet)
  const accuracy = totalTypedChars === 0 ? 100 : Math.round((correctChars / totalTypedChars) * 100);

  timeEl.textContent = `${timeLeft}s`;
  wpmEl.textContent = wpm;
  accuracyEl.textContent = `${accuracy}%`;
  mistakesEl.textContent = mistakes;
}

// Starts countdown on first key press and stops at 0
function startTimer() {
  if (timerId !== null) return; // avoid duplicate timers

  timerId = setInterval(() => {
    timeLeft--;
    updateStats();

    if (timeLeft <= 0) {
      clearInterval(timerId);
      timerId = null;
      typingInput.disabled = true;
      const word = mistakes === 1 ? "mistake" : "mistakes";
      resultEl.textContent = `Time's up — ${wpmEl.textContent} WPM, ${accuracyEl.textContent} accuracy, ${mistakes} ${word}.`;
    }
  }, 1000);
}

// Checks typing word-by-word so one missed letter won't mark the whole line red
function handleTyping() {
  const typed = typingInput.value;
  if (typed.length > 0 && timerId === null) startTimer();

  const targetWords = sentences[currentIndex].split(" ");
  const typedWords = typed.length === 0 ? [""] : typed.trimStart().split(/\s+/);
  const spans = textDisplay.querySelectorAll("span");
  spans.forEach((span) => { span.className = ""; });

  // Recount every time so backspace updates mistakes properly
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
        spans[spanIndex].className = "incorrect";
        totalTypedChars++;
        mistakes++;
      } else if (isCurrentWord && c === typedWord.length) {
        spans[spanIndex].className = "current";
      }
      spanIndex++;
    }

    // Extra letters typed in a word count as mistakes
    if (typedWord.length > targetWord.length) {
      const extra = typedWord.length - targetWord.length;
      totalTypedChars += extra;
      mistakes += extra;
    }

    // Space between words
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

  // Stop test when last word is done
  const lastIdx = targetWords.length - 1;
  const lastTyped = typedWords[lastIdx] || "";
  if (
    typedWords.length > targetWords.length ||
    (typedWords.length === targetWords.length && lastTyped.length >= targetWords[lastIdx].length)
  ) {
    clearInterval(timerId);
    timerId = null;
    typingInput.disabled = true;
    const word = mistakes === 1 ? "mistake" : "mistakes";
    resultEl.textContent = `Done — ${wpmEl.textContent} WPM, ${accuracyEl.textContent} accuracy, ${mistakes} ${word}.`;
  }
}

// Clear timer first so two timers never run at the same time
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

typingInput.addEventListener("input", handleTyping);
restartBtn.addEventListener("click", restartTest);
loadNewText();
