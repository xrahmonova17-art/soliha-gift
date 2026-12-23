
const $ = (id) => document.getElementById(id);

const screens = document.querySelectorAll(".screen");

const intro = $("intro");
const letterScreen = $("letterScreen");
const galaxyScreen = $("galaxyScreen");
const specialScreen = $("specialScreen");
const finalScreen = $("finalScreen");

let finalStarted = false;
let animationFrame = null;
let particles = [];
let canvasWidth = 0;
let canvasHeight = 0;
let animationStart = 0;
let finalPhoto = new Image();
let photoLoaded = false;

const canvas = $("finalGalaxyCanvas");
const ctx = canvas.getContext("2d");

// Sahifalarni almashtirish
function showScreen(screen) {
  screens.forEach(item => item.classList.remove("active"));
  screen.classList.add("active");
}

// Musiqani faqat bir marta boshlash
let musicStarted = false;

$("openBtn").addEventListener("click", () => {
  if ($("openBtn").disabled) return;

  $("openBtn").disabled = true;
  $("envelope").classList.add("open");

  if (!musicStarted) {
    $("musicPlayer").src =
      "https://www.youtube.com/embed/-9vXF3qbdFE?autoplay=1";
    musicStarted = true;
    $("musicLabel").classList.add("show");
  }

  setTimeout(() => {
    showScreen(letterScreen);
  }, 1200);
});

// Xatdan galaktikaga
$("nextBtn").addEventListener("click", () => {
  showScreen(galaxyScreen);
});

// Galaktikadan maxsus kunga
$("galaxyBtn").addEventListener("click", () => {
  showScreen(specialScreen);
});

// Yashirin xat
$("memoryBtn").addEventListener("click", () => {
  $("hiddenNote").classList.toggle("show");
});

// Yakuniy sahifa
$("specialNextBtn").addEventListener("click", () => {
  showScreen(finalScreen);

  requestAnimationFrame(() => {
    startFinalGalaxy();
  });
});

// Boshidan boshlash
$("restartBtn").addEventListener("click", () => {
  cancelAnimationFrame(animationFrame);

  finalStarted = false;
  particles = [];

  $("finalContent").classList.remove("show");
  $("envelope").classList.remove("open");
  $("openBtn").disabled = false;
  $("hiddenNote").classList.remove("show");

  showScreen(intro);
});

// Canvas o'lchami
function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvasWidth = rect.width;
  canvasHeight = rect.height;

  canvas.width = Math.floor(canvasWidth * dpr);
  canvas.height = Math.floor(canvasHeight * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// Rasmni yuklash va yulduzlarga ajratish
function startFinalGalaxy() {
  cancelAnimationFrame(animationFrame);

  finalStarted = true;
  photoLoaded = false;
  particles = [];

  $("finalContent").classList.remove("show");

  resizeCanvas();

  finalPhoto = new Image();

  finalPhoto.onload = () => {
    if (!finalStarted) return;

    photoLoaded = true;
    createImageParticles();
    animationStart = performance.now();

    animateGalaxy();
  };

  finalPhoto.onerror = () => {
    console.error("soliha.webp topilmadi!");
  };

  finalPhoto.src = "soliha.webp";
}

function createImageParticles() {
  const offCanvas = document.createElement("canvas");
  const offCtx = offCanvas.getContext("2d");

  const maxWidth = canvasWidth * 0.82;
  const maxHeight = canvasHeight * 0.68;

  const scale = Math.min(
    maxWidth / finalPhoto.width,
    maxHeight / finalPhoto.height
  );

  const width = Math.floor(finalPhoto.width * scale);
  const height = Math.floor(finalPhoto.height * scale);

  offCanvas.width = width;
  offCanvas.height = height;

  offCtx.drawImage(finalPhoto, 0, 0, width, height);

  const data = offCtx.getImageData(0, 0, width, height).data;

  const startX = (canvasWidth - width) / 2;
  const startY = (canvasHeight - height) / 2;

  particles = [];

  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const i = (y * width + x) * 4;

      if (data[i + 3] < 70) continue;

      const angle = Math.random() * Math.PI * 2;
      const radius =
        40 + Math.random() * Math.min(canvasWidth, canvasHeight) * 0.5;

      particles.push({
        x: canvasWidth / 2 + Math.cos(angle) * radius,
        y: canvasHeight / 2 + Math.sin(angle) * radius,
        targetX: startX + x,
        targetY: startY + y,
        angle,
        radius,
        size: 1.2 + Math.random() * 0.8,
        color: `rgba(${data[i]},${data[i + 1]},${data[i + 2]},${data[i + 3] / 255})`
      });
    }
  }
}

// Galaktika va rasm animatsiyasi
function animateGalaxy() {
  if (!finalStarted) return;

  const elapsed = (performance.now() - animationStart) / 1000;

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  const cx = canvasWidth / 2;
  const cy = canvasHeight / 2;

  const rotation = elapsed * 0.8;

  const gathering = Math.max(
    0,
    Math.min(1, (elapsed - 5) / 5)
  );

  const smooth = gathering * gathering * (3 - 2 * gathering);

  // Aylanayotgan galaktika yulduzlari
  if (gathering < 1) {
    for (let i = 0; i < 250; i++) {
      const angle = i * 0.22 + rotation;
      const radius =
        (i / 250) * Math.min(canvasWidth, canvasHeight) * 0.44;

      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius * 0.65;

      ctx.beginPath();
      ctx.arc(x, y, 1.1, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.fill();
    }
  }

  // Yulduzlar suratga yig'iladi
  particles.forEach(p => {
    const galaxyX = cx + Math.cos(p.angle + rotation) * p.radius;
    const galaxyY = cy + Math.sin(p.angle + rotation) * p.radius * 0.65;

    const x = galaxyX + (p.targetX - galaxyX) * smooth;
    const y = galaxyY + (p.targetY - galaxyY) * smooth;

    ctx.beginPath();
    ctx.arc(x, y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  });

  // Tiniq asl rasm asta ko'rinadi
  if (elapsed > 10 && photoLoaded) {
    const fade = Math.min(1, (elapsed - 10) / 1.5);

    const maxWidth = canvasWidth * 0.82;
    const maxHeight = canvasHeight * 0.68;

    const scale = Math.min(
      maxWidth / finalPhoto.width,
      maxHeight / finalPhoto.height
    );

    const width = finalPhoto.width * scale;
    const height = finalPhoto.height * scale;

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.drawImage(
      finalPhoto,
      (canvasWidth - width) / 2,
      (canvasHeight - height) / 2,
      width,
      height
    );
    ctx.restore();
  }

  // Rasm yig'ilgach yozuvlar chiqadi
  if (elapsed >= 11.5) {
    $("finalContent").classList.add("show");
  }

  animationFrame = requestAnimationFrame(animateGalaxy);
}

// Dastlabki sahifa
showScreen(intro);
