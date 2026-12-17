// Ganti tanggal, alamat, rekening, dan konten contoh di index.html sebelum membagikan undangan.
const WEDDING_DATE = new Date("2027-02-02T08:00:00+07:00");
const STORAGE_KEYS = {
  rsvp: "fuji-putra-rsvp",
  wishes: "fuji-putra-wishes"
};

const opening = document.getElementById("opening");
const invitation = document.getElementById("invitation");
const openButton = document.getElementById("openInvitation");
const menuToggle = document.getElementById("menuToggle");
const siteNav = document.getElementById("siteNav");
const toast = document.getElementById("toast");
const music = document.getElementById("weddingMusic");
const musicButton = document.getElementById("musicButton");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3000);
}

function openInvitation() {
  opening.classList.add("is-closing");
  invitation.classList.add("is-open");
  invitation.setAttribute("aria-hidden", "false");
  document.body.classList.remove("locked");
  music.play().then(() => {
    musicButton.textContent = "♫ Musik: ON";
  }).catch(() => {
    showToast("Musik belum dapat diputar. Tekan tombol Musik untuk mencoba lagi.");
  });
  window.setTimeout(() => {
    opening.hidden = true;
    document.getElementById("home").scrollIntoView({ behavior: "smooth" });
  }, 900);
}

openButton.addEventListener("click", openInvitation);
document.body.classList.add("locked");

musicButton.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      musicButton.textContent = "♫ Musik: ON";
    } catch (error) {
      showToast("Musik belum dapat diputar. Coba buka halaman melalui browser yang mendukung audio.");
    }
  } else {
    music.pause();
    musicButton.textContent = "♫ Musik";
  }
});

function createPetals(container) {
  for (let i = 0; i < 48; i += 1) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.animationDuration = `${7 + Math.random() * 9}s`;
    petal.style.animationDelay = `${Math.random() * -16}s`;
    petal.style.setProperty("--drift", `${Math.round(Math.random() * 150 - 75)}px`);
    container.appendChild(petal);
  }
  for (let i = 0; i < 10; i += 1) {
    const flower = document.createElement("span");
    flower.className = "flower";
    flower.textContent = "✿";
    flower.style.left = `${Math.random() * 100}%`;
    flower.style.animationDuration = `${11 + Math.random() * 8}s`;
    flower.style.animationDelay = `${Math.random() * -18}s`;
    flower.style.setProperty("--drift", `${Math.round(Math.random() * 180 - 90)}px`);
    container.appendChild(flower);
  }
}
document.querySelectorAll(".petals").forEach(createPetals);

function updateCountdown() {
  const remaining = Math.max(0, WEDDING_DATE.getTime() - Date.now());
  const values = {
    days: Math.floor(remaining / 86400000),
    hours: Math.floor((remaining / 3600000) % 24),
    minutes: Math.floor((remaining / 60000) % 60),
    seconds: Math.floor((remaining / 1000) % 60)
  };
  Object.entries(values).forEach(([id, value]) => {
    document.getElementById(id).textContent = String(value).padStart(2, "0");
  });
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((item) => revealObserver.observe(item));

menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  menuToggle.setAttribute("aria-label", expanded ? "Buka navigasi" : "Tutup navigasi");
  siteNav.classList.toggle("is-open", !expanded);
});
siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    siteNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Buka navigasi");
  });
});

document.querySelectorAll(".gallery-photo").forEach((button) => {
  button.addEventListener("click", () => {
    const image = button.querySelector("img");
    const lightbox = document.getElementById("lightbox");
    const lightboxImage = document.getElementById("lightboxImage");
    lightboxImage.src = image.src.replace(/w=\d+/, "w=1800");
    lightboxImage.alt = image.alt;
    lightbox.classList.add("is-visible");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    document.getElementById("lightboxClose").focus();
  });
});

function closeLightbox() {
  const lightbox = document.getElementById("lightbox");
  lightbox.classList.remove("is-visible");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
document.getElementById("lightbox").addEventListener("click", (event) => {
  if (event.target.id === "lightbox") closeLightbox();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeLightbox();
});

document.getElementById("copyAccount").addEventListener("click", async () => {
  const account = document.getElementById("accountNumber").textContent.trim();
  const feedback = document.getElementById("copyFeedback");
  try {
    await navigator.clipboard.writeText(account);
    feedback.textContent = "Nomor rekening tersalin.";
  } catch (error) {
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = account;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.appendChild(temporaryInput);
    temporaryInput.select();
    const copied = document.execCommand("copy");
    temporaryInput.remove();
    feedback.textContent = copied ? "Nomor rekening tersalin." : "Salin manual: " + account;
  }
});

function readStoredArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch (error) {
    showToast("Data tersimpan tidak dapat dibaca di browser ini.");
    return [];
  }
}

function saveStoredArray(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    showToast("Data tidak dapat disimpan. Periksa pengaturan penyimpanan browser.");
    return false;
  }
}

document.getElementById("rsvpForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const rsvp = {
    name: form.elements.name.value.trim(),
    count: form.elements.count.value,
    attendance: form.elements.attendance.value,
    submittedAt: new Date().toISOString()
  };
  const entries = readStoredArray(STORAGE_KEYS.rsvp);
  entries.push(rsvp);
  if (!saveStoredArray(STORAGE_KEYS.rsvp, entries)) return;
  document.getElementById("rsvpFeedback").textContent = "Terima kasih, konfirmasi Anda tersimpan di perangkat ini.";
  form.reset();
});

function renderWishes() {
  const list = document.getElementById("wishesList");
  const wishes = readStoredArray(STORAGE_KEYS.wishes);
  list.replaceChildren();
  if (wishes.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-wishes";
    empty.textContent = "Jadilah yang pertama mengirimkan doa untuk Fuji & Putra.";
    list.appendChild(empty);
    return;
  }
  wishes.slice().reverse().forEach((wish) => {
    const entry = document.createElement("article");
    const name = document.createElement("h3");
    const message = document.createElement("p");
    entry.className = "wish-entry";
    name.textContent = wish.name;
    message.textContent = wish.message;
    entry.append(name, message);
    list.appendChild(entry);
  });
}

document.getElementById("wishesForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const wish = {
    name: form.elements.name.value.trim(),
    message: form.elements.message.value.trim(),
    submittedAt: new Date().toISOString()
  };
  if (!wish.name || !wish.message) return;
  const wishes = readStoredArray(STORAGE_KEYS.wishes);
  wishes.push(wish);
  if (!saveStoredArray(STORAGE_KEYS.wishes, wishes)) return;
  document.getElementById("wishesFeedback").textContent = "Terima kasih atas doa dan ucapan baiknya.";
  form.reset();
  renderWishes();
});

renderWishes();
