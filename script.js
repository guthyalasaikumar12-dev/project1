const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
}
$$("[data-scroll]").forEach(button => button.addEventListener("click", () => scrollToSection(button.dataset.scroll)));
$("#heroStart").addEventListener("click", () => scrollToSection("services"));
$$(".nav-links a").forEach(link => link.addEventListener("click", () => $("#menuToggle").classList.remove("menu-open")));
$("#menuToggle").addEventListener("click", () => {
  const nav = $(".nav-links");
  nav.style.display = getComputedStyle(nav).display === "none" ? "flex" : "";
});
$$(".nav-links a").forEach(link => link.addEventListener("click", () => { if (window.innerWidth <= 760) $(".nav-links").style.display = "none"; }));
window.addEventListener("resize", () => { if (window.innerWidth > 760) $(".nav-links").style.display = ""; });

$("#bmiForm").addEventListener("submit", event => {
  event.preventDefault();
  const heightCm = Number($("#height").value);
  const weightKg = Number($("#weight").value);
  const result = $("#bmiResult");
  if (!heightCm || !weightKg || heightCm < 50 || heightCm > 260 || weightKg < 10 || weightKg > 500) {
    result.textContent = "Please enter a valid height and weight.";
    result.classList.remove("result-good");
    return;
  }
  const bmi = weightKg / Math.pow(heightCm / 100, 2);
  let category = "obesity range";
  if (bmi < 18.5) category = "underweight range";
  else if (bmi < 25) category = "healthy-weight range";
  else if (bmi < 30) category = "overweight range";
  result.textContent = `Your BMI is ${bmi.toFixed(1)} — ${category}. This is a general screening estimate, not a diagnosis.`;
  result.classList.add("result-good");
});

let glasses = 0;
const glassRow = $("#glassRow");
function renderWater() {
  $("#waterCount").textContent = glasses;
  $("#waterPercent").textContent = `${Math.round(glasses / 8 * 100)}%`;
  $("#waterRing").style.background = `conic-gradient(#42a9d8 ${glasses / 8 * 360}deg,#dceef7 0deg)`;
  $$(".glass").forEach((glass, index) => {
    glass.classList.toggle("filled", index < glasses);
    glass.textContent = index < glasses ? "✓" : "＋";
    glass.setAttribute("aria-label", `Set water intake to ${index + 1} glasses`);
  });
}
for (let i = 0; i < 8; i++) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "glass";
  button.addEventListener("click", () => { glasses = i + 1; renderWater(); });
  glassRow.appendChild(button);
}
$("#addWater").addEventListener("click", () => { glasses = Math.min(8, glasses + 1); renderWater(); });
$("#resetWater").addEventListener("click", () => { glasses = 0; renderWater(); });
renderWater();

function updateHabits() {
  const completed = $$(".habit-check").filter(input => input.checked).length;
  $("#habitProgressText").textContent = `${completed} of 4 complete`;
  $("#habitProgressBar").style.width = `${completed / 4 * 100}%`;
}
$$(".habit-check").forEach(input => input.addEventListener("change", updateHabits));

const tips = [
  "Consistency beats perfection. Start small and keep going.",
  "Take a short movement break when you've been sitting for a while.",
  "Keep water nearby so it's easier to remember to drink.",
  "A calming bedtime routine can help you wind down.",
  "Add a fruit or vegetable to your next meal.",
  "Pause for a few slow breaths and give yourself a moment."
];
let tipIndex = 0;
$("#tipButton").addEventListener("click", () => {
  tipIndex = (tipIndex + 1) % tips.length;
  $("#tipText").textContent = tips[tipIndex];
});

const modal = $("#authModal");
let authMode = "login";
function openAuth(mode) {
  authMode = mode;
  const isRegister = mode === "register";
  $("#authTitle").textContent = isRegister ? "Create your wellness account." : "Your wellness journey starts here.";
  $("#authSubtitle").textContent = isRegister ? "A simple demo registration." : "Log in to your demo account.";
  $("#authSubmit").textContent = isRegister ? "Create account →" : "Log in →";
  $("#nameField").classList.toggle("hidden", !isRegister);
  $("#fullName").required = isRegister;
  $("#authSwitch").innerHTML = isRegister
    ? 'Already registered? <button type="button" id="switchAuth">Log in instead</button>'
    : 'New here? <button type="button" id="switchAuth">Create an account</button>';
  $("#authMessage").textContent = "Demo only: this form does not send your details to a server.";
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  setTimeout(() => (isRegister ? $("#fullName") : $("#authEmail")).focus(), 50);
  $("#switchAuth").addEventListener("click", () => openAuth(authMode === "login" ? "register" : "login"));
}
function closeAuth() { modal.classList.remove("show"); modal.setAttribute("aria-hidden", "true"); }
$("#openLogin").addEventListener("click", () => openAuth("login"));
$("#openRegister").addEventListener("click", () => openAuth("register"));
$("#closeModal").addEventListener("click", closeAuth);
modal.addEventListener("click", event => { if (event.target === modal) closeAuth(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeAuth(); });
$("#authForm").addEventListener("submit", event => {
  event.preventDefault();
  const email = $("#authEmail").value.trim();
  const password = $("#authPassword").value;
  if (password.length < 4) {
    $("#authMessage").textContent = "Please enter a password with at least 4 characters.";
    return;
  }
  const users = JSON.parse(localStorage.getItem("hc_demo_users") || "{}");
  if (authMode === "register") {
    if (users[email]) {
      $("#authMessage").textContent = "This email already has a demo account. Please log in.";
      return;
    }
    users[email] = { name: $("#fullName").value.trim(), password };
    localStorage.setItem("hc_demo_users", JSON.stringify(users));
    $("#authMessage").textContent = "Demo account created! You can now log in.";
    openAuth("login");
    $("#authEmail").value = email;
    $("#authMessage").textContent = "Demo account created in this browser. You can now log in.";
    return;
  }
  if (!users[email] || users[email].password !== password) {
    $("#authMessage").textContent = "Demo login not found. Choose Get started to create an account first.";
    return;
  }
  $("#authMessage").textContent = `Welcome back${users[email].name ? ", " + users[email].name : ""}! You are logged in for this demo.`;
  $("#authSubmit").textContent = "Logged in ✓";
  setTimeout(closeAuth, 1300);
});
