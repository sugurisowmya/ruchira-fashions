/* =========================================================
   Ruchira Fashions — Interactive Script
   Simple, accessible interactions & WhatsApp integration
   ========================================================= */

const WHATSAPP_NUMBER = "17732635732";

const COLLECTIONS = {
  sarees: {
    eyebrow: "Signature Drapes",
    title: "Silk & Designer Sarees",
    image: "assets/sarees.jpg",
    alt: "Handwoven antique gold and emerald green silk saree",
    description:
      "Graceful sarees featuring exclusive designs and premium-quality fabrics — crafted for weddings, pujas, celebrations, and timeless moments.",
    highlights: [
      "Latest & trending weaves and zari borders",
      "Soft, comfortable drape for all-day elegance",
      "Thoughtfully priced for every wardrobe"
    ],
    message:
      "Hello Kavitha! I would love to see your Silk & Designer Sarees collection at Ruchira Fashions."
  },
  kurtas: {
    eyebrow: "Everyday Elegance",
    title: "Kurta & Anarkali Sets",
    image: "assets/kurtas.jpg",
    alt: "Ivory and muted gold embroidered kurta set with sheer dupatta",
    description:
      "Refined silhouettes designed to move gracefully from everyday elegance to family gatherings and festive lunches.",
    highlights: [
      "Breathable, premium-quality fabrics",
      "Flattering embroidery & matching dupattas",
      "Easy styles at affordable prices"
    ],
    message:
      "Hello Kavitha! I am interested in your Kurta & Anarkali Sets at Ruchira Fashions."
  },
  festive: {
    eyebrow: "Trending Now",
    title: "Festive & Party Wear",
    image: "assets/festive.jpg",
    alt: "Deep burgundy and gold embroidered festive outfit",
    description:
      "Statement ethnic wear bringing special-occasion glamour that makes every woman feel beautiful, confident, and special.",
    highlights: [
      "Rich jewel tones & exquisite detailing",
      "Curated for festivals, weddings & parties",
      "Exclusive designs at honest prices"
    ],
    message:
      "Hello Kavitha! I would like to explore your Festive & Party Wear collection at Ruchira Fashions."
  }
};

function buildWhatsAppUrl(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/* ---------------- Sticky Header ---------------- */
const header = document.querySelector(".site-header");
function updateHeader() {
  if (!header) return;
  header.classList.toggle("scrolled", window.scrollY > 36);
}
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

/* ---------------- Mobile Drawer ---------------- */
const menuToggle = document.getElementById("menuToggle");
const menuClose = document.getElementById("menuClose");
const mobileDrawer = document.getElementById("mobileDrawer");

function setDrawer(open) {
  if (!mobileDrawer || !menuToggle) return;
  mobileDrawer.classList.toggle("open", open);
  mobileDrawer.setAttribute("aria-hidden", String(!open));
  menuToggle.setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
}

menuToggle?.addEventListener("click", () => setDrawer(true));
menuClose?.addEventListener("click", () => setDrawer(false));

mobileDrawer?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setDrawer(false));
});

/* ---------------- Toast Helper ---------------- */
const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------------- Copy Buttons ---------------- */
document.querySelectorAll(".copy-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const value = btn.dataset.copy || "";
    const label = btn.dataset.copyLabel || "Text";
    try {
      await navigator.clipboard.writeText(value);
      showToast(`${label} copied to clipboard`);
    } catch {
      const temp = document.createElement("textarea");
      temp.value = value;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
      showToast(`${label} copied`);
    }
  });
});

/* ---------------- Collection Quick-View Modal ---------------- */
const modal = document.getElementById("collectionModal");
const modalClose = document.getElementById("modalClose");
const modalImg = document.getElementById("modalImg");
const modalEyebrow = document.getElementById("modalEyebrow");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalHighlights = document.getElementById("modalHighlights");
const modalWhatsapp = document.getElementById("modalWhatsapp");

function openModal(key) {
  const item = COLLECTIONS[key];
  if (!item || !modal) return;

  modalImg.src = item.image;
  modalImg.alt = item.alt;
  modalEyebrow.textContent = item.eyebrow;
  modalTitle.textContent = item.title;
  modalDesc.textContent = item.description;
  modalHighlights.innerHTML = item.highlights
    .map((line) => `<li>${line}</li>`)
    .join("");
  modalWhatsapp.href = buildWhatsAppUrl(item.message);

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.querySelectorAll("[data-open-modal]").forEach((btn) => {
  btn.addEventListener("click", () => openModal(btn.dataset.openModal));
});

modalClose?.addEventListener("click", closeModal);
modal?.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
    setDrawer(false);
  }
});

/* ---------------- Back To Top ---------------- */
document.getElementById("backToTop")?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------------- Scroll Reveal ---------------- */
const revealNodes = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );
  revealNodes.forEach((el) => observer.observe(el));
} else {
  revealNodes.forEach((el) => el.classList.add("visible"));
}
