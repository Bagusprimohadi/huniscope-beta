/* ==========================================================================
   HUNISCOPE AI — ISOLATED GLOBAL HEADER COMPONENT
   Menu: Beranda | Properti | Inspeksi Lahan | Seputar Properti (5 Sub-menu) | Tentang | Search | Auth
   ========================================================================== */

(() => {
  const headerMount = document.getElementById("hs-global-header");
  if (!headerMount) return;

  const user = window.HuniAuth?.getUser();
  const normalizedUrl = window.location.href.replace(/\\/g, "/");
  const urlParams = new URLSearchParams(window.location.search);
  const currentSearchQuery = urlParams.get("q") || "";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const isActive = (folder) =>
    normalizedUrl.includes(`/pages/${folder}/`) ? "active" : "";

  const isSeputarActive = [
    "/pages/kpr/",
    "/pages/edukasi/",
    "/pages/agen/",
    "/pages/layanan/",
    "/pages/kerja-sama/"
  ].some((subPath) => normalizedUrl.includes(subPath))
    ? "active"
    : "";

  const roleLabel =
    user?.role === "pengembang"
      ? "🏢 Penjual / Pengembang"
      : "🏠 Pembeli / Penyewa";
  const roleClass = user?.role === "pengembang" ? "pengembang" : "pembeli";

  headerMount.innerHTML = `
    <header class="hs-navbar">
      <div class="hs-nav-container">
        <!-- Brand Logo -->
        <a href="../../pages/beranda/index.html" class="hs-brand" title="HuniScope AI — huniscope.id">
          <span>🌐 HuniScope AI</span>
          <span class="hs-brand-badge">BETA</span>
        </a>

        <!-- Menu Utama -->
        <ul class="hs-nav-menu">
          <li>
            <a href="../../pages/beranda/index.html" class="hs-nav-link ${isActive("beranda")}">
              Beranda
            </a>
          </li>
          <li>
            <a href="../../pages/properti/index.html" class="hs-nav-link ${isActive("properti")}">
              Properti
            </a>
          </li>
          <li>
            <a href="../../pages/inspeksi-lahan/index.html" class="hs-nav-link ${isActive("inspeksi-lahan")}">
              Inspeksi Lahan
            </a>
          </li>
          <li class="hs-dropdown" id="hs-seputar-dropdown">
            <button type="button" class="hs-nav-link ${isSeputarActive}" id="hs-seputar-btn" aria-expanded="false">
              Seputar Properti ▾
            </button>
            <div class="hs-dropdown-menu" role="menu">
              <a href="../../pages/kpr/index.html" class="hs-dropdown-item">
                Informasi KPR
                <small>Simulasi cicilan &amp; jalur KPR Bank BTN</small>
              </a>
              <a href="../../pages/edukasi/index.html" class="hs-dropdown-item">
                Edukasi Properti
                <small>Artikel riset banjir, iklim mikro &amp; tata ruang</small>
              </a>
              <a href="../../pages/agen/index.html" class="hs-dropdown-item">
                Agen Properti
                <small>Direktori agen &amp; pengembang terverifikasi</small>
              </a>
              <a href="../../pages/layanan/index.html" class="hs-dropdown-item">
                Daftar Layanan
                <small>Inspeksi lahan &amp; ekstrak Huniscope Fingerprint</small>
              </a>
              <a href="../../pages/kerja-sama/index.html" class="hs-dropdown-item">
                Ketentuan Kerja Sama
                <small>Panduan &amp; syarat pasang iklan pengembang</small>
              </a>
            </div>
          </li>
          <li>
            <a href="../../pages/tentang/index.html" class="hs-nav-link ${isActive("tentang")}">
              Tentang
            </a>
          </li>
        </ul>

        <!-- Searchbar Global -->
        <form class="hs-nav-search" id="hs-header-search-form" role="search">
          <input
            type="text"
            id="hs-header-search-input"
            placeholder="Cari kecamatan, rumah, kos..."
            value="${escapeHtml(currentSearchQuery)}"
            aria-label="Cari properti"
          />
          <button type="submit" title="Cari Properti">🔍</button>
        </form>

        <!-- Status Role & Tombol Login/Logout -->
        <div class="hs-nav-auth">
          ${
            user
              ? `
                <span class="hs-role-pill ${roleClass}" title="Login sebagai ${escapeHtml(user.nama)}">
                  ${roleLabel}
                </span>
                <a href="../../pages/login/index.html" class="hs-btn-login" title="Ganti Role atau Akun">
                  Ganti Akun
                </a>
                <button type="button" class="hs-btn-logout" id="hs-logout-btn" title="Keluar Sesi">
                  Keluar
                </button>
              `
              : `<a href="../../pages/login/index.html" class="hs-btn-login">Login / Daftar</a>`
          }
        </div>
      </div>
    </header>
  `;

  // Handler Searchbar Global -> arahkan ke Katalog Properti dengan query pencarian
  const searchForm = document.getElementById("hs-header-search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = document.getElementById("hs-header-search-input")?.value.trim() || "";
      window.location.href = `../../pages/properti/index.html?q=${encodeURIComponent(q)}`;
    });
  }

  // Handler Dropdown Seputar Properti (mendukung klik di mobile/tablet)
  const dropBtn = document.getElementById("hs-seputar-btn");
  const dropParent = document.getElementById("hs-seputar-dropdown");
  if (dropBtn && dropParent) {
    dropBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = dropParent.classList.toggle("open");
      dropBtn.setAttribute("aria-expanded", String(isOpen));
    });
    document.addEventListener("click", () => {
      dropParent.classList.remove("open");
      dropBtn.setAttribute("aria-expanded", "false");
    });
  }

  // Handler Logout
  const logoutBtn = document.getElementById("hs-logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      window.HuniAuth?.logout();
    });
  }
})();
