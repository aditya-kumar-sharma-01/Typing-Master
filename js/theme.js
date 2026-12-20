// Dark and light theme toggle (saved in localStorage)
const themeBtn = document.getElementById("theme-toggle");

function toggleTheme() {
  const isDark = document.body.classList.toggle("dark");
  themeBtn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
  localStorage.setItem("theme", isDark ? "dark" : "light");
}

// Keep dark theme on if user selected it before
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  themeBtn.setAttribute("aria-label", "Switch to light theme");
}

themeBtn.addEventListener("click", toggleTheme);
