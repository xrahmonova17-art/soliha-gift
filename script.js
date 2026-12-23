const $ = (id) => document.getElementById(id);

const screens = [
  "intro",
  "letterScreen",
  "galaxyScreen",
  "specialScreen",
  "finalScreen"
];

function showScreen(id) {
  screens.forEach(screen => {
    const element = $(screen);
    if (element) element.classList.toggle("active", screen === id);
  });
}

let musicStarted = false;

function startMusic() {
  if (musicStarted) return;
  musicStarted = true;

  const player = $("musicPlayer");
  if (player) {
    player.src = "https://www.youtube.com/embed/-9vXF3qbdFE?autoplay=1&loop=1&playlist=-9vXF3qbdFE";
  }
}

$("openBtn")?.addEventListener("click", () => {
  startMusic();
  $("envelope")?.classList.add("opened");

  setTimeout(() => showScreen("letterScreen"), 700);
});

$("nextBtn")?.addEventListener("click", () => {
  showScreen("galaxyScreen");
});

$("galaxyBtn")?.addEventListener("click", () => {
  showScreen("specialScreen");
});

$("memoryBtn")?.addEventListener("click", () => {
  $("hiddenNote")?.classList.add("show");
});

$("specialNextBtn")?.addEventListener("click", () => {
  showScreen("finalScreen");
  startFinalGalaxy();
});

$("restartBtn")?.addEventListener("click", () => {
  showScreen("intro");
  $("envelope")?.classList.remove("opened");
  $("hiddenNote")?.classList.remove("show");
  stopGalaxy();
});

let animationId = null;
let particles = [];
let galaxyTime = 0;
let forming = false;
let imageReady = false;

const canvas = $("finalGalaxyCanvas");
const ctx = canvas?.getContext("2d");

function resizeCanvas() {
  if (!canvas || !ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);

function createGalaxy() {
  particles = [];

  const count = 1400;

  for (let i = 0; i < count; i++) {
    const arm = i % 4;
    const radius = Math.random() * Math.min(innerWidth, innerHeight) * 0.48;
    const angle = radius * 0.018 + arm * Math.PI / 2;

    particles.push({
      angle,
      radius,
      speed: 0.002 + Math.random() * 0.003,
      size: Math.random() * 1.8 + 0.4,
      alpha: Math.random() * 0.8 + 0.2,
      color: ["#ffffff", "#c9a7ff", "#8f72ff", "#f5d9ff"][i % 4]
    });
  }
}

function drawGalaxy() {
  if (!ctx || !canvas) return;

  const w = innerWidth;
  const h = innerHeight;
  const cx = w / 2;
  const cy = h / 2;

  ctx.clearRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.5);
  glow.addColorStop(0, "rgba(112,65,180,0.20)");
  glow.addColorStop(0.45, "rgba(55,30,100,0.10)");
  glow.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  galaxyTime += 1;

  particles.forEach(p => {
    p.angle += p.speed;

    const x = cx + Math.cos(p.angle) * p.radius;
    const y = cy + Math.sin(p.angle) * p.radius * 0.48;

    ctx.beginPath();
    ctx.arc(x, y, p.size, 0, Math.PI * 2);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.fill();
  });

  ctx.globalAlpha = 1;

  animationId = requestAnimationFrame(drawGalaxy);
}

let photoParticles = [];

function createImageParticles(image) {
  const offscreen = document.createElement("canvas");
  const offCtx = offscreen.getContext("2d");

  const targetWidth = Math.min(340, innerWidth * 0.72);
  const targetHeight = targetWidth * image.height / image.width;

  offscreen.width = Math.floor(targetWidth);
  offscreen.height = Math.floor(targetHeight);

  offCtx.drawImage(image, 0, 0, offscreen.width, offscreen.height);

  const pixels = offCtx.getImageData(
    0, 0, offscreen.width, offscreen.height
  ).data;

  photoParticles = [];

  for (let y = 0; y < offscreen.height; y += 2) {
    for (let x = 0; x < offscreen.width; x += 2) {
      const index = (y * offscreen.width + x) * 4;
      const alpha = pixels[index + 3];

      if (alpha > 100) {
        photoParticles.push({
          x: (Math.random() - 0.5) * innerWidth,
          y: (Math.random() - 0.5) * innerHeight,
          targetX: x - offscreen.width / 2,
          targetY: y - offscreen.height / 2,
          color: `rgba(${pixels[index]},${pixels[index + 1]},${pixels[index + 2]},${alpha / 255})`,
          size: 1.5
        });
      }
    }
  }

  imageReady = true;
}

function drawPhoto() {
  if (!ctx || !imageReady) return;

  const cx = innerWidth / 2;
  const cy = innerHeight / 2 - 35;

  photoParticles.forEach(p => {
    p.x += (p.targetX - p.x) * 0.035;
    p.y += (p.targetY - p.y) * 0.035;

    ctx.beginPath();
    ctx.arc(cx + p.x, cy + p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  });
}

function startFinalGalaxy() {
  if (!canvas || !ctx) return;

  stopGalaxy();
  resizeCanvas();
  createGalaxy();

  forming = false;
  imageReady = false;
  photoParticles = [];

  const content = $("finalContent");
  if (content) content.style.opacity = "0";

  const image = new Image();

  image.onload = () => {
    createImageParticles(image);

    setTimeout(() => {
      forming = true;
    }, 5000);

    setTimeout(() => {
      if (content) content.style.opacity = "1";
    }, 8500);
  };

  image.onerror = () => {
    console.error("soliha.webp rasmini yuklab bo‘lmadi");
  };

  image.src = "soliha.webp";

  function animate() {
    if (!ctx || !canvas) return;

    drawGalaxy();

    if (forming) {
      ctx.fillStyle = "rgba(5, 3, 15, 0.25)";
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      drawPhoto();
    }

    animationId = requestAnimationFrame(animate);
  }

  animate();
}

function stopGalaxy() {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
}
