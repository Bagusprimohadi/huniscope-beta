/* ==========================================================================
   HUNISCOPE AI — ISOLATED VERIFIED DEVELOPERS & AGENTS DIRECTORY LOGIC
   Connects to: shared/data/listings.json & Admin WA Onboarding (08119944511)
   ========================================================================== */

(() => {
  const LISTINGS_URL =
    window.HUNISCOPE_CONFIG?.LISTINGS_JSON_PATH || "../../shared/data/listings.json";
  const ADMIN_WA = window.HUNISCOPE_CONFIG?.ADMIN_WA || "628119944511";

  let aggregatedPartners = [];

  const searchInput = document.getElementById("hs-agen-search");
  const typeFilter = document.getElementById("hs-agen-type-filter");
  const regionFilter = document.getElementById("hs-agen-region-filter");
  const sortSelect = document.getElementById("hs-agen-sort");
  const gridEl = document.getElementById("hs-partners-grid");
  const visibleCountEl = document.getElementById("hs-partner-visible-count");

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeWaNumber(rawPhone) {
    const digits = String(rawPhone || "").replace(/[^0-9]/g, "");
    if (!digits) return ADMIN_WA;
    if (digits.startsWith("0")) return "62" + digits.slice(1);
    if (digits.startsWith("62")) return digits;
    return "62" + digits;
  }

  function buildAdminWaLink(message) {
    if (window.HUNISCOPE_CONFIG?.buildWaUrl) {
      return window.HUNISCOPE_CONFIG.buildWaUrl(message);
    }
    return `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`;
  }

  /* ========================================================================
     1. AGREGASI DATA MITRA DARI LISTINGS.JSON
     ======================================================================== */
  function buildPartnersDirectory(listings) {
    const map = new Map();

    listings.forEach((item) => {
      const spec = item.spesifikasi || {};
      const rawName = (
        spec.developer_pemilik ||
        item.kontak_penjual?.nama ||
        "Mitra Terverifikasi HuniScope AI"
      ).trim();

      const key = rawName.toLowerCase();
      const rawWa = spec.nomor_wa || item.kontak_penjual?.wa || ADMIN_WA;
      const prov = item.lokasi?.provinsi || "Indonesia";
      const kec = item.lokasi?.kecamatan || "-";
      const fpScore = Number(item.huniscope_fingerprint?.skor_livability_total) || 8.5;
      const isAvailable = String(item.status || "").toLowerCase() === "tersedia";

      if (!map.has(key)) {
        const isCorporate =
          /\b(pt|cv|tbk|group|land|properti|property|graha|karya|developer)\b/i.test(rawName);

        map.set(key, {
          name: rawName,
          category: isCorporate ? "developer" : "pemilik",
          categoryLabel: isCorporate
            ? "🏢 Mitra Pengembang (PT)"
            : "👤 Pemilik / Agen Terverifikasi",
          wa: normalizeWaNumber(rawWa),
          provinces: new Set(),
          kecamatans: new Set(),
          assets: [],
          availableCount: 0,
          fpSum: 0
        });
      }

      const entry = map.get(key);
      entry.provinces.add(prov);
      if (kec && kec !== "-") entry.kecamatans.add(kec);
      entry.assets.push(item);
      if (isAvailable) entry.availableCount += 1;
      entry.fpSum += fpScore;
    });

    return Array.from(map.values()).map((p) => {
      const totalUnits = p.assets.length;
      const avgFp = totalUnits ? Number((p.fpSum / totalUnits).toFixed(2)) : 8.5;
      return {
        ...p,
        totalUnits,
        avgFp,
        provinceList: Array.from(p.provinces),
        kecamatanList: Array.from(p.kecamatans)
      };
    });
  }

  /* ========================================================================
     2. UPDATE STATISTIK HERO & RENDER KARTU DIREKTORI
     ======================================================================== */
  function updateHeroMetrics(partners, totalListingsCount) {
    const totalPartnersEl = document.getElementById("hs-stat-total-partners");
    const totalUnitsEl = document.getElementById("hs-stat-total-units");
    const avgFpEl = document.getElementById("hs-stat-avg-fp");

    if (totalPartnersEl) totalPartnersEl.textContent = String(partners.length);
    if (totalUnitsEl) totalUnitsEl.textContent = `${totalListingsCount} Unit`;

    if (avgFpEl && partners.length) {
      const globalAvg =
        partners.reduce((acc, p) => acc + p.avgFp, 0) / partners.length;
      avgFpEl.textContent = `${globalAvg.toFixed(1)} / 10`;
    }
  }

  function createPartnerCardHtml(partner) {
    const user = window.HuniAuth?.getUser ? window.HuniAuth.getUser() : null;
    const senderName = user?.nama || "Calon Pembeli / Investor";

    const waMessage = `Halo ${partner.name}, saya ${senderName} melihat profil dan portofolio properti Anda di Direktori Mitra Terverifikasi HuniScope AI (huniscope.id). Mohon informasi unit yang masih tersedia.`;
    const waUrl = `https://wa.me/${partner.wa}?text=${encodeURIComponent(waMessage)}`;

    const regionText = partner.provinceList.join(" & ");
    const kecPreview = partner.kecamatanList.slice(0, 3).join(", ");

    const assetLinksHtml = partner.assets
      .slice(0, 3)
      .map((asset) => {
        const detailHref = `../../pages/detail-properti/index.html?id=${encodeURIComponent(asset.id)}`;
        return `
          <a href="${detailHref}" class="hs-partner-asset-link" title="Buka detail ${escapeHtml(asset.nama_properti)}">
            <strong>${escapeHtml(asset.nama_properti)}</strong>
            <span>${escapeHtml(asset.harga_label || "")}</span>
          </a>
        `;
      })
      .join("");

    // Tautan menuju katalog properti dengan kata kunci kecamatan / nama proyek pertama
    const firstAsset = partner.assets[0];
    const catalogHref = firstAsset
      ? `../../pages/properti/index.html?kecamatan=${encodeURIComponent(firstAsset.lokasi?.kecamatan || "")}`
      : `../../pages/properti/index.html`;

    return `
      <article class="hs-partner-card ${partner.category === "pemilik" ? "is-owner" : ""}">
        <div class="hs-partner-header">
          <div class="hs-partner-avatar">${partner.category === "developer" ? "🏢" : "👤"}</div>
          <div>
            <span class="hs-partner-role-badge ${partner.category}">${escapeHtml(partner.categoryLabel)}</span>
            <h3 class="hs-partner-name">${escapeHtml(partner.name)}</h3>
            <div class="hs-partner-region">📍 ${escapeHtml(regionText)}${kecPreview ? ` (${escapeHtml(kecPreview)})` : ""}</div>
          </div>
        </div>

        <div class="hs-partner-metrics">
          <div class="hs-pm-item">
            <strong>${partner.totalUnits}</strong>
            <span>Total Listing</span>
          </div>
          <div class="hs-pm-item emerald">
            <strong>${partner.availableCount}</strong>
            <span>Unit Tersedia</span>
          </div>
          <div class="hs-pm-item emerald">
            <strong>🛰️ ${partner.avgFp}</strong>
            <span>Avg. Fingerprint</span>
          </div>
        </div>

        <div class="hs-partner-assets-box">
          <span class="hs-partner-assets-title">Portofolio Aset Terverifikasi:</span>
          <div class="hs-partner-asset-links">
            ${assetLinksHtml}
          </div>
        </div>

        <div class="hs-partner-footer">
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="hs-btn-wa-partner">
            💬 Hubungi WA
          </a>
          <a href="${catalogHref}" class="hs-btn-catalog-partner">
            Lihat Kawasan &rarr;
          </a>
        </div>
      </article>
    `;
  }

  function applyFiltersAndRender() {
    if (!gridEl) return;

    const query = (searchInput?.value || "").trim().toLowerCase();
    const catVal = typeFilter?.value || "all";
    const regVal = regionFilter?.value || "all";
    const sortVal = sortSelect?.value || "units_desc";

    const filtered = aggregatedPartners.filter((p) => {
      if (catVal !== "all" && p.category !== catVal) return false;
      if (regVal !== "all" && !p.provinceList.includes(regVal)) return false;

      if (query) {
        const assetTitles = p.assets.map((a) => a.nama_properti).join(" ");
        const haystack = [
          p.name,
          p.provinceList.join(" "),
          p.kecamatanList.join(" "),
          assetTitles
        ]
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    filtered.sort((a, b) => {
      if (sortVal === "fp_desc") return b.avgFp - a.avgFp;
      if (sortVal === "name_asc") return a.name.localeCompare(b.name, "id");
      return b.totalUnits - a.totalUnits || b.avgFp - a.avgFp;
    });

    if (visibleCountEl) visibleCountEl.textContent = String(filtered.length);

    if (!filtered.length) {
      gridEl.innerHTML = `
        <div class="hs-loading-box">
          Tidak ditemukan mitra pengembang atau pemilik yang sesuai dengan kriteria filter Anda.
        </div>
      `;
      return;
    }

    gridEl.innerHTML = filtered.map(createPartnerCardHtml).join("");
  }

  /* ========================================================================
     3. FORMULIR PENGAJUAN MITRA DEVELOPER / AGEN BARU
     ======================================================================== */
  function initOnboardingForm() {
    const form = document.getElementById("hs-partner-apply-form");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();

      const partnerName = document.getElementById("hs-partner-name")?.value.trim() || "-";
      const category = document.getElementById("hs-partner-category")?.value || "-";
      const region = document.getElementById("hs-partner-region")?.value || "-";
      const waContact = document.getElementById("hs-partner-wa")?.value.trim() || "-";
      const unitCount = document.getElementById("hs-partner-unit-count")?.value || "1";
      const note = document.getElementById("hs-partner-note")?.value.trim() || "-";

      const msg =
        `Halo Admin HuniScope AI, saya ingin mengajukan VERIFIKASI MITRA PENGEMBANG / PEMILIK ASET di huniscope.id:\n` +
        `• Nama Perusahaan / Pemilik: ${partnerName}\n` +
        `• Kategori Mitra: ${category}\n` +
        `• Wilayah Operasional: ${region}\n` +
        `• Nomor WhatsApp Aktif: ${waContact}\n` +
        `• Estimasi Jumlah Unit/Lahan: ${unitCount} Aset\n` +
        `• Keterangan Proyek & Kecamatan: ${note}\n` +
        `Mohon informasi tahapan verifikasi legalitas & pemetaan Huniscope Fingerprint.`;

      window.open(buildAdminWaLink(msg), "_blank", "noopener,noreferrer");
    });
  }

  /* ========================================================================
     4. BOOTSTRAP HALAMAN AGEN & PENGEMBANG
     ======================================================================== */
  async function bootstrapAgenPage() {
    searchInput?.addEventListener("input", applyFiltersAndRender);
    typeFilter?.addEventListener("change", applyFiltersAndRender);
    regionFilter?.addEventListener("change", applyFiltersAndRender);
    sortSelect?.addEventListener("change", applyFiltersAndRender);

    initOnboardingForm();

    let listings = [];
    try {
      const res = await fetch(LISTINGS_URL);
      if (res.ok) {
        const json = await res.json();
        listings = Array.isArray(json) ? json : json.listings || [];
      }
    } catch (err) {
      console.error("Gagal memuat listings.json pada halaman Agen:", err);
    }

    aggregatedPartners = buildPartnersDirectory(listings);
    updateHeroMetrics(aggregatedPartners, listings.length);
    applyFiltersAndRender();
  }

  bootstrapAgenPage();
})();
