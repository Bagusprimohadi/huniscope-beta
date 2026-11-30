/* ==========================================================================
   HUNISCOPE AI — ISOLATED MARKETPLACE CATALOG LOGIC (ALA TOKOPEDIA)
   Connects to: shared/data/listings.json & URL Query Deep-Links
   ========================================================================== */

(() => {
  const LISTINGS_URL =
    window.HUNISCOPE_CONFIG?.LISTINGS_JSON_PATH || "../../shared/data/listings.json";

  let allListings = [];

  // State Filter Terpusat
  const filterState = {
    q: "",
    transaksi: "all",
    kategori: "all",
    provinsi: "all",
    kecamatan: "all",
    minHarga: "",
    maxHarga: "",
    minFp: 0,
    aiPrice: "all",
    status: "all",
    label: "",
    kelasHarga: "",
    sort: "terbaru"
  };

  // Referensi Elemen DOM
  const sidebarEl = document.getElementById("hs-filter-sidebar");
  const mobileToggleBtn = document.getElementById("hs-mobile-filter-toggle");
  const closeMobileBtn = document.getElementById("hs-close-mobile-filter");
  const resetBtn = document.getElementById("hs-reset-filters-btn");

  const inputQ = document.getElementById("hs-filter-q");
  const transaksiBtns = Array.from(
    document.querySelectorAll("#hs-filter-transaksi .hs-chip-btn")
  );
  const selectKategori = document.getElementById("hs-filter-kategori");
  const selectProvinsi = document.getElementById("hs-filter-provinsi");
  const selectKecamatan = document.getElementById("hs-filter-kecamatan");
  const inputMinHarga = document.getElementById("hs-filter-min-harga");
  const inputMaxHarga = document.getElementById("hs-filter-max-harga");
  const quickPriceChips = Array.from(
    document.querySelectorAll(".hs-quick-price-chips .hs-mini-chip")
  );
  const selectMinFp = document.getElementById("hs-filter-min-fp");
  const selectAiPrice = document.getElementById("hs-filter-ai-price");
  const selectStatus = document.getElementById("hs-filter-status");
  const selectSort = document.getElementById("hs-sort-select");

  const resultCountEl = document.getElementById("hs-result-count");
  const mobileResultCountEl = document.getElementById("hs-mobile-result-count");
  const activeTagsBar = document.getElementById("hs-active-tags-bar");
  const gridEl = document.getElementById("hs-properti-grid");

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

  function normalizeCategorySlug(tipeProperti) {
    const raw = String(tipeProperti || "").toLowerCase();
    if (raw.includes("rumah")) return "rumah";
    if (raw.includes("lahan") || raw.includes("tanah")) return "lahan";
    if (raw.includes("ruko")) return "ruko";
    if (raw.includes("kos")) return "kos";
    if (raw.includes("apartemen")) return "apartemen";
    if (raw.includes("gudang")) return "gudang";
    return "lainnya";
  }

  function classifyAiPrice(statusText) {
    const s = String(statusText || "").toLowerCase();
    if (s.includes("bawah")) return "under";
    if (s.includes("atas")) return "over";
    return "fair";
  }

  function hasListingLabel(item, targetLabel) {
    const target = String(targetLabel || "").toLowerCase().trim();
    if (!target) return true;
    if (typeof item.label === "string" && item.label.toLowerCase().includes(target)) return true;
    if (
      Array.isArray(item.labels) &&
      item.labels.some((lbl) => String(lbl).toLowerCase() === target)
    ) {
      return true;
    }
    if (target === "promo" && item.is_promo === true) return true;
    if (target === "prioritas" && item.is_prioritas === true) return true;
    return false;
  }

  /* ========================================================================
     1. BACA PARAMETER QUERY URL (DARI BERANDA / HEADER / PRICE ANALYZER)
     ======================================================================== */
  function parseInitialUrlParams() {
    const params = new URLSearchParams(window.location.search);

    if (params.has("q")) {
      filterState.q = params.get("q").trim();
    }

    if (params.has("transaksi")) {
      const t = params.get("transaksi").trim().toLowerCase();
      if (t === "dijual") filterState.transaksi = "Dijual";
      else if (t === "disewa") filterState.transaksi = "Disewa";
    }

    if (params.has("kategori")) {
      const k = params.get("kategori").trim().toLowerCase();
      if (k) filterState.kategori = k;
    }

    if (params.has("provinsi")) {
      filterState.provinsi = params.get("provinsi").trim() || "all";
    }

    if (params.has("kecamatan")) {
      filterState.kecamatan = params.get("kecamatan").trim() || "all";
    }

    if (params.has("kelas_harga")) {
      filterState.kelasHarga = params.get("kelas_harga").trim();
    }

    if (params.has("min_harga")) {
      const minVal = params.get("min_harga").trim();
      if (minVal !== "" && Number(minVal) > 0) {
        filterState.minHarga = minVal;
      }
    }

    if (params.has("max_harga")) {
      const maxVal = params.get("max_harga").trim();
      if (maxVal !== "" && Number(maxVal) < 900000000000) {
        filterState.maxHarga = maxVal;
      }
    }

    if (params.has("label")) {
      filterState.label = params.get("label").trim().toLowerCase();
    }
  }

  /* ========================================================================
     2. SINKRONISASI DROPDOWN KECAMATAN & KONTROL FORM
     ======================================================================== */
  function populateKecamatanOptions() {
    if (!selectKecamatan) return;

    const currentSelected = filterState.kecamatan;
    const kecSet = new Set();

    allListings.forEach((item) => {
      const prov = item.lokasi?.provinsi || "";
      const kec = item.lokasi?.kecamatan || "";
      if (!kec) return;
      if (filterState.provinsi === "all" || prov === filterState.provinsi) {
        kecSet.add(kec);
      }
    });

    // Pastikan kecamatan dari URL tetap masuk opsi meski belum ada di data
    if (currentSelected && currentSelected !== "all") {
      kecSet.add(currentSelected);
    }

    const sortedKec = Array.from(kecSet).sort((a, b) => a.localeCompare(b, "id"));
    selectKecamatan.innerHTML = `<option value="all">Semua Kecamatan</option>`;

    sortedKec.forEach((kec) => {
      const opt = document.createElement("option");
      opt.value = kec;
      opt.textContent = `Kec. ${kec}`;
      selectKecamatan.appendChild(opt);
    });

    selectKecamatan.value = sortedKec.includes(currentSelected) ? currentSelected : "all";
    filterState.kecamatan = selectKecamatan.value;
  }

  function syncControlsFromState() {
    if (inputQ) inputQ.value = filterState.q;

    transaksiBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.val === filterState.transaksi);
    });

    if (selectKategori) selectKategori.value = filterState.kategori;
    if (selectProvinsi) selectProvinsi.value = filterState.provinsi;
    populateKecamatanOptions();

    if (inputMinHarga) inputMinHarga.value = filterState.minHarga;
    if (inputMaxHarga) inputMaxHarga.value = filterState.maxHarga;
    if (selectMinFp) selectMinFp.value = String(filterState.minFp);
    if (selectAiPrice) selectAiPrice.value = filterState.aiPrice;
    if (selectStatus) selectStatus.value = filterState.status;
    if (selectSort) selectSort.value = filterState.sort;

    quickPriceChips.forEach((chip) => {
      const isMatch =
        String(chip.dataset.min || "") === String(filterState.minHarga || "") &&
        String(chip.dataset.max || "") === String(filterState.maxHarga || "");
      chip.classList.toggle("active", isMatch && (filterState.minHarga !== "" || filterState.maxHarga !== ""));
    });
  }

  /* ========================================================================
     3. RENDER TAG FILTER AKTIF
     ======================================================================== */
  function renderActiveTags() {
    if (!activeTagsBar) return;

    const tags = [];

    if (filterState.q) {
      tags.push({ key: "q", text: `Kata kunci: "${filterState.q}"` });
    }
    if (filterState.label) {
      tags.push({ key: "label", text: `Label: ${filterState.label.toUpperCase()}` });
    }
    if (filterState.transaksi !== "all") {
      tags.push({ key: "transaksi", text: `Transaksi: ${filterState.transaksi}` });
    }
    if (filterState.kategori !== "all") {
      tags.push({ key: "kategori", text: `Kategori: ${filterState.kategori.toUpperCase()}` });
    }
    if (filterState.provinsi !== "all") {
      tags.push({ key: "provinsi", text: `Provinsi: ${filterState.provinsi}` });
    }
    if (filterState.kecamatan !== "all") {
      tags.push({ key: "kecamatan", text: `Kec. ${filterState.kecamatan}` });
    }
    if (filterState.kelasHarga) {
      tags.push({ key: "kelasHarga", text: `Price Analyzer: Kategori Harga ${filterState.kelasHarga}` });
    }
    if (filterState.minHarga !== "" || filterState.maxHarga !== "") {
      const minTxt = filterState.minHarga !== "" ? formatRupiahRingkas(filterState.minHarga) : "Rp 0";
      const maxTxt = filterState.maxHarga !== "" ? formatRupiahRingkas(filterState.maxHarga) : "Maksimal";
      tags.push({ key: "harga", text: `Harga: ${minTxt} – ${maxTxt}` });
    }
    if (Number(filterState.minFp) > 0) {
      tags.push({ key: "minFp", text: `Fingerprint ≥ ${filterState.minFp}/10` });
    }
    if (filterState.aiPrice !== "all") {
      const mapLabel = {
        under: "Di Bawah Harga Pasar",
        fair: "Normal / Harga Wajar",
        over: "Di Atas Harga Pasar"
      };
      tags.push({ key: "aiPrice", text: `AI Price: ${mapLabel[filterState.aiPrice]}` });
    }
    if (filterState.status !== "all") {
      tags.push({ key: "status", text: `Status: ${filterState.status}` });
    }

    if (!tags.length) {
      activeTagsBar.innerHTML = "";
      activeTagsBar.hidden = true;
      return;
    }

    activeTagsBar.hidden = false;
    activeTagsBar.innerHTML = tags
      .map(
        (t) => `
          <span class="hs-active-tag">
            <span>${escapeHtml(t.text)}</span>
            <button type="button" class="hs-tag-remove" data-remove-key="${t.key}" title="Hapus filter">&times;</button>
          </span>
        `
      )
      .join("");

    activeTagsBar.querySelectorAll(".hs-tag-remove").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.removeKey;
        if (key === "q") filterState.q = "";
        else if (key === "label") filterState.label = "";
        else if (key === "transaksi") filterState.transaksi = "all";
        else if (key === "kategori") filterState.kategori = "all";
        else if (key === "provinsi") {
          filterState.provinsi = "all";
          filterState.kecamatan = "all";
        } else if (key === "kecamatan") filterState.kecamatan = "all";
        else if (key === "kelasHarga") filterState.kelasHarga = "";
        else if (key === "harga") {
          filterState.minHarga = "";
          filterState.maxHarga = "";
          filterState.kelasHarga = "";
        } else if (key === "minFp") filterState.minFp = 0;
        else if (key === "aiPrice") filterState.aiPrice = "all";
        else if (key === "status") filterState.status = "all";

        syncControlsFromState();
        applyFiltersAndRender();
      });
    });
  }

  /* ========================================================================
     4. FILTER, SORTING & RENDER KARTU PROPERTI MARKETPLACE
     ======================================================================== */
  function buildCardSpecsHtml(item) {
    const s = item.spesifikasi || {};
    const chips = [];

    if (s.luas_tanah) chips.push(`📐 LT ${s.luas_tanah}m²`);
    if (s.luas_bangunan) chips.push(`🏠 LB ${s.luas_bangunan}m²`);
    if (s.luas_unit) chips.push(`🏢 ${s.luas_unit}m²`);
    if (s.kamar_tidur) chips.push(`🛏️ ${s.kamar_tidur} KT`);
    if (s.kamar_mandi) chips.push(`🚿 ${s.kamar_mandi} KM`);
    if (s.ukuran_kamar) chips.push(`🛏️ ${escapeHtml(s.ukuran_kamar)}`);
    if (s.sertifikat) chips.push(`📄 ${escapeHtml(s.sertifikat)}`);

    return chips
      .slice(0, 3)
      .map((c) => `<span>${c}</span>`)
      .join("");
  }

  function createMarketplaceCardHtml(item) {
    const detailUrl = `../../pages/detail-properti/index.html?id=${encodeURIComponent(item.id)}`;
    const isClosed = String(item.status || "").toLowerCase() === "closed";
    const statusClass = isClosed ? "closed" : "tersedia";
    const statusLabel = isClosed ? "CLOSED (Terjual/Tersewa)" : "TERSEDIA";

    const fpScore = item.huniscope_fingerprint?.skor_livability_total ?? 8.5;
    const aiStatusText = item.ai_market_price?.status_harga || "Normal / Harga Wajar";
    const aiClass = classifyAiPrice(aiStatusText);

    const kec = item.lokasi?.kecamatan || "-";
    const kota = item.lokasi?.kabupaten_kota || "";
    const prov = item.lokasi?.provinsi || "-";
    const ownerName = item.kontak_penjual?.nama || "Mitra HuniScope AI";

    return `
      <article class="hs-market-card ${isClosed ? "is-closed" : ""}">
        <a href="${detailUrl}" class="hs-card-media" aria-label="Lihat detail ${escapeHtml(item.nama_properti)}">
          <img
            src="${escapeHtml(item.gambar)}"
            alt="${escapeHtml(item.nama_properti)}"
            loading="lazy"
            onerror="this.onerror=null; this.src='${escapeHtml(item.fallback_gambar || "")}';"
          />
          <div class="hs-card-top-badges">
            <span class="hs-badge-status ${statusClass}">${statusLabel}</span>
            <span class="hs-badge-fp-score" title="Skor Huniscope Fingerprint">🛰️ ${fpScore}/10</span>
          </div>
          <span class="hs-card-cat-badge">${escapeHtml(item.tipe_properti)} &bull; ${escapeHtml(item.tipe_komersil)}</span>
        </a>

        <div class="hs-card-content">
          <div class="hs-card-price">${escapeHtml(item.harga_label || formatRupiahRingkas(item.harga))}</div>
          <h3 class="hs-card-title">
            <a href="${detailUrl}">${escapeHtml(item.nama_properti)}</a>
          </h3>
          <div class="hs-card-location">📍 Kec. ${escapeHtml(kec)}, ${escapeHtml(kota || prov)}</div>

          <span class="hs-card-ai-pill ${aiClass}">📊 ${escapeHtml(aiStatusText)}</span>

          <div class="hs-card-specs">
            ${buildCardSpecsHtml(item) || `<span>⬡ Grid H3 Terverifikasi</span>`}
          </div>

          <div class="hs-card-footer">
            <span class="hs-card-developer" title="${escapeHtml(ownerName)}">
              🏢 ${escapeHtml(ownerName)}
            </span>
            <a href="${detailUrl}" class="hs-btn-view-detail">Lihat Detail &rarr;</a>
          </div>
        </div>
      </article>
    `;
  }

  function applyFiltersAndRender() {
    renderActiveTags();

    const queryLower = filterState.q.toLowerCase();
    const minPriceNum = filterState.minHarga !== "" ? Number(filterState.minHarga) : null;
    const maxPriceNum = filterState.maxHarga !== "" ? Number(filterState.maxHarga) : null;
    const minFpNum = Number(filterState.minFp) || 0;

    let filtered = allListings.filter((item) => {
      // 1. Kata kunci
      if (queryLower) {
        const haystack = [
          item.id,
          item.nama_properti,
          item.tipe_properti,
          item.lokasi?.kecamatan,
          item.lokasi?.kabupaten_kota,
          item.lokasi?.provinsi,
          item.deskripsi
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(queryLower)) return false;
      }

      // 2. Label khusus (misal ?label=promo)
      if (filterState.label && !hasListingLabel(item, filterState.label)) {
        return false;
      }

      // 3. Tipe Transaksi
      if (
        filterState.transaksi !== "all" &&
        String(item.tipe_komersil || "").toLowerCase() !== filterState.transaksi.toLowerCase()
      ) {
        return false;
      }

      // 4. Kategori Properti
      if (
        filterState.kategori !== "all" &&
        normalizeCategorySlug(item.tipe_properti) !== filterState.kategori
      ) {
        return false;
      }

      // 5. Provinsi & Kecamatan
      if (
        filterState.provinsi !== "all" &&
        item.lokasi?.provinsi !== filterState.provinsi
      ) {
        return false;
      }

      if (
        filterState.kecamatan !== "all" &&
        String(item.lokasi?.kecamatan || "").toLowerCase() !== filterState.kecamatan.toLowerCase()
      ) {
        return false;
      }

      // 6. Rentang Harga
      const harga = Number(item.harga) || 0;
      if (minPriceNum !== null && !Number.isNaN(minPriceNum) && harga < minPriceNum) {
        return false;
      }
      if (maxPriceNum !== null && !Number.isNaN(maxPriceNum) && harga > maxPriceNum) {
        return false;
      }

      // 7. Minimum Skor Huniscope Fingerprint
      const fpScore = Number(item.huniscope_fingerprint?.skor_livability_total) || 0;
      if (fpScore < minFpNum) return false;

      // 8. Evaluasi AI Market Price
      if (filterState.aiPrice !== "all") {
        const aiCategory = classifyAiPrice(item.ai_market_price?.status_harga);
        if (aiCategory !== filterState.aiPrice) return false;
      }

      // 9. Status Unit (Tersedia / Closed)
      if (
        filterState.status !== "all" &&
        String(item.status || "").toLowerCase() !== filterState.status.toLowerCase()
      ) {
        return false;
      }

      return true;
    });

    // Pengurutan (Sorting)
    filtered.sort((a, b) => {
      if (filterState.sort === "harga_asc") {
        return (Number(a.harga) || 0) - (Number(b.harga) || 0);
      }
      if (filterState.sort === "harga_desc") {
        return (Number(b.harga) || 0) - (Number(a.harga) || 0);
      }
      if (filterState.sort === "fp_desc") {
        const fpA = Number(a.huniscope_fingerprint?.skor_livability_total) || 0;
        const fpB = Number(b.huniscope_fingerprint?.skor_livability_total) || 0;
        return fpB - fpA;
      }
      // Default: terbaru
      return String(b.created_at || "").localeCompare(String(a.created_at || ""));
    });

    // Update Counter
    if (resultCountEl) resultCountEl.textContent = String(filtered.length);
    if (mobileResultCountEl) mobileResultCountEl.textContent = `${filtered.length} Aset Ditemukan`;

    // Render Grid
    if (!gridEl) return;
    if (!filtered.length) {
      gridEl.innerHTML = `
        <div class="hs-empty-state">
          <h3>Tidak Ada Properti yang Sesuai dengan Kombinasi Filter</h3>
          <p>Coba longgarkan rentang harga, ubah kecamatan, atau klik tombol reset untuk melihat seluruh katalog.</p>
          <button type="button" class="hs-btn-view-detail" id="hs-empty-reset-btn">Reset Semua Filter</button>
        </div>
      `;
      document.getElementById("hs-empty-reset-btn")?.addEventListener("click", resetAllFilters);
      return;
    }

    gridEl.innerHTML = filtered.map(createMarketplaceCardHtml).join("");
  }

  function resetAllFilters() {
    filterState.q = "";
    filterState.transaksi = "all";
    filterState.kategori = "all";
    filterState.provinsi = "all";
    filterState.kecamatan = "all";
    filterState.minHarga = "";
    filterState.maxHarga = "";
    filterState.minFp = 0;
    filterState.aiPrice = "all";
    filterState.status = "all";
    filterState.label = "";
    filterState.kelasHarga = "";
    filterState.sort = "terbaru";

    // Bersihkan query string URL tanpa reload halaman
    window.history.replaceState({}, "", window.location.pathname);

    syncControlsFromState();
    applyFiltersAndRender();
  }

  /* ========================================================================
     5. EVENT LISTENERS KONTROL SIDEBAR & MOBILE DRAWER
     ======================================================================== */
  function bindFilterEvents() {
    inputQ?.addEventListener("input", (e) => {
      filterState.q = e.target.value.trim();
      applyFiltersAndRender();
    });

    transaksiBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterState.transaksi = btn.dataset.val || "all";
        syncControlsFromState();
        applyFiltersAndRender();
      });
    });

    selectKategori?.addEventListener("change", (e) => {
      filterState.kategori = e.target.value;
      applyFiltersAndRender();
    });

    selectProvinsi?.addEventListener("change", (e) => {
      filterState.provinsi = e.target.value;
      filterState.kecamatan = "all";
      populateKecamatanOptions();
      applyFiltersAndRender();
    });

    selectKecamatan?.addEventListener("change", (e) => {
      filterState.kecamatan = e.target.value;
      applyFiltersAndRender();
    });

    inputMinHarga?.addEventListener("input", (e) => {
      filterState.minHarga = e.target.value.trim();
      filterState.kelasHarga = "";
      syncControlsFromState();
      applyFiltersAndRender();
    });

    inputMaxHarga?.addEventListener("input", (e) => {
      filterState.maxHarga = e.target.value.trim();
      filterState.kelasHarga = "";
      syncControlsFromState();
      applyFiltersAndRender();
    });

    quickPriceChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        filterState.minHarga = chip.dataset.min ?? "";
        filterState.maxHarga = chip.dataset.max ?? "";
        filterState.kelasHarga = "";
        syncControlsFromState();
        applyFiltersAndRender();
      });
    });

    selectMinFp?.addEventListener("change", (e) => {
      filterState.minFp = Number(e.target.value) || 0;
      applyFiltersAndRender();
    });

    selectAiPrice?.addEventListener("change", (e) => {
      filterState.aiPrice = e.target.value;
      applyFiltersAndRender();
    });

    selectStatus?.addEventListener("change", (e) => {
      filterState.status = e.target.value;
      applyFiltersAndRender();
    });

    selectSort?.addEventListener("change", (e) => {
      filterState.sort = e.target.value;
      applyFiltersAndRender();
    });

    resetBtn?.addEventListener("click", resetAllFilters);

    // Mobile Filter Drawer
    mobileToggleBtn?.addEventListener("click", () => {
      sidebarEl?.classList.add("mobile-open");
    });

    closeMobileBtn?.addEventListener("click", () => {
      sidebarEl?.classList.remove("mobile-open");
    });
  }

  /* ========================================================================
     6. BOOTSTRAP HALAMAN KATALOG PROPERTI
     ======================================================================== */
  async function bootstrapPropertiPage() {
    parseInitialUrlParams();
    bindFilterEvents();

    try {
      const res = await fetch(LISTINGS_URL);
      if (res.ok) {
        const json = await res.json();
        allListings = Array.isArray(json) ? json : json.listings || [];
      }
    } catch (err) {
      console.error("Gagal memuat listings.json pada halaman Properti:", err);
      allListings = [];
    }

    syncControlsFromState();
    applyFiltersAndRender();
  }

  bootstrapPropertiPage();
})();
