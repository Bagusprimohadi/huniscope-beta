/* ==========================================================================
   HUNISCOPE AI — ISOLATED SERVICES, PRICING & SEMI-AUTO CHECKOUT LOGIC
   Connects to: shared/data/pricelist.json & Admin WA Checkout (08119944511)
   ========================================================================== */

(() => {
  const PRICELIST_URL =
    window.HUNISCOPE_CONFIG?.PRICELIST_JSON_PATH || "../../shared/data/pricelist.json";
  const ADMIN_WA = window.HUNISCOPE_CONFIG?.ADMIN_WA || "628119944511";

  // Definisi Lengkap Layanan & Monetisasi Fase Web Statis HuniScope AI
  const SERVICE_CATALOG = {
    iklan: [
      {
        id: "iklan-perorangan",
        target: "Pemilik Kosan & Aset Pribadi",
        title: "Iklan Perorangan",
        popular: true,
        variants: [
          {
            key: "dasar",
            tabLabel: "Paket Dasar",
            priceLabel: "Rp 25.000",
            unitLabel: "/ aset (Promo Peluncuran: GRATIS Rp 0!)",
            promoNote: "🎉 Promo Peluncuran: Gratis Biaya Iklan Dasar",
            desc: "Tayang di marketplace HuniScope AI lengkap dengan dataset skor Huniscope Fingerprint otomatis (tanpa berkas cetak Marketing Kit).",
            features: [
              "✅ Tayang di katalog marketplace HuniScope AI",
              "✅ Otomatis dapat skor Huniscope Fingerprint",
              "✅ Perlindungan privasi 1 Sel Heksagon H3",
              "➖ Tanpa file cetak Marketing Kit"
            ],
            needCoord: true
          },
          {
            key: "ulti",
            tabLabel: "Paket Ulti (+Kit)",
            priceLabel: "Rp 49.000",
            unitLabel: "/ aset",
            promoNote: "🔥 Terlaris untuk Pemilik Aset Pribadi",
            desc: "Seluruh fasilitas Paket Dasar ditambah paket cetak Huniscope Marketing Kit untuk dibagikan ke calon pembeli/penyewa.",
            features: [
              "✅ Semua fasilitas Iklan Paket Dasar",
              "✅ Kartu Verifikasi Huniscope Fingerprint (PNG/PDF)",
              "✅ Poster spesifikasi & peta H3 siap share WA/IG",
              "✅ Prioritas moderasi & tayang cepat"
            ],
            needCoord: true
          }
        ]
      },
      {
        id: "iklan-agen-bronze",
        target: "Perusahaan Properti / Agen",
        title: "Iklan Agen — Bronze",
        popular: false,
        variants: [
          {
            key: "dasar",
            tabLabel: "Dasar (1 Proyek)",
            priceLabel: "Rp 150.000",
            unitLabel: "/ 1 Proyek",
            promoNote: "",
            desc: "Penayangan 1 proyek properti terkurasi lengkap dengan 16 indikator spasial & Huniscope Routing tanpa berkas Marketing Kit.",
            features: [
              "✅ Tayang 1 proyek kluster / komersial",
              "✅ Analisis 16 indikator lingkungan & rute",
              "✅ Tombol lead WA langsung ke agen/developer",
              "➖ Tanpa paket cetak Marketing Kit"
            ],
            needCoord: true
          },
          {
            key: "ulti",
            tabLabel: "Ulti (1 Proyek)",
            priceLabel: "Rp 249.000",
            unitLabel: "/ 1 Proyek",
            promoNote: "✨ Lengkap dengan Marketing Kit",
            desc: "Penayangan 1 proyek properti + paket cetak peta resolusi tinggi dan kartu verifikasi berlogo proyek Anda.",
            features: [
              "✅ Semua fitur Iklan Agen Bronze Dasar",
              "✅ Peta cetak resolusi tinggi (PDF/PNG)",
              "✅ Kartu verifikasi berlogo proyek",
              "✅ Siap pakai untuk brosur & presentasi"
            ],
            needCoord: true
          }
        ]
      },
      {
        id: "iklan-agen-silver",
        target: "Perusahaan Properti / Agen",
        title: "Iklan Agen — Silver",
        popular: true,
        variants: [
          {
            key: "dasar",
            tabLabel: "Dasar (1 Bulan)",
            priceLabel: "Rp 1.250.000",
            unitLabel: "/ 1 Bulan",
            promoNote: "",
            desc: "Paket langganan bulanan untuk agensi & pengembang aktif memasarkan multi-unit selama 30 hari penuh.",
            features: [
              "✅ Kuota tayang multi-unit selama 1 bulan",
              "✅ Lencana Mitra Pengembang Terverifikasi",
              "✅ Integrasi Simulasi KPR Bank BTN",
              "➖ Tanpa paket cetak Marketing Kit"
            ],
            needCoord: true
          },
          {
            key: "ulti",
            tabLabel: "Ulti (1 Bulan)",
            priceLabel: "Rp 1.750.000",
            unitLabel: "/ 1 Bulan",
            promoNote: "🚀 Rekomendasi Developer Aktif",
            desc: "Paket bulanan penuh dengan dukungan Huniscope Marketing Kit untuk seluruh proyek yang dipasarkan.",
            features: [
              "✅ Semua fitur Iklan Agen Silver Dasar",
              "✅ Huniscope Marketing Kit tiap proyek",
              "✅ Slot sorotan di halaman Beranda",
              "✅ Laporan rekap minat & lead bulanan"
            ],
            needCoord: true
          }
        ]
      },
      {
        id: "iklan-agen-gold",
        target: "Developer & Kantor Agen Besar",
        title: "Iklan Agen — Gold",
        popular: false,
        variants: [
          {
            key: "dasar",
            tabLabel: "Dasar (1 Tahun)",
            priceLabel: "Rp 6.500.000",
            unitLabel: "/ 1 Tahun",
            promoNote: "💎 Hemat > 55% vs Paket Bulanan",
            desc: "Kemitraan penayangan tahunan penuh bagi pengembang kawasan dan kantor agen properti.",
            features: [
              "✅ Tayang portofolio proyek selama 1 tahun",
              "✅ Halaman profil resmi di Direktori Mitra",
              "✅ Integrasi penuh KPR Bank BTN",
              "➖ Tanpa paket cetak Marketing Kit"
            ],
            needCoord: true
          },
          {
            key: "ulti",
            tabLabel: "Ulti (1 Tahun)",
            priceLabel: "Rp 12.000.000",
            unitLabel: "/ 1 Tahun",
            promoNote: "👑 Paket Korporasi Lengkap",
            desc: "Solusi pemasaran tahunan komprehensif dengan Spatial Marketing Kit penuh untuk meningkatkan konversi penjualan proyek.",
            features: [
              "✅ Semua fitur Iklan Agen Gold Dasar",
              "✅ Spatial Marketing Kit penuh sepanjang tahun",
              "✅ Prioritas eksposur di katalog & Price Analyzer",
              "✅ Pendampingan khusus admin HuniScope AI"
            ],
            needCoord: true
          }
        ]
      }
    ],

    dataset: [
      {
        id: "spatial-marketing-kit",
        target: "Developer & Agen (Koordinat Ada)",
        title: "Spatial Marketing Kit",
        popular: true,
        variants: [
          {
            key: "starter",
            tabLabel: "Starter (1 Proyek)",
            priceLabel: "Rp 249.000",
            unitLabel: "/ 1 Proyek",
            promoNote: "🎁 Bonus Tayang di Marketplace!",
            desc: "Beli paket peta cetak resolusi tinggi (PDF/PNG) + kartu verifikasi Huniscope Fingerprint berlogo proyek untuk brosur, IG & presentasi.",
            features: [
              "✅ Peta cetak spasial resolusi tinggi (PDF/PNG)",
              "✅ Kartu verifikasi Fingerprint berlogo proyek",
              "✅ Materi visual siap unggah IG & brosur",
              "✅ BONUS: Tayang gratis di marketplace"
            ],
            needCoord: true
          },
          {
            key: "growth",
            tabLabel: "Growth (3 Proyek + Boost)",
            priceLabel: "Rp 599.000",
            unitLabel: "/ 3 Proyek",
            promoNote: "🔥 Hemat Rp 148rb + Slot Boost",
            desc: "Paket 3 proyek sekaligus lengkap dengan materi cetak spasial dan penempatan sorotan (Boost) di katalog HuniScope AI.",
            features: [
              "✅ Spatial Marketing Kit untuk 3 proyek",
              "✅ Kartu verifikasi berlogo proyek masing-masing",
              "✅ BONUS: Tayang 3 proyek + label Prioritas",
              "✅ Revisi tata letak logo 1x gratis"
            ],
            needCoord: true
          }
        ]
      },
      {
        id: "cek-huni-report",
        target: "Pencari Rumah & Investor (Koordinat Ada)",
        title: "Cek Huni (Pay-per-Report)",
        popular: true,
        variants: [
          {
            key: "reguler",
            tabLabel: "Reguler (1 Lokasi)",
            priceLabel: "Rp 49.000",
            unitLabel: "/ 1 Lokasi (Pilar 1–3)",
            promoNote: "⏱️ Laporan PDF Terbit dalam 1 Jam",
            desc: "Punya incaran di luar HuniScope? Kirim titik Google Maps untuk uji 7 risiko bencana, iklim mikro & akses fasilitas (Pilar 1–3).",
            features: [
              "✅ Audit 1 titik koordinat pilihan Anda",
              "✅ Analisis 7 risiko bencana & elevasi banjir",
              "✅ Evaluasi iklim mikro, udara & rute fasilitas",
              "✅ Laporan PDF dikirim via WA dalam 1 jam"
            ],
            needCoord: true
          },
          {
            key: "pro",
            tabLabel: "Pro (3 Lokasi)",
            priceLabel: "Rp 99.000",
            unitLabel: "/ Bandingkan 3 Lokasi",
            promoNote: "⚖️ Perbandingan Head-to-Head",
            desc: "Bandingkan 3 kandidat rumah atau tanah secara head-to-head sebelum Anda memutuskan membayar DP.",
            features: [
              "✅ Audit & komparasi 3 titik Google Maps",
              "✅ Matriks perbandingan skor Pilar 1–3",
              "✅ Rekomendasi lokasi paling aman & strategis",
              "✅ Laporan PDF komparatif dalam 1 jam"
            ],
            needCoord: true
          },
          {
            key: "platinum",
            tabLabel: "Platinum (Pilar 1–4)",
            priceLabel: "Rp 499.000",
            unitLabel: "/ Audit Lahan & 2100",
            promoNote: "🛰️ Lengkap hingga Proyeksi 2100",
            desc: "Komparasi 3 lokasi (Cek Huni Pro) ditambah audit kesesuaian lahan & proyeksi nilai serta ketahanan iklim CMIP6 hingga 2100.",
            features: [
              "✅ Semua fitur Cek Huni Pro (3 Lokasi)",
              "✅ Audit kesesuaian tata ruang & lahan",
              "✅ Proyeksi apresiasi harga 2030–2100 (Pilar 4)",
              "✅ Konsultasi hasil riset dengan tim spasial"
            ],
            needCoord: true
          }
        ]
      },
      {
        id: "propdev-webgis",
        target: "Developer & Investor (Mode Survei Lahan)",
        title: "Property Developer (Full WebGIS)",
        popular: false,
        variants: [
          {
            key: "bronze",
            tabLabel: "Bronze (7 Hari)",
            priceLabel: "Rp 499.000",
            unitLabel: "/ Akses 7 Hari",
            promoNote: "🗺️ Buka Kunci Pilar 1–4",
            desc: "Akses penuh WebGIS Inspeksi Lahan untuk menyaring kawasan potensial tanpa perlu koordinat awal.",
            features: [
              "✅ Buka penuh data Pilar 1–4 di WebGIS",
              "✅ Overlay zona banjir, iklim & RTRW",
              "✅ Valuasi & proyeksi lahan 2030–2100",
              "✅ Fitur cetak peta otomatis di Inspeksi Lahan"
            ],
            needCoord: false
          },
          {
            key: "silver",
            tabLabel: "Silver (30 Hari)",
            priceLabel: "Rp 1.250.000",
            unitLabel: "/ Akses 30 Hari",
            promoNote: "⭐ Paling Banyak Dipilih Tim Akuisisi",
            desc: "Akses penuh 1 bulan untuk tim ekspansi pengembang melakukan riset tapak dan kelayakan investasi kawasan.",
            features: [
              "✅ Semua fitur Full WebGIS Pilar 1–4 (30 hari)",
              "✅ Cetak peta analisis tanpa batas kuota",
              "✅ Akses matriks kelas harga per kecamatan",
              "✅ Dukungan teknis prioritas via WhatsApp"
            ],
            needCoord: false
          },
          {
            key: "gold",
            tabLabel: "Gold (Semester)",
            priceLabel: "Rp 4.999.000",
            unitLabel: "/ Akses 6 Bulan",
            promoNote: "🏢 Efisiensi Maksimal Tim Riset",
            desc: "Lisensi 1 semester penuh bagi perusahaan pengembang & konsultan investasi untuk akuisisi lahan berkelanjutan.",
            features: [
              "✅ Semua fitur Full WebGIS Pilar 1–4 (6 bulan)",
              "✅ Cetak laporan & peta lahan tanpa batas",
              "✅ Konsultasi pendalaman data wilayah",
              "✅ Diskon 20% untuk Spatial Marketing Kit"
            ],
            needCoord: false
          }
        ]
      }
    ]
  };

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
     1. RENDER KARTU LAYANAN DENGAN SWITCHER VARIAN INTERAKTIF
     ======================================================================== */
  function createServiceCardElement(pkg) {
    const card = document.createElement("article");
    card.className = `hs-pkg-card ${pkg.popular ? "popular" : ""}`;

    let activeIdx = 0;

    function renderInner() {
      const v = pkg.variants[activeIdx] || pkg.variants[0];

      const switcherHtml =
        pkg.variants.length > 1
          ? `
            <div class="hs-variant-switcher">
              ${pkg.variants
                .map(
                  (item, idx) => `
                    <button
                      type="button"
                      class="hs-var-btn ${idx === activeIdx ? "active" : ""}"
                      data-var-idx="${idx}"
                    >
                      ${escapeHtml(item.tabLabel)}
                    </button>
                  `
                )
                .join("")}
            </div>
          `
          : "";

      const promoHtml = v.promoNote
        ? `<span class="hs-pkg-promo-note">${escapeHtml(v.promoNote)}</span>`
        : "";

      const featuresHtml = v.features
        .map((f) => `<li>${escapeHtml(f)}</li>`)
        .join("");

      card.innerHTML = `
        <span class="hs-pkg-target">${escapeHtml(pkg.target)}</span>
        <h4 class="hs-pkg-title">${escapeHtml(pkg.title)}</h4>
        ${switcherHtml}
        <div class="hs-pkg-price-box">
          <div class="hs-pkg-price">${escapeHtml(v.priceLabel)}</div>
          <div class="hs-pkg-unit">${escapeHtml(v.unitLabel)}</div>
          ${promoHtml}
        </div>
        <p class="hs-pkg-desc">${escapeHtml(v.desc)}</p>
        <ul class="hs-pkg-features">
          ${featuresHtml}
        </ul>
        <button type="button" class="hs-btn-select-pkg">
          Pilih Paket Ini &rarr;
        </button>
      `;

      // Bind variant tabs
      card.querySelectorAll(".hs-var-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeIdx = Number(btn.dataset.varIdx || 0);
          renderInner();
        });
      });

      // Bind pilih paket -> isi formulir checkout
      card.querySelector(".hs-btn-select-pkg")?.addEventListener("click", () => {
        selectPackageIntoCheckout(
          pkg.title,
          `${v.tabLabel} — ${v.priceLabel} ${v.unitLabel}`,
          v.needCoord
        );
      });
    }

    renderInner();
    return card;
  }

  function renderAllServiceCards() {
    const gridIklan = document.getElementById("hs-grid-iklan");
    const gridDataset = document.getElementById("hs-grid-dataset");

    if (gridIklan) {
      gridIklan.innerHTML = "";
      SERVICE_CATALOG.iklan.forEach((pkg) => {
        gridIklan.appendChild(createServiceCardElement(pkg));
      });
    }

    if (gridDataset) {
      gridDataset.innerHTML = "";
      SERVICE_CATALOG.dataset.forEach((pkg) => {
        gridDataset.appendChild(createServiceCardElement(pkg));
      });
    }
  }

  /* ========================================================================
     2. SINKRONISASI KE FORMULIR CHECKOUT & TOMBOL CEK LOKASI LUAR HUNISCOPE
     ======================================================================== */
  function selectPackageIntoCheckout(serviceTitle, variantSummary, needCoord = true) {
    const serviceInput = document.getElementById("hs-order-service");
    const variantInput = document.getElementById("hs-order-variant");
    const coordWrap = document.getElementById("hs-coord-field-wrap");
    const coordInput = document.getElementById("hs-order-coord");
    const paymentSelect = document.getElementById("hs-order-payment");
    const checkoutSection = document.getElementById("hs-checkout-section");

    if (serviceInput) serviceInput.value = serviceTitle;
    if (variantInput) variantInput.value = variantSummary;

    if (coordWrap) {
      coordWrap.hidden = !needCoord;
    }

    if (paymentSelect && variantSummary.toLowerCase().includes("gratis")) {
      paymentSelect.value = "Klaim Promo Peluncuran Gratis (Rp 0)";
    } else if (
      paymentSelect &&
      paymentSelect.value === "Klaim Promo Peluncuran Gratis (Rp 0)"
    ) {
      paymentSelect.value = "QRIS Instan HuniScope AI";
    }

    checkoutSection?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (needCoord && coordInput) {
      setTimeout(() => coordInput.focus(), 450);
    }
  }

  function initTabsAndQuickButtons() {
    // Tab Filter Kategori
    const tabBtns = Array.from(document.querySelectorAll("#hs-layanan-tabs .hs-tab-btn"));
    const groups = Array.from(document.querySelectorAll(".hs-service-group"));

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetCat = btn.dataset.cat || "all";
        tabBtns.forEach((b) => b.classList.toggle("active", b === btn));

        groups.forEach((grp) => {
          const grpCat = grp.dataset.group;
          grp.hidden = targetCat !== "all" && grpCat !== targetCat;
        });
      });
    });

    // Tombol Hero: "Sudah Punya Incaran di Luar HuniScope? Cek Lokasi di Sini"
    document.getElementById("hs-btn-cek-luar")?.addEventListener("click", () => {
      selectPackageIntoCheckout(
        "Cek Huni (Pay-per-Report)",
        "Reguler (1 Lokasi) — Rp 49.000 / 1 Lokasi (Pilar 1–3)",
        true
      );
    });

    // Tombol B2B Card
    document.querySelectorAll(".hs-b2b-actions .hs-btn-select-pkg").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectPackageIntoCheckout(
          btn.dataset.service || "Kemitraan B2B Lead KPR Bank BTN",
          btn.dataset.variant || "Skema Komisi / Co-Marketing Pilot",
          false
        );
      });
    });
  }

  /* ========================================================================
     3. SUBMIT FORMULIR CHECKOUT KE WHATSAPP ADMIN HUNISCOPE AI
     ======================================================================== */
  function initOrderForm() {
    const user = window.HuniAuth?.getUser ? window.HuniAuth.getUser() : null;
    const nameInput = document.getElementById("hs-order-name");
    if (nameInput && user?.nama) {
      nameInput.value = user.nama;
    }

    const form = document.getElementById("hs-service-order-form");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();

      const serviceName = document.getElementById("hs-order-service")?.value || "-";
      const variantName = document.getElementById("hs-order-variant")?.value || "-";
      const buyerName = document.getElementById("hs-order-name")?.value.trim() || "-";
      const buyerWa = document.getElementById("hs-order-wa")?.value.trim() || "-";
      const coordVal = document.getElementById("hs-order-coord")?.value.trim() || "Tidak dilampirkan / Mode Survei";
      const paymentMethod = document.getElementById("hs-order-payment")?.value || "-";
      const noteVal = document.getElementById("hs-order-note")?.value.trim() || "-";

      const waMessage =
        `Halo Admin HuniScope AI (huniscope.id), saya ingin melakukan PEMESANAN LAYANAN:\n` +
        `• Layanan: ${serviceName}\n` +
        `• Paket & Harga: ${variantName}\n` +
        `• Nama / Perusahaan: ${buyerName}\n` +
        `• No. WhatsApp Pemesan: ${buyerWa}\n` +
        `• Titik Google Maps / Lokasi: ${coordVal}\n` +
        `• Metode Pembayaran: ${paymentMethod}\n` +
        `• Catatan: ${noteVal}\n` +
        `Mohon dikirimkan instruksi pembayaran / link checkout untuk aktivasi layanan. Terima kasih.`;

      window.open(buildAdminWaLink(waMessage), "_blank", "noopener,noreferrer");
    });
  }

  /* ========================================================================
     4. BOOTSTRAP HALAMAN LAYANAN
     ======================================================================== */
  async function bootstrapLayananPage() {
    // Sinkronisasi ringan dengan pricelist.json apabila tersedia
    try {
      const res = await fetch(PRICELIST_URL);
      if (res.ok) {
        await res.json();
      }
    } catch (err) {
      // Tetap gunakan katalog lengkap bawaan bila offline
    }

    renderAllServiceCards();
    initTabsAndQuickButtons();
    initOrderForm();
  }

  bootstrapLayananPage();
})();
