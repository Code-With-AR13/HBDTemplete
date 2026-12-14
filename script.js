// ---- Customize here ----
const CONFIG = {
  name: "Sendralla",
  passcode: "151206"
};

let entered = "";

const screens = [...document.querySelectorAll(".screen")];
const dots = [...document.querySelectorAll("#dots span")];
const toast = document.getElementById("toast");
const $ = id => document.getElementById(id);

document.querySelectorAll("[data-name]").forEach(el => (el.textContent = CONFIG.name));
document.querySelectorAll("[data-initial]").forEach(el => (el.textContent = CONFIG.name.charAt(0).toUpperCase()));
document.title = `Happy Birthday, ${CONFIG.name}`;

function showScreen(id) {
  screens.forEach(s => {
    const active = s.id === id;
    s.classList.toggle("active", active);
    // Restart entrance animations each time a screen is shown
    s.classList.remove("play");
    if (active) {
      void s.offsetWidth;
      s.classList.add("play");
      s.scrollTop = 0;
    }
  });
}

function updateDots() {
  dots.forEach((dot, i) => dot.classList.toggle("filled", i < entered.length));
}

function resetCode() {
  entered = "";
  updateDots();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

/* ---------- Passcode ---------- */
document.querySelectorAll("[data-key]").forEach(btn => {
  btn.addEventListener("click", () => {
    if (entered.length >= 6) return;
    entered += btn.dataset.key;
    updateDots();
    if (entered.length === 6) setTimeout(checkCode, 220);
  });
});

$("backspace").addEventListener("click", () => {
  entered = entered.slice(0, -1);
  updateDots();
});

function checkCode() {
  if (entered === CONFIG.passcode) {
    showScreen("envelopeScreen");
  } else {
    const card = document.querySelector("#wrongScreen .card");
    showScreen("wrongScreen");
    card.classList.remove("shake");
    void card.offsetWidth;
    card.classList.add("shake");
  }
  resetCode();
}

$("unlock").addEventListener("click", () => {
  if (entered.length !== 6) {
    showToast("Please enter all six digits.");
    return;
  }
  checkCode();
});

$("tryAgain").addEventListener("click", () => {
  resetCode();
  showScreen("lockScreen");
});

/* ---------- Envelope ---------- */
$("envelope").addEventListener("click", () => {
  const env = $("envelope");
  if (env.classList.contains("open")) return;
  env.classList.add("open");
  burst(window.innerWidth / 2, window.innerHeight * 0.45, 60);
  setTimeout(() => {
    showScreen("blessingScreen");
    env.classList.remove("open");
  }, 1700);
});

/* ---------- Blessings → Cake ---------- */
$("toCake").addEventListener("click", () => {
  $("cake").classList.remove("blown");
  $("blow").disabled = false;
  showScreen("cakeScreen");
});

$("blow").addEventListener("click", () => {
  const cake = $("cake");
  if (cake.classList.contains("blown")) return;
  cake.classList.add("blown");
  $("blow").disabled = true;
  const r = cake.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + 20, 90);
  setTimeout(() => {
    showScreen("finalScreen");
    celebrate();
  }, 1600);
});

/* ---------- Final / Wishes ---------- */
$("wishes").addEventListener("click", () => {
  document.querySelectorAll(".flip").forEach(f => f.classList.remove("flipped"));
  showScreen("wishesScreen");
});

document.querySelectorAll(".flip").forEach(card => {
  card.addEventListener("click", () => {
    if (card.classList.contains("flipped")) return;
    card.classList.add("flipped");
    const r = card.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 25);
  });
});
$("backToFinal").addEventListener("click", () => showScreen("finalScreen"));

function replay() {
  resetCode();
  showScreen("lockScreen");
}
$("replay").addEventListener("click", replay);
$("wishesReplay").addEventListener("click", replay);

/* ---------- Starry background ---------- */
const sky = $("sky");
const sctx = sky.getContext("2d");
let stars = [];
let motes = [];

function resizeSky() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  sky.width = innerWidth * dpr;
  sky.height = innerHeight * dpr;
  sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.round((innerWidth * innerHeight) / 5000);
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.2 + 0.2,
    phase: Math.random() * Math.PI * 2,
    speed: 0.6 + Math.random() * 1.4
  }));
  motes = Array.from({ length: 22 }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: 1.5 + Math.random() * 3,
    vy: 0.15 + Math.random() * 0.35,
    drift: Math.random() * Math.PI * 2
  }));
}

function drawSky(t) {
  sctx.clearRect(0, 0, innerWidth, innerHeight);
  const time = t / 1000;

  for (const s of stars) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(time * s.speed + s.phase));
    sctx.globalAlpha = a;
    sctx.fillStyle = "#fff6e0";
    sctx.beginPath();
    sctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    sctx.fill();
  }

  for (const m of motes) {
    m.y -= m.vy;
    m.x += Math.sin(time * 0.6 + m.drift) * 0.25;
    if (m.y < -10) {
      m.y = innerHeight + 10;
      m.x = Math.random() * innerWidth;
    }
    const g = sctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4);
    g.addColorStop(0, "rgba(240, 205, 130, .55)");
    g.addColorStop(1, "rgba(240, 205, 130, 0)");
    sctx.globalAlpha = 1;
    sctx.fillStyle = g;
    sctx.beginPath();
    sctx.arc(m.x, m.y, m.r * 4, 0, Math.PI * 2);
    sctx.fill();
  }

  sctx.globalAlpha = 1;
  requestAnimationFrame(drawSky);
}

/* ---------- Confetti ---------- */
const confetti = $("confetti");
const cctx = confetti.getContext("2d");
const COLORS = ["#e9c77b", "#f6e3b4", "#d4a24c", "#f3b6c8", "#ffffff", "#b9a3e3"];
let pieces = [];
let confettiRunning = false;

function resizeConfetti() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  confetti.width = innerWidth * dpr;
  confetti.height = innerHeight * dpr;
  cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function makePiece(x, y, angle, speed) {
  return {
    x, y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    w: 5 + Math.random() * 6,
    h: 8 + Math.random() * 8,
    rot: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    shape: Math.random() < 0.3 ? "circle" : "rect",
    life: 0,
    ttl: 160 + Math.random() * 80
  };
}

function burst(x, y, count) {
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
    pieces.push(makePiece(x, y, angle, 4 + Math.random() * 7));
  }
  runConfetti();
}

function rain(count) {
  for (let i = 0; i < count; i++) {
    const p = makePiece(Math.random() * innerWidth, -20 - Math.random() * innerHeight * 0.6, Math.PI / 2, 1 + Math.random() * 2);
    p.ttl = 400;
    pieces.push(p);
  }
  runConfetti();
}

function celebrate() {
  burst(innerWidth * 0.2, innerHeight * 0.7, 70);
  setTimeout(() => burst(innerWidth * 0.8, innerHeight * 0.7, 70), 250);
  setTimeout(() => rain(120), 500);
}

function runConfetti() {
  if (confettiRunning) return;
  confettiRunning = true;
  requestAnimationFrame(stepConfetti);
}

function stepConfetti() {
  cctx.clearRect(0, 0, innerWidth, innerHeight);
  pieces = pieces.filter(p => p.life < p.ttl && p.y < innerHeight + 40);

  for (const p of pieces) {
    p.life++;
    p.vy += 0.12;
    p.vx *= 0.985;
    p.vy *= 0.985;
    p.x += p.vx + Math.sin(p.life * 0.08) * 0.6;
    p.y += p.vy;
    p.rot += p.vr;

    cctx.save();
    cctx.globalAlpha = Math.max(0, 1 - p.life / p.ttl);
    cctx.translate(p.x, p.y);
    cctx.rotate(p.rot);
    cctx.fillStyle = p.color;
    if (p.shape === "circle") {
      cctx.beginPath();
      cctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
      cctx.fill();
    } else {
      cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.life * 0.1)));
    }
    cctx.restore();
  }

  if (pieces.length) {
    requestAnimationFrame(stepConfetti);
  } else {
    confettiRunning = false;
    cctx.clearRect(0, 0, innerWidth, innerHeight);
  }
}

window.addEventListener("resize", () => {
  resizeSky();
  resizeConfetti();
});

resizeSky();
resizeConfetti();
requestAnimationFrame(drawSky);
showScreen("lockScreen");
