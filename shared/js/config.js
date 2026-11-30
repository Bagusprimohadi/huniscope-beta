/* ==========================================================================
   HUNISCOPE AI — CENTRALIZED CONFIGURATION (ISOLATED SHARED MODULE)
   ========================================================================== */

(() => {
  const CONFIG = {
    // Kontak Resmi Admin HuniScope AI
    ADMIN_WA: "628119944511",
    ADMIN_WA_DISPLAY: "+62 811-9944-511",
    ADMIN_EMAIL: "halo@huniscope.id",

    // Endpoint Google Apps Script Web App untuk rekam log Login / Leads
    // Tempel URL deployment Apps Script di dalam tanda kutip jika sudah di-deploy
    APPS_SCRIPT_URL: "",

    // Jalur relatif menuju database JSON tunggal dari folder pages/<nama-halaman>/
    LISTINGS_JSON_PATH: "../../shared/data/listings.json",

    // Konfigurasi Privasi Lokasi: 1 Sel Heksagon H3 (Resolusi 9 ≈ radius ~100-170m)
    H3_RESOLUTION: 9,

    // Helper pembentuk URL WhatsApp terstandar
    buildWaUrl(message, customPhone) {
      let phone = String(customPhone || this.ADMIN_WA).replace(/[^0-9]/g, "");
      if (phone.startsWith("0")) {
        phone = "62" + phone.slice(1);
      }
      const encodedText = encodeURIComponent(message || "Halo Admin HuniScope AI, saya ingin bertanya.");
      return `https://wa.me/${phone}?text=${encodedText}`;
    }
  };

  window.HUNISCOPE_CONFIG = CONFIG;
})();
