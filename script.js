
const intro = document.getElementById("intro");
const envelope = document.getElementById("envelope");
const openBtn = document.getElementById("openBtn");

const letterScreen = document.getElementById("letterScreen");
const galaxyScreen = document.getElementById("galaxyScreen");
const specialScreen = document.getElementById("specialScreen");
const finalScreen = document.getElementById("finalScreen");

const nextBtn = document.getElementById("nextBtn");
const galaxyBtn = document.getElementById("galaxyBtn");
const memoryBtn = document.getElementById("memoryBtn");
const specialNextBtn = document.getElementById("specialNextBtn");
const restartBtn = document.getElementById("restartBtn");

const hiddenNote = document.getElementById("hiddenNote");
const musicPlayer = document.getElementById("musicPlayer");
const musicLabel = document.getElementById("musicLabel");


// SAHIFALARNI ALMASHTIRISH
function showScreen(screen) {
  document.querySelectorAll(".screen").forEach(item => {
    item.style.display = "none";
  });

  screen.style.display = "flex";
  window.scrollTo(0, 0);
}


// YULDUZLARNI YARATISH
function createStars(containerId, count, className) {
  const container = document.getElementById(containerId);

  for (let i = 0; i < count; i++) {
    const star = document.createElement("span");
    star.className = className;

    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";

    if (className === "star") {
      star.textContent = "✦";
      star.style.fontSize = (Math.random() * 10 + 5) + "px";
      star.style.animationDelay = Math.random() * 3 + "s";
    } else {
      const size = Math.random() * 3 + 1;
      star.style.width = size + "px";
      star.style.height = size + "px";
      star.style.animationDelay = Math.random() * 3 + "s";
      star.style.animationDuration = (Math.random() * 3 + 1) + "s";
    }

    container.appendChild(star);
  }
}

createStars("stars", 65, "star");
createStars("galaxyStars", 180, "galaxy-star");
createStars("specialStars", 100, "galaxy-star");
createStars("finalStars", 100, "galaxy-star");


// MUSIQANI BOSHLASH
function startMusic() {
  const songId = "-9vXF3qbdFE";

  musicPlayer.src =
    "https://www.youtube-nocookie.com/embed/" +
    songId +
    "?autoplay=1&loop=1&playlist=" +
    songId +
    "&controls=0&playsinline=1&rel=0";

  musicLabel.classList.add("show");
}


// 1. KONVERTNI OCHISH
openBtn.addEventListener("click", () => {
  envelope.classList.add("open");
  openBtn.disabled = true;

  // Musiqa birinchi bosishda boshlanadi
  startMusic();

  setTimeout(() => {
    showScreen(letterScreen);
  }, 1300);
});


// 2. MAKTUBDAN GALAKTIKAGA
nextBtn.addEventListener("click", () => {
  showScreen(galaxyScreen);
});


// 3. GALAKTIKADAN SPECIAL DAY GA
galaxyBtn.addEventListener("click", () => {
  showScreen(specialScreen);
});


// 4. YASHIRIN XATNI OCHISH
memoryBtn.addEventListener("click", () => {
  hiddenNote.classList.toggle("show");

  if (hiddenNote.classList.contains("show")) {
    memoryBtn.textContent = "Xatni yopish ♡";
  } else {
    memoryBtn.textContent = "Yashirin xatni ochish ♡";
  }
});


// 5. SPECIAL DAY DAN YAKUNIY SAHIFAGA
specialNextBtn.addEventListener("click", () => {
  showScreen(finalScreen);
});


// 6. SAYTNI QAYTA BOSHLASH
restartBtn.addEventListener("click", () => {
  envelope.classList.remove("open");
  openBtn.disabled = false;

  hiddenNote.classList.remove("show");
  memoryBtn.textContent = "Yashirin xatni ochish ♡";

  showScreen(intro);
});
