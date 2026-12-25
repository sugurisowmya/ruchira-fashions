/* =========================================================
   Ruchira Fashions — Blouse Customization Enquiry Handler
   Opens WhatsApp with a pre-filled customization enquiry message.
   Does NOT confirm orders automatically.
   ========================================================= */

(function () {
  const WA_NUMBER = "17732635732";

  const openBtn = document.getElementById("openBlouseModal");
  const modal = document.getElementById("blouseModal");
  const closeBtn = document.getElementById("blouseModalClose");
  const form = document.getElementById("blouseForm");
  const designSelect = document.getElementById("blouseDesign");
  const nameInput = document.getElementById("blouseName");
  const phoneInput = document.getElementById("blousePhone");
  const notesInput = document.getElementById("blouseNotes");
  const fileInput = document.getElementById("blouseRefImage");
  const previewWrap = document.getElementById("blousePreviewWrap");
  const previewImg = document.getElementById("blousePreviewImg");
  const previewName = document.getElementById("blousePreviewName");
  const removeFileBtn = document.getElementById("blouseRemoveFile");
  const featureCards = document.querySelectorAll("[data-blouse-design]");

  if (!modal || !form) return;

  let selectedRefFile = null;
  let previewObjectUrl = null;

  function showNotice(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(window.__ruchiraToastTimer);
    window.__ruchiraToastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  function openModal(presetDesign) {
    if (presetDesign && designSelect) {
      designSelect.value = presetDesign;
    }
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(() => nameInput?.focus(), 120);
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  openBtn?.addEventListener("click", () => openModal());
  closeBtn?.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      closeModal();
    }
  });

  /* Clicking any of the 6 customization cards highlights it & opens the form pre-filled */
  featureCards.forEach((card) => {
    card.addEventListener("click", () => {
      const design = card.dataset.blouseDesign || "";
      featureCards.forEach((c) => c.classList.toggle("selected", c === card));
      openModal(design);
    });
  });

  /* Optional Reference Image Local Preview */
  function clearPreview() {
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
    selectedRefFile = null;
    if (fileInput) fileInput.value = "";
    if (previewImg) previewImg.src = "";
    if (previewName) previewName.textContent = "";
    previewWrap?.classList.remove("visible");
  }

  fileInput?.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) {
      clearPreview();
      return;
    }
    if (!file.type.startsWith("image/")) {
      showNotice("Please select a valid image file (JPG, PNG, or WebP).");
      clearPreview();
      return;
    }
    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    selectedRefFile = file;
    previewObjectUrl = URL.createObjectURL(file);
    if (previewImg) previewImg.src = previewObjectUrl;
    if (previewName) previewName.textContent = file.name;
    previewWrap?.classList.add("visible");
  });

  removeFileBtn?.addEventListener("click", clearPreview);

  /* Submit Enquiry -> Open WhatsApp with Pre-Filled Message */
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const customerName = nameInput?.value.trim() || "";
    const customerPhone = phoneInput?.value.trim() || "";
    const preferredDesign = designSelect?.value || "Custom Blouse Design";
    const requirements = notesInput?.value.trim() || "";

    if (!customerName) {
      showNotice("Please enter your name.");
      nameInput?.focus();
      return;
    }
    if (!customerPhone) {
      showNotice("Please enter your WhatsApp number.");
      phoneInput?.focus();
      return;
    }

    const lines = [
      "Hello Kavitha! I would like to enquire about Blouse Customization at Ruchira Fashions.",
      "",
      `Name: ${customerName}`,
      `WhatsApp Number: ${customerPhone}`,
      `Preferred Design: ${preferredDesign}`
    ];

    if (requirements) {
      lines.push(`Customization Requirements: ${requirements}`);
    }
    if (selectedRefFile) {
      lines.push(
        `Reference Image Selected: ${selectedRefFile.name} (I will attach this photo in our WhatsApp chat.)`
      );
    }

    lines.push("", "Please share design guidance, pricing, and availability. Thank you!");

    const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    showNotice(
      selectedRefFile
        ? "Opening WhatsApp — remember to attach your reference photo in the chat."
        : "Opening WhatsApp with your blouse customization enquiry..."
    );
  });
})();
