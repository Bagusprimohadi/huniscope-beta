/* ==========================================================================
   HUNISCOPE AI — ISOLATED GLOBAL FOOTER COMPONENT
   Info: huniscope.id | IG: @huniscope.id | WA: 08119944511 | Panakkukang, Makassar
   ========================================================================== */

(() => {
  const footerMount = document.getElementById("hs-global-footer");
  if (!footerMount) return;

  const waDisplay = window.HUNISCOPE_CONFIG?.ADMIN_WA_DISPLAY || "+62 811-9944-511";
  const waUrl = window.HUNISCOPE_CONFIG?.buildWaUrl
    ? window.HUNISCOPE_CONFIG.buildWaUrl("Halo Admin HuniScope AI, saya ingin berkonsultasi seputar properti/layanan.")
    : "https://wa.me/628119944511";

  footerMount.innerHTML = `
    <footer class="hs-footer">
      <div class="hs-footer-inner">
        <!-- Kolom 1: Identitas Brand & Kontak Kantor -->
        <div>
          <h4>🌐 HuniScope AI — huniscope.id</h4>
          <p>
            Evolusi marketplace properti dari sekadar &ldquo;katanya&rdquo; menjadi &ldquo;nyatanya&rdquo; berbasis sains atmosfer, 11 Modul Spasial, dan perlindungan privasi Grid Heksagonal H3.
          </p>
          <div style="margin-top: 14px;">
            <span style="display: block; color: #e2e8f0; font-weight: 600; margin-bottom: 6px;">
              📍 Kantor: Panakkukang, Makassar, Sulawesi Selatan
            </span>
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer">
              💬 WhatsApp Admin: ${waDisplay}
            </a>
            <a href="https://instagram.com/huniscope.id" target="_blank" rel="noopener noreferrer">
              📸 Instagram: @huniscope.id
            </a>
            <a href="https://huniscope.id" target="_blank" rel="noopener noreferrer">
              🌍 Website Resmi: huniscope.id
            </a>
          </div>
        </div>

        <!-- Kolom 2: Navigasi Utama -->
        <div>
          <h4>Eksplorasi &amp; Riset</h4>
          <a href="../../pages/beranda/index.html">Beranda &amp; Marketplace</a>
          <a href="../../pages/inspeksi-lahan/index.html">WebGIS Inspeksi Lahan</a>
          <a href="../../pages/kpr/index.html">Informasi KPR</a>
          <a href="../../pages/edukasi/index.html">Edukasi Properti</a>
        </div>

        <!-- Kolom 3: Kemitraan & Perusahaan -->
        <div>
          <h4>Kemitraan &amp; Layanan</h4>
          <a href="../../pages/agen/index.html">Agen &amp; Pengembang</a>
          <a href="../../pages/layanan/index.html">Daftar Layanan</a>
          <a href="../../pages/kerja-sama/index.html">Ketentuan Kerja Sama</a>
          <a href="../../pages/tentang/index.html">Tentang &amp; Kontak</a>
        </div>
      </div>

      <div class="hs-footer-bottom">
        <span>&copy; 2026 HuniScope AI (huniscope.id) &mdash; Beta Prototype Version. All rights reserved.</span>
        <span>Algorithmic Integrity: Skor kebencanaan &amp; kualitas lingkungan dihasilkan murni oleh algoritma ilmiah.</span>
      </div>
    </footer>
  `;
})();
