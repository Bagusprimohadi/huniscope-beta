/* ==========================================================================
   HUNISCOPE AI — ISOLATED ABOUT BRAND, 11 SPATIAL MODULES & CONTACT LOGIC
   Connects to: Admin HuniScope AI WA (08119944511) & KPR Lead WA (082268118842)
   ========================================================================== */

(() => {
  const ADMIN_WA = window.HUNISCOPE_CONFIG?.ADMIN_WA || "628119944511";

  // Arsitektur Lengkap 4 Pilar Kategori & 11 Modul Spasial HuniScope AI
  const SPATIAL_MODULES = [
    // PILAR 1: AMAN & LEGAL
    {
      pillar: "pilar1",
      pillarCls: "p1",
      pillarLabel: "🛡️ Pilar 1: Aman & Legal",
      moduleName: "1. Legalitas Lahan Indonesia",
      datasets: "Peta RDTR / RTRW, Kawasan Konservasi & Lahan Sawah Dilindungi (LSD), serta Jalur Penting (Rel Kereta & SUTET).",
      method: "Spatial Overlay & Rule-Based Masking (penyaringan keras zona terlarang)",
      output: "Status Kelayakan Lahan (Legal & Ilegal)",
      release: "V3.0"
    },
    {
      pillar: "pilar1",
      pillarCls: "p1",
      pillarLabel: "🛡️ Pilar 1: Aman & Legal",
      moduleName: "2. Risiko Multi-Bencana (7 Ancaman)",
      datasets: "Kerentanan Gempa Bumi, Banjir, Banjir Bandang, Tanah Longsor, Erupsi Gunung Api, Likuifaksi, dan Angin Kencang.",
      method: "Model Machine Learning Klasifikasi Probabilitas Multi-Bencana",
      output: "Indeks Kerentanan Multi-Bencana (Hazard Score 0–100)",
      release: "V1.0"
    },
    {
      pillar: "pilar1",
      pillarCls: "p1",
      pillarLabel: "🛡️ Pilar 1: Aman & Legal",
      moduleName: "3. Keamanan Sosial & Lingkungan",
      datasets: "Densitas Pos/Kantor Polisi, Pos Pemadam Kebakaran, Pos/Kantor Militer TNI, serta jarak Penjara/Lapas.",
      method: "Network Proximity & Spatial Kernel Density",
      output: "Indeks Keamanan Lingkungan (Safety Score 0–100)",
      release: "V1.0"
    },

    // PILAR 2: SEHAT & NYAMAN
    {
      pillar: "pilar2",
      pillarCls: "p2",
      pillarLabel: "🌿 Pilar 2: Sehat & Nyaman",
      moduleName: "4. Kenyamanan Lingkungan",
      datasets: "Kelerengan, Densitas Hotspot, Ketenangan Cahaya Malam (VIIRS), Ruang Hijau (Sentinel-2), serta Decay Jarak TPA Sampah, Pemakaman, Kawasan Industri, Hiburan Malam & Tambang.",
      method: "Zonal & Terrain Analysis, Spatial Decay Buffer & Weighted Overlay",
      output: "Environmental Comfort Index",
      release: "V1.0"
    },
    {
      pillar: "pilar2",
      pillarCls: "p2",
      pillarLabel: "🌿 Pilar 2: Sehat & Nyaman",
      moduleName: "5. Kualitas Udara Atmosfer",
      datasets: "Indeks Kebersihan Gas NO2, SO2, CO, serta konsentrasi Aerosol dan Debu partikulat (Sentinel-5P).",
      method: "Spatio-Temporal Aggregation & Atmospheric Anomaly Indexing",
      output: "Indeks Kebersihan Kualitas Udara",
      release: "V1.0"
    },
    {
      pillar: "pilar2",
      pillarCls: "p2",
      pillarLabel: "🌿 Pilar 2: Sehat & Nyaman",
      moduleName: "6. Kualitas Air Bersih",
      datasets: "Indeks Bebas Intrusi Air Laut, Densitas Utilitas Instalasi Air Bersih (PDAM), dan Indeks Potensi Air Tanah Akuifer.",
      method: "Hydrogeological Classification & Coastal Proximity Modeling",
      output: "Indeks Kualitas Air Bersih",
      release: "V1.0"
    },
    {
      pillar: "pilar2",
      pillarCls: "p2",
      pillarLabel: "🌿 Pilar 2: Sehat & Nyaman",
      moduleName: "7. Kenyamanan Mikro-Iklim",
      datasets: "Indeks Jumlah Hari Hujan, Tutupan Awan (jemur), Kenyamanan Termal (Apparent Heat Index), serta Keterpaparan UV & Radiasi Matahari.",
      method: "Temporal Climatology & Biometeorological Index Modelling",
      output: "Indeks Kenyamanan Mikro-Iklim",
      release: "V1.0"
    },

    // PILAR 3: KONEKTIVITAS
    {
      pillar: "pilar3",
      pillarCls: "p3",
      pillarLabel: "🚉 Pilar 3: Konektivitas",
      moduleName: "8. Aksesibilitas & Transportasi",
      datasets: "Simpul Transit Utama (Terminal, Stasiun, Bandara, Pelabuhan), Transit Lokal (Halte/Pangkalan), SPBU/EV Charging, Bengkel, serta Pusat Kerja & Perkantoran.",
      method: "Euclidean Distance Decay & Kernel Density Estimation (KDE)",
      output: "Indeks Konektivitas & Mobilitas (Mobility Score)",
      release: "V1.0"
    },
    {
      pillar: "pilar3",
      pillarCls: "p3",
      pillarLabel: "🚉 Pilar 3: Konektivitas",
      moduleName: "9. Layanan Dasar & Fasilitas Publik",
      datasets: "Pendidikan Dasar–Menengah (TK/PAUD, SD, SMP, SMA/SMK), Perguruan Tinggi/Perpustakaan, Rumah Sakit & IGD, Puskesmas/Apotek, Fasilitas Sosial & Tempat Ibadah.",
      method: "Multi-Radius KDE & Distance Decay Modeling",
      output: "Indeks Kecukupan Layanan Publik (Public Service Score)",
      release: "V1.0"
    },
    {
      pillar: "pilar3",
      pillarCls: "p3",
      pillarLabel: "🚉 Pilar 3: Konektivitas",
      moduleName: "10. Layanan Ekonomi-Sosial Lanjutan",
      datasets: "Pasar/Supermarket & Minimarket, Jasa Harian & Ekspedisi, Restoran & Cafe/Ruang Ketiga, serta Sarana Olahraga, Taman/RTH Komunitas, Mall, Wisata & Hotel.",
      method: "Kernel Density Estimation (KDE) & Focal Diversity Indexing",
      output: "Indeks Vitalitas Ekonomi & Sosial",
      release: "V1.0"
    },

    // PILAR 4: CERDAS INVESTASI
    {
      pillar: "pilar4",
      pillarCls: "p4",
      pillarLabel: "📈 Pilar 4: Cerdas Investasi",
      moduleName: "11. Pertumbuhan Urban & Valuasi Lahan (2030–2100)",
      datasets: "Simulasi Ekspansi Tutupan Lahan (CA-ANN 2030–2100), Dinamika Kepadatan Urban & RTH, Proyeksi Bahaya Hidrometeorologi (CMIP6 Rx5day × LULC), dan 8 Layer Raster Valuasi Tanah.",
      method: "CA-ANN Land-Use Simulation, CMIP6 Climate-Hazard Coupling & Spatial Hedonic ML (LightGBM)",
      output: "Estimasi Nilai Lahan (Rp/m²) & Climate-Adjusted Investment Score (0–100)",
      release: "V1.0"
    }
  ];

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildAdminWaLink(message) {
    if (window.HUNISCOPE_CONFIG?.buildWaUrl) {
      return window.HUNISCOPE_CONFIG.buildWaUrl(message);
    }
    return `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`;
  }

  /* ========================================================================
     1. RENDER TABEL 4 PILAR & 11 MODUL SPASIAL + FILTER TAB
     ======================================================================== */
  function renderModulesTable(filterPillar = "all") {
    const tbody = document.getElementById("hs-modules-tbody");
    if (!tbody) return;

    const list =
      filterPillar === "all"
        ? SPATIAL_MODULES
        : SPATIAL_MODULES.filter((m) => m.pillar === filterPillar);

    tbody.innerHTML = list
      .map(
        (m) => `
          <tr>
            <td><span class="hs-pillar-pill ${m.pillarCls}">${escapeHtml(m.pillarLabel)}</span></td>
            <td><strong>${escapeHtml(m.moduleName)}</strong></td>
            <td>${escapeHtml(m.datasets)}</td>
            <td>${escapeHtml(m.method)}</td>
            <td>
              <div><strong>${escapeHtml(m.output)}</strong></div>
              <span class="hs-rel-badge ${m.release === "V1.0" ? "v1" : ""}">Integrasi: ${escapeHtml(m.release)}</span>
            </td>
          </tr>
        `
      )
      .join("");
  }

  function initPillarFilterTabs() {
    const tabs = Array.from(document.querySelectorAll("#hs-pillar-filter-tabs .hs-p-tab"));
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const pillar = tab.dataset.pillar || "all";
        tabs.forEach((t) => t.classList.toggle("active", t === tab));
        renderModulesTable(pillar);
      });
    });
  }

  /* ========================================================================
     2. TOMBOL SALIN KONTAK & FORMULIR PESAN LANGSUNG KE ADMIN
     ======================================================================== */
  function initContactActions() {
    const toastEl = document.getElementById("hs-copy-toast");

    document.querySelectorAll(".hs-btn-copy").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const numberToCopy = btn.dataset.copy || "08119944511";
        try {
          await navigator.clipboard.writeText(numberToCopy);
        } catch (e) {
          // Fallback diam jika clipboard dibatasi
        }
        if (toastEl) {
          toastEl.textContent = `✅ Nomor ${numberToCopy} berhasil disalin ke clipboard!`;
          toastEl.hidden = false;
          setTimeout(() => {
            toastEl.hidden = true;
          }, 3000);
        }
      });
    });

    const user = window.HuniAuth?.getUser ? window.HuniAuth.getUser() : null;
    const nameInput = document.getElementById("hs-cf-name");
    if (nameInput && user?.nama) {
      nameInput.value = user.nama;
    }

    const form = document.getElementById("hs-about-contact-form");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();

      const senderName = document.getElementById("hs-cf-name")?.value.trim() || "-";
      const topic = document.getElementById("hs-cf-topic")?.value || "-";
      const region = document.getElementById("hs-cf-region")?.value.trim() || "-";
      const messageBody = document.getElementById("hs-cf-message")?.value.trim() || "-";

      const waMessage =
        `Halo Tim HuniScope AI (huniscope.id), saya menghubungi melalui halaman Tentang & Kontak:\n` +
        `• Nama / Instansi: ${senderName}\n` +
        `• Topik Kebutuhan: ${topic}\n` +
        `• Wilayah / Kota Minat: ${region}\n` +
        `• Pesan: ${messageBody}`;

      window.open(buildAdminWaLink(waMessage), "_blank", "noopener,noreferrer");
    });
  }

  /* ========================================================================
     3. BOOTSTRAP HALAMAN TENTANG HUNISCOPE AI
     ======================================================================== */
  function bootstrapAboutPage() {
    renderModulesTable("all");
    initPillarFilterTabs();
    initContactActions();
  }

  bootstrapAboutPage();
})();
