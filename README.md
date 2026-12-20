# Typing Master

A simple typing speed test made with pure HTML, CSS, and JavaScript. No frameworks or external libraries — just open and start typing.

**Live demo:** https://aditya-kumar-sharma-01.github.io/Typing-Master/

## Features
- 60-second timer that starts on your first key press
- Live WPM, Accuracy, and Mistakes tracking
- Word-by-word highlighting (missing one letter won't mess up the rest of the line)
- Light & Dark theme (`#272822`), saved using `localStorage`
- Mechanical key click sound made with Web Audio API (no mp3 files), with mute button
- Simple SVG icons and ARIA accessibility support
- Works nicely on both laptop and phone

## Files
```text
Typing Master/
├── index.html
├── favicon.png
├── css/
│   └── style.css
└── js/
    ├── sentences.js   # practice sentences
    ├── theme.js       # dark / light mode
    ├── sound.js       # typing sound
    └── app.js         # timer, stats, highlighting & restart
```

## How to Run
Just download the folder and open `index.html` in any browser. No setup needed!

## Formulas Used
- **WPM:** `Math.round((correctChars / 5) / (elapsedSeconds / 60))` *(5 characters = 1 word)*
- **Accuracy:** `Math.round((correctChars / totalTypedChars) * 100)`

## Screenshots
<!-- Drag and drop your screenshots right below this line -->
1. Website Overview (Dark Mode UI)
<img width="1918" height="1020" alt="image" src="https://github.com/user-attachments/assets/5bf7a6e5-db59-4d2a-9334-c621ccfa372b" />

3. Website Overview (Light Mode UI)
<img width="1918" height="1016" alt="image" src="https://github.com/user-attachments/assets/499f15a2-439f-4d0d-9bfe-0c3a127a7b1b" />
