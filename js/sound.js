// Mechanical key click sound using Web Audio API
const soundBtn = document.getElementById("sound-toggle");
const soundInput = document.getElementById("typing-input");

let audioCtx = null;
let noiseBuffer = null;
let soundEnabled = true;

function playKeySound(key) {
  if (!soundEnabled) return;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  // Browsers only allow audio after user presses a key
  if (!audioCtx) {
    audioCtx = new AudioCtx();
    // Small white-noise buffer reused for each key click
    noiseBuffer = audioCtx.createBuffer(
      1,
      Math.floor(audioCtx.sampleRate * 0.03),
      audioCtx.sampleRate
    );
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  if (audioCtx.state === "suspended") audioCtx.resume();

  const now = audioCtx.currentTime;
  const pitchShift = 0.94 + Math.random() * 0.12; // slight variation so it sounds natural
  const isSpace = key === " ";
  const isBack = key === "Backspace";

  // Short click sound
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

  // Low thock sound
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

// Using keydown so sound matches the key press without delay
function handleKeydown(event) {
  if (event.repeat || soundInput.disabled) return;
  if (event.key.length === 1 || event.key === "Backspace") {
    playKeySound(event.key);
  }
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  soundBtn.classList.toggle("muted", !soundEnabled);
  soundBtn.setAttribute("aria-pressed", String(soundEnabled));
  soundBtn.setAttribute("aria-label", soundEnabled ? "Mute typing sound" : "Unmute typing sound");
}

soundBtn.addEventListener("click", toggleSound);
soundInput.addEventListener("keydown", handleKeydown);
