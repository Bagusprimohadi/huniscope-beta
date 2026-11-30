/* ==========================================================================
   HUNISCOPE AI — ISOLATED BERANDA PAGE LOGIC
   Connects to: listings.json, pricelist.json, testimoni.json & Leaflet OSM
   ========================================================================== */

(() => {
  const LISTINGS_URL = window.HUNISCOPE_CONFIG?.LISTINGS_JSON_PATH || "../../shared/data/listings.json";
  const PRICELIST_URL = "../../shared/data/pricelist.json";
  const TESTIMONI_URL = "../../shared/data/testimoni.json";

  const ALL_PROVINCES = [
    "Aceh", "Sumatera Utara", "Sumatera Barat", "Riau", "Kepulauan Riau",
    "Jambi", "Sumatera Selatan", "Kepulauan Bangka Belitung", "Bengkulu", "Lampung",
    "DKI Jakarta", "Jawa Barat", "Banten", "Jawa Tengah", "DI Yogyakarta", "Jawa Timur",
    "Bali", "Nusa Tenggara Barat", "Nusa Tenggara Timur",
    "Kalimantan Barat", "Kalimantan Tengah", "Kalimantan Selatan", "Kalimantan Timur", "Kalimantan Utara",
    "Sulawesi Utara", "Gorontalo", "Sulawesi Tengah", "Sulawesi Barat", "Sulawesi Selatan", "Sulawesi Tenggara",
    "Maluku", "Maluku Utara", "Papua", "Papua Barat", "Papua Selatan", "Papua Tengah", "Papua Pegunungan", "Papua Barat Daya"
  ];

  let allListings = [];
  let webgisMap = null;
  let kecamatanLayers = {};

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatRupiahRingkas(num) {
    const val = Number(num) || 0;
    if (val >= 1_000_000_000) {
      return `Rp ${(val / 1_000_000_000).toFixed(2).replace(/\.00$/, "").replace(".", ",")} M`;
    }
    if (val >= 1_000_000) {
      return `Rp ${(val / 1_000_000).toFixed(1).replace(/\.0$/, "").replace(".", ",")} Jt`;
    }
    if (val >= 1_000) {
      return `Rp ${Math.round(val / 1_000)} Rb`;
    }
    return `Rp ${val.toLocaleString("id-ID")}`;
  }

  function normalizeCategoryKey(tipeProperti) {
    const raw = String(tipeProperti || "").toLowerCase();
    if (raw.includes("rumah")) return "rumah";
    if (raw.includes("lahan") || raw.includes("tanah")) return "lahan";
    if (raw.includes("ruko")) return "ruko";
    if (raw.includes("kos")) return "kos";
    if (raw.includes("apartemen")) return "apartemen";
    if (raw.includes("gudang")) return "gudang";
    return "lainnya";
  }

  /* ========================================================================
     1. BANNER PROMOSI SLIDER (ALA RUMAH123)
     ======================================================================== */
  function initHeroSlider() {
    const slides = Array.from(document.querySelectorAll(".hs-banner-slide"));
    const dots = Array.from(document.querySelectorAll(".hs-dot"));
    const prevBtn = document.getElementById("hs-banner-prev");
    const nextBtn = document.getElementById("hs-banner-next");

    if (!slides.length) return;
    let currentIndex = 0;
    let autoTimer = null;

    function showSlide(idx) {
      currentIndex = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("active", i === currentIndex));
      dots.forEach((d, i) => d.classList.toggle("active", i === currentIndex));
    }

    function resetAutoSlide() {
      if (autoTimer) clearInterval(autoTimer);
      autoTimer = setInterval(() => showSlide(currentIndex + 1), 6000);
    }

    prevBtn?.addEventListener("click", () => {
      showSlide(currentIndex - 1);
      resetAutoSlide();
    });

    nextBtn?.addEventListener("click", () => {
      showSlide(currentIndex + 1);
      resetAutoSlide();
    });

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const target = Number(dot.dataset.target || 0);
        showSlide(target);
        resetAutoSlide();
      });
    });

    resetAutoSlide();
  }

  /* ========================================================================
     2. POPULATE DROPDOWN PROVINSI (38 PROVINSI INDONESIA)
     ======================================================================== */
  function populateProvinceDropdowns() {
    const selects = document.querySelectorAll(".hs-province-select");
    selects.forEach((sel) => {
      ALL_PROVINCES.forEach((prov) => {
        const opt = document.createElement("option");
        opt.value = prov;
        opt.textContent = prov;
        sel.appendChild(opt);
      });
    });
  }

  /* ========================================================================
     3. COUNTDOWN TIMER FLASH SALE 24 JAM
     ======================================================================== */
  function initFlashSaleCountdown() {
    const timerEl = document.getElementById("hs-flashsale-timer");
    if (!timerEl) return;

    const STORAGE_KEY = "huniscope_flashsale_deadline_v1";
    const DURATION_MS = 24 * 60 * 60 * 1000;

    let deadline = Number(localStorage.getItem(STORAGE_KEY) || 0);
    if (!deadline || deadline <= Date.now()) {
      deadline = Date.now() + DURATION_MS;
      localStorage.setItem(STORAGE_KEY, String(deadline));
    }

    function updateClock() {
      let remaining = deadline - Date.now();
      if (remaining <= 0) {
        deadline = Date.now() + DURATION_MS;
        localStorage.setItem(STORAGE_KEY, String(deadline));
        remaining = DURATION_MS;
      }

      const hours = Math.floor(remaining / (1000 * 60 * 60));
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

      const pad = (n) => String(n).padStart(2, "0");
      timerEl.textContent = `${pad(hours)} : ${pad(minutes)} : ${pad(seconds)}`;
    }

    updateClock();
    setInterval(updateClock, 1000);
  }

  /* ========================================================================
     4. WEBGIS TIPE A — PRICE ANALYZER KECAMATAN (BASEMAP OSM)
     ======================================================================== */
  function buildKecamatanBoundaryCoords(lat, lng) {
    // Membuat poligon simulasi SHP batas wilayah kecamatan di sekitar titik pusat
    const dLat = 0.014;
    const dLng = 0.017;
    return [
      [lat + dLat, lng - dLng * 0.6],
      [lat + dLat * 0.7, lng + dLng * 0.9],
      [lat - dLat * 0.4, lng + dLng],
      [lat - dLat, lng + dLng * 0.2],
      [lat - dLat * 0.6, lng - dLng * 0.9],
      [lat + dLat * 0.3, lng - dLng]
    ];
  }

  function derivePricelistFromListings(listings) {
    const grouped = {};

    listings.forEach((item) => {
      const kec = item.lokasi?.kecamatan || "Kecamatan";
      const kota = item.lokasi?.kabupaten_kota || "";
      const prov = item.lokasi?.provinsi || "";
      const key = `${kec}__${prov}`;

      if (!grouped[key]) {
        grouped[key] = {
          kecamatan: kec,
          kabupaten_kota: kota,
          provinsi: prov,
          lat: item.lat,
          lng: item.lng,
          items: []
        };
      }
      grouped[key].items.push(item);
    });

    return Object.values(grouped).map((g) => {
      const byType = {};
      let jualCount = 0;
      let sewaCount = 0;

      g.items.forEach((it) => {
        if (String(it.tipe_komersil).toLowerCase() === "disewa") sewaCount++;
        else jualCount++;

        const catLabel = it.tipe_properti || "Properti";
        if (!byType[catLabel]) byType[catLabel] = [];
        byType[catLabel].push(it);
      });

      const analisisProperti = Object.entries(byType).map(([jenis, arr]) => {
        const prices = arr.map((x) => Number(x.harga) || 0).sort((a, b) => a - b);
        const minP = prices[0] || 0;
        const maxP = prices[prices.length - 1] || minP;
        const step = Math.max(Math.round((maxP - minP) / 3), 1);

        const b1 = minP + step;
        const b2 = minP + step * 2;

        const c1 = arr.filter((x) => x.harga <= b1).length;
        const c2 = arr.filter((x) => x.harga > b1 && x.harga <= b2).length;
        const c3 = arr.filter((x) => x.harga > b2).length;
        const total = arr.length || 1;

        return {
          jenis_properti: jenis,
          kategori_slug: normalizeCategoryKey(jenis),
          total_unit: total,
          kelas_harga: [
            {
              kelas: "Kategori Harga 1 (Ekonomis)",
              kode_kelas: "1",
              rentang_label: `≤ ${formatRupiahRingkas(b1)}`,
              min_harga: 0,
              max_harga: b1,
              jumlah: c1,
              persentase: Math.round((c1 / total) * 100)
            },
            {
              kelas: "Kategori Harga 2 (Menengah)",
              kode_kelas: "2",
              rentang_label: `${formatRupiahRingkas(b1)} – ${formatRupiahRingkas(b2)}`,
              min_harga: b1 + 1,
              max_harga: b2,
              jumlah: c2,
              persentase: Math.round((c2 / total) * 100)
            },
            {
              kelas: "Kategori Harga 3 (Premium)",
              kode_kelas: "3",
              rentang_label: `> ${formatRupiahRingkas(b2)}`,
              min_harga: b2 + 1,
              max_harga: 999999999999,
              jumlah: c3,
              persentase: Math.max(0, 100 - Math.round((c1 / total) * 100) - Math.round((c2 / total) * 100))
            }
          ]
        };
      });

      return {
        kecamatan: g.kecamatan,
        kabupaten_kota: g.kabupaten_kota,
        provinsi: g.provinsi,
        lat: g.lat,
        lng: g.lng,
        total_properti: g.items.length,
        ringkasan: {
          dijual: jualCount,
          disewa: sewaCount
        },
        analisis_properti: analisisProperti
      };
    });
  }

  function buildPriceAnalyzerPopupHtml(kecData) {
    const summaryBadges = (kecData.analisis_properti || [])
      .map((ap) => `<span>${escapeHtml(ap.jenis_properti)}: <strong>${ap.total_unit}</strong></span>`)
      .join("");

    const blocksHtml = (kecData.analisis_properti || [])
      .map((ap) => {
        const rowsHtml = (ap.kelas_harga || [])
          .map((kh) => {
            const filterUrl = `../../pages/properti/index.html?kecamatan=${encodeURIComponent(
              kecData.kecamatan
            )}&kategori=${encodeURIComponent(
              ap.kategori_slug || normalizeCategoryKey(ap.jenis_properti)
            )}&kelas_harga=${encodeURIComponent(kh.kode_kelas || "1")}&min_harga=${encodeURIComponent(
              kh.min_harga ?? 0
            )}&max_harga=${encodeURIComponent(kh.max_harga ?? 999999999999)}`;

            return `
              <div class="hs-pa-class-row">
                <div class="hs-pa-class-info">
                  <strong>${escapeHtml(kh.kelas)} &bull; ${kh.persentase}% (${kh.jumlah} unit)</strong>
                  <span>Rentang: ${escapeHtml(kh.rentang_label)}</span>
                </div>
                <a href="${filterUrl}" class="hs-pa-detail-btn">Info Detail &rarr;</a>
              </div>
            `;
          })
          .join("");

        return `
          <div class="hs-pa-type-block">
            <div class="hs-pa-type-title">
              <span>${escapeHtml(ap.jenis_properti)}</span>
              <span>${ap.total_unit} Aset</span>
            </div>
            ${rowsHtml}
          </div>
        `;
      })
      .join("");

    return `
      <div class="hs-pa-head">
        <small>PRICE ANALYZER &bull; ${escapeHtml(kecData.provinsi)}</small>
        <h4>Kec. ${escapeHtml(kecData.kecamatan)}</h4>
        <div style="font-size:0.74rem; color:#cbd5e1;">
          Total ${kecData.total_properti} Properti (${kecData.ringkasan?.dijual ?? 0} Dijual, ${kecData.ringkasan?.disewa ?? 0} Disewa)
        </div>
        <div class="hs-pa-summary-pills">${summaryBadges}</div>
      </div>
      <div class="hs-pa-body">
        ${blocksHtml}
      </div>
    `;
  }

  async function initWebGisPriceAnalyzer() {
    const mapContainer = document.getElementById("hs-webgis-a-map");
    const statusLabel = document.getElementById("hs-pricelist-status");
    const chipsContainer = document.getElementById("hs-kecamatan-quick-chips");

    if (!mapContainer || typeof L === "undefined") return;

    // Inisialisasi Peta Leaflet dengan Basemap OpenStreetMap (menampilkan fasilitas publik)
    webgisMap = L.map("hs-webgis-a-map", {
      center: [-5.155, 119.465],
      zoom: 12,
      scrollWheelZoom: false
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors | HuniScope AI WebGIS A"
    }).addTo(webgisMap);

    let kecamatanList = [];
    try {
      const res = await fetch(PRICELIST_URL);
      if (!res.ok) throw new Error("pricelist.json belum tersedia");
      const data = await res.json();
      kecamatanList = Array.isArray(data) ? data : data.kecamatan_list || [];
    } catch (err) {
      kecamatanList = derivePricelistFromListings(allListings);
    }

    if (statusLabel) {
      statusLabel.textContent = `📊 ${kecamatanList.length} Zona Kecamatan Terpetakan`;
    }

    const boundsPoints = [];
    if (chipsContainer) chipsContainer.innerHTML = "";

    kecamatanList.forEach((kec) => {
      if (typeof kec.lat !== "number" || typeof kec.lng !== "number") return;
      boundsPoints.push([kec.lat, kec.lng]);

      // Render Poligon SHP Kecamatan
      const polyCoords = Array.isArray(kec.polygon) && kec.polygon.length
        ? kec.polygon
        : buildKecamatanBoundaryCoords(kec.lat, kec.lng);

      L.polygon(polyCoords, {
        color: "#059669",
        weight: 2,
        opacity: 0.75,
        fillColor: "#10b981",
        fillOpacity: 0.14
      }).addTo(webgisMap);

      // Render Balon Pin Kecamatan
      const balloonIcon = L.divIcon({
        className: "hs-kec-div-icon",
        html: `
          <div class="hs-kec-balloon">
            <span class="hs-kec-balloon-title">📍 ${escapeHtml(kec.kecamatan)}</span>
            <span class="hs-kec-balloon-count">${kec.total_properti} Properti</span>
          </div>
        `,
        iconSize: [130, 46],
        iconAnchor: [65, 23],
        popupAnchor: [0, -24]
      });

      const marker = L.marker([kec.lat, kec.lng], { icon: balloonIcon }).addTo(webgisMap);
      marker.bindPopup(buildPriceAnalyzerPopupHtml(kec), {
        className: "hs-pa-popup",
        maxWidth: 350
      });

      kecamatanLayers[kec.kecamatan] = { marker, lat: kec.lat, lng: kec.lng };

      // Tambahkan tombol lompat cepat kecamatan di toolbar peta
      if (chipsContainer) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "hs-kec-chip";
        chip.textContent = kec.kecamatan;
        chip.addEventListener("click", () => {
          webgisMap.flyTo([kec.lat, kec.lng], 14, { duration: 0.8 });
          setTimeout(() => marker.openPopup(), 450);
        });
        chipsContainer.appendChild(chip);
      }
    });

    // Tombol Reset View Semua Wilayah (Jakarta & Sulsel)
    if (chipsContainer && boundsPoints.length > 1) {
      const resetChip = document.createElement("button");
      resetChip.type = "button";
      resetChip.className = "hs-kec-chip";
      resetChip.style.background = "#10b981";
      resetChip.style.color = "#04151f";
      resetChip.textContent = "🌐 Semua Wilayah";
      resetChip.addEventListener("click", () => {
        webgisMap.fitBounds(boundsPoints, { padding: [45, 45] });
      });
      chipsContainer.prepend(resetChip);
    }
  }

  /* ========================================================================
     5. RENDER KARTU PROPERTI (FLASH SALE PROMO & SEGMEN PRIORITAS)
     ======================================================================== */
  function createPropertyCardHtml(item, mode = "promo") {
    const skorFp = item.huniscope_fingerprint?.skor_livability_total ?? 8.5;
    const aiPriceStatus = item.ai_market_price?.status_harga || "Harga Wajar AI";
    const kec = item.lokasi?.kecamatan || "-";
    const prov = item.lokasi?.provinsi || "-";
    const detailUrl = `../../pages/detail-properti/index.html?id=${encodeURIComponent(item.id)}`;

    const spec = item.spesifikasi || {};
    let specSummary = `${item.tipe_komersil || "Dijual"}`;
    if (spec.luas_bangunan) specSummary += ` • LB ${spec.luas_bangunan}m²`;
    else if (spec.luas_unit) specSummary += ` • ${spec.luas_unit}m²`;
    else if (spec.luas_tanah) specSummary += ` • LT ${spec.luas_tanah}m²`;
    else if (spec.ukuran_kamar) specSummary += ` • ${spec.ukuran_kamar}`;

    const leftBadge =
      mode === "promo"
        ? `<span class="hs-badge-promo">⚡ FLASH PROMO</span>`
        : `<span class="hs-badge-priority">👑 PRIORITAS</span>`;

    return `
      <article class="hs-prop-card ${mode === "priority" ? "is-priority" : ""}">
        <div class="hs-prop-thumb">
          <img
            src="${escapeHtml(item.gambar)}"
            alt="${escapeHtml(item.nama_properti)}"
            loading="lazy"
            onerror="this.onerror=null; this.src='${escapeHtml(item.fallback_gambar || "")}';"
          />
          <div class="hs-prop-badges-top">
            ${leftBadge}
            <span class="hs-badge-fp" title="Skor Huniscope Fingerprint">🛰️ ${skorFp}/10</span>
          </div>
          <span class="hs-prop-type-chip">${escapeHtml(item.tipe_properti)} &bull; ${escapeHtml(item.tipe_komersil)}</span>
        </div>

        <div class="hs-prop-body">
          <div class="hs-prop-price">${escapeHtml(item.harga_label || formatRupiahRingkas(item.harga))}</div>
          <h3 class="hs-prop-title">${escapeHtml(item.nama_properti)}</h3>
          <div class="hs-prop-loc">📍 Kec. ${escapeHtml(kec)}, ${escapeHtml(prov)}</div>
          <span class="hs-prop-ai-status">📊 ${escapeHtml(aiPriceStatus)}</span>

          <div class="hs-prop-footer">
            <span class="hs-prop-spec">${escapeHtml(specSummary)}</span>
            <a href="${detailUrl}" class="hs-btn-card-detail">Detail &rarr;</a>
          </div>
        </div>
      </article>
    `;
  }

  function hasTag(item, tagName) {
    const target = tagName.toLowerCase();
    if (typeof item.label === "string" && item.label.toLowerCase().includes(target)) return true;
    if (Array.isArray(item.labels) && item.labels.some((l) => String(l).toLowerCase() === target)) return true;
    if (target === "promo" && item.is_promo === true) return true;
    if (target === "prioritas" && item.is_prioritas === true) return true;
    return false;
  }

  function renderPromoListings() {
    const grid = document.getElementById("hs-promo-listings-grid");
    const typeFilter = document.getElementById("hs-promo-type-filter")?.value || "all";
    const provFilter = document.getElementById("hs-promo-prov-filter")?.value || "all";
    if (!grid) return;

    // Ambil properti berlabel "promo", fallback jika belum ada label eksplisit
    let promoPool = allListings.filter((item) => hasTag(item, "promo"));
    if (!promoPool.length) {
      promoPool = allListings.filter((_, idx) => idx % 2 === 0);
    }

    const filtered = promoPool.filter((item) => {
      const matchType = typeFilter === "all" || normalizeCategoryKey(item.tipe_properti) === typeFilter;
      const matchProv = provFilter === "all" || item.lokasi?.provinsi === provFilter;
      return matchType && matchProv;
    });

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="hs-loading-placeholder">
          Belum ada properti promo untuk kombinasi filter ini. Silakan pilih provinsi atau jenis properti lainnya.
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.slice(0, 8).map((item) => createPropertyCardHtml(item, "promo")).join("");
  }

  function renderPriorityListings() {
    const grid = document.getElementById("hs-priority-listings-grid");
    const provFilter = document.getElementById("hs-priority-prov-filter")?.value || "all";
    if (!grid) return;

    // Ambil properti berlabel "prioritas", fallback jika belum ada label eksplisit
    let priorityPool = allListings.filter((item) => hasTag(item, "prioritas"));
    if (!priorityPool.length) {
      priorityPool = allListings.filter((_, idx) => idx % 2 === 1);
    }

    const filtered = priorityPool.filter((item) => {
      return provFilter === "all" || item.lokasi?.provinsi === provFilter;
    });

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="hs-loading-placeholder">
          Belum ada properti unggulan segmen prioritas di provinsi yang dipilih.
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.slice(0, 8).map((item) => createPropertyCardHtml(item, "priority")).join("");
  }

  /* ========================================================================
     6. RENDER TESTIMONI (2 PT, 1 PELANGGAN, 1 PEMILIK TUNGGAL)
     ======================================================================== */
  const FALLBACK_TESTIMONI = [
    {
      nama: "Ir. Hendra Kusuma, M.T.",
      peran_label: "Mitra Pengembang (PT)",
      kategori_role: "pt",
      instansi: "Direktur Proyek — PT Celebes Graha Mandiri",
      kutipan: "Laporan Huniscope Fingerprint mempercepat proses edukasi ke calon pembeli KPR karena data elevasi bebas banjir dan akses fasilitas publik tersaji transparan."
    },
    {
      nama: "Siti Rahmawati",
      peran_label: "Pelanggan / Pembeli",
      kategori_role: "pelanggan",
      instansi: "Pembeli Rumah Kluster — Tamalanrea, Makassar",
      kutipan: "Awalnya ragu soal genangan saat musim hujan. Setelah cek skor spasial 11 modul dan Price Analyzer kecamatan di HuniScope, saya jauh lebih yakin."
    },
    {
      nama: "Bambang Wijaya, S.E.",
      peran_label: "Mitra Pengembang (PT)",
      kategori_role: "pt",
      instansi: "GM Pemasaran — PT Dharmawangsa Karya Properti",
      kutipan: "Fitur Price Analyzer membantu tim kami memposisikan harga unit secara kompetitif terhadap harga pasar kecamatan tanpa mengorbankan margin proyek."
    },
    {
      nama: "H. Syamsuddin Dg. Naba",
      peran_label: "Pemilik Properti Tunggal",
      kategori_role: "pemilik",
      instansi: "Pemilik Rumah Tunggal — Sungguminasa, Gowa",
      kutipan: "Privasi lokasi rumah saya sangat terjaga berkat sistem 1 sel heksagon H3. Hanya calon pembeli serius yang diarahkan survei langsung."
    }
  ];

  async function initTestimoniSection() {
    const grid = document.getElementById("hs-testimoni-grid");
    if (!grid) return;

    let items = FALLBACK_TESTIMONI;
    try {
      const res = await fetch(TESTIMONI_URL);
      if (res.ok) {
        const data = await res.json();
        const parsed = Array.isArray(data) ? data : data.testimoni || [];
        if (parsed.length) items = parsed;
      }
    } catch (e) {
      // Gunakan fallback 4 testimoni (2 PT, 1 Pelanggan, 1 Pemilik Tunggal)
    }

    grid.innerHTML = items
      .slice(0, 4)
      .map((t) => {
        const roleKey = String(t.kategori_role || "pelanggan").toLowerCase();
        const badgeClass = roleKey.includes("pt")
          ? "pt"
          : roleKey.includes("pemilik")
          ? "pemilik"
          : "pelanggan";

        return `
          <article class="hs-testi-card">
            <div>
              <span class="hs-testi-role-tag ${badgeClass}">${escapeHtml(t.peran_label || "Pengguna HuniScope")}</span>
              <p class="hs-testi-quote">&ldquo;${escapeHtml(t.kutipan)}&rdquo;</p>
            </div>
            <div class="hs-testi-author">
              <strong>${escapeHtml(t.nama)}</strong>
              <span>${escapeHtml(t.instansi || "")}</span>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* ========================================================================
     7. SETUP TOMBOL PENGADUAN CS WHATSAPP ADMIN
     ======================================================================== */
  function initCsWhatsAppButton() {
    const csBtn = document.getElementById("hs-cs-wa-btn");
    if (!csBtn) return;

    const message =
      "Halo CS & Admin HuniScope AI (huniscope.id), saya ingin bertanya / menyampaikan pengaduan terkait layanan properti.";
    csBtn.href = window.HUNISCOPE_CONFIG?.buildWaUrl
      ? window.HUNISCOPE_CONFIG.buildWaUrl(message)
      : `https://wa.me/628119944511?text=${encodeURIComponent(message)}`;
  }

  /* ========================================================================
     8. BOOTSTRAP UTAMA BERANDA
     ======================================================================== */
  async function bootstrapBeranda() {
    initHeroSlider();
    populateProvinceDropdowns();
    initFlashSaleCountdown();
    initCsWhatsAppButton();

    // Muat data properti utama
    try {
      const res = await fetch(LISTINGS_URL);
      if (res.ok) {
        const json = await res.json();
        allListings = Array.isArray(json) ? json : json.listings || [];
      }
    } catch (err) {
      console.warn("Gagal memuat listings.json:", err);
      allListings = [];
    }

    // Inisialisasi WebGIS A, Promo Flash Sale, Unggulan Prioritas, & Testimoni
    await initWebGisPriceAnalyzer();
    renderPromoListings();
    renderPriorityListings();
    await initTestimoniSection();

    // Pasang listener filter
    document.getElementById("hs-promo-type-filter")?.addEventListener("change", renderPromoListings);
    document.getElementById("hs-promo-prov-filter")?.addEventListener("change", renderPromoListings);
    document.getElementById("hs-priority-prov-filter")?.addEventListener("change", renderPriorityListings);
  }

  bootstrapBeranda();
})();
