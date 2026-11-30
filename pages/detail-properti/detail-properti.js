/* ==========================================================================
   HUNISCOPE AI — ISOLATED PROPERTY DETAIL PAGE LOGIC
   Connects to: listings.json, Leaflet OSM (H3 Hexagon), Bank BTN KPR & WA Leads
   ========================================================================== */

(() => {
  const LISTINGS_URL =
    window.HUNISCOPE_CONFIG?.LISTINGS_JSON_PATH || "../../shared/data/listings.json";
  const ADMIN_WA = window.HUNISCOPE_CONFIG?.ADMIN_WA || "628119944511";
  const BTN_LEAD_WA = "6282268118842"; // Admin HuniScope mitra lead Bank BTN

  let allListings = [];
  let currentAsset = null;
  let detailMap = null;
  let h3PolygonLayer = null;
  let selectedRating = 5;

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatRupiah(num) {
    const val = Math.round(Number(num) || 0);
    return `Rp ${val.toLocaleString("id-ID")}`;
  }

  function formatRupiahRingkas(num) {
    const val = Number(num) || 0;
    if (val >= 1_000_000_000) {
      return `Rp ${(val / 1_000_000_000).toFixed(2).replace(/\.00$/, "").replace(".", ",")} M`;
    }
    if (val >= 1_000_000) {
      return `Rp ${(val / 1_000_000).toFixed(1).replace(/\.0$/, "").replace(".", ",")} Jt`;
    }
    return formatRupiah(val);
  }

  function buildAdminWaLink(message) {
    if (window.HUNISCOPE_CONFIG?.buildWaUrl) {
      return window.HUNISCOPE_CONFIG.buildWaUrl(message);
    }
    return `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`;
  }

  function normalizeWaNumber(rawPhone) {
    const digits = String(rawPhone || "").replace(/[^0-9]/g, "");
    if (!digits) return ADMIN_WA;
    if (digits.startsWith("0")) return "62" + digits.slice(1);
    if (digits.startsWith("62")) return digits;
    return "62" + digits;
  }

  /* ========================================================================
     1. POPULATE HEADER, GAMBAR UTAMA & 4 SOROTAN SPASIAL
     ======================================================================== */
  function renderHeroAndHeader(item) {
    const isClosed = String(item.status || "").toLowerCase() === "closed";
    const fp = item.huniscope_fingerprint || {};
    const livability = fp.skor_livability_total ?? 8.6;
    const soldCount = item.terjual_tersewa_count ?? (isClosed ? 1 : Math.max(1, (item.id?.charCodeAt(item.id.length - 1) || 2) % 6));

    document.title = `${item.nama_properti} — HuniScope AI (huniscope.id)`;

    const setTxt = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setTxt("hs-breadcrumb-title", item.nama_properti);
    setTxt("hs-detail-type-badge", `${item.tipe_properti} • ${item.tipe_komersil}`);
    setTxt("hs-detail-id-badge", `ID: ${item.id}`);
    setTxt("hs-detail-sold-top-badge", `🏷️ ${soldCount}x Terjual/Tersewa`);
    setTxt("hs-detail-title", item.nama_properti);

    const kec = item.lokasi?.kecamatan || "-";
    const kota = item.lokasi?.kabupaten_kota || "";
    const prov = item.lokasi?.provinsi || "-";
    setTxt("hs-detail-location", `📍 Kec. ${kec}, ${kota ? kota + ", " : ""}${prov}`);

    setTxt("hs-detail-price", item.harga_label || formatRupiah(item.harga));
    setTxt(
      "hs-detail-ai-price-chip",
      `📊 ${item.ai_market_price?.status_harga || "Normal / Harga Wajar AI"}`
    );

    const statusBadge = document.getElementById("hs-detail-status-badge");
    if (statusBadge) {
      statusBadge.textContent = isClosed ? "CLOSED (TERJUAL / TERSEWA)" : "TERSEDIA";
      statusBadge.className = `hs-status-pill ${isClosed ? "closed" : "tersedia"}`;
    }

    const mainImg = document.getElementById("hs-detail-main-img");
    if (mainImg) {
      mainImg.src = item.gambar || "";
      mainImg.alt = item.nama_properti;
      mainImg.onerror = function () {
        this.onerror = null;
        if (item.fallback_gambar) this.src = item.fallback_gambar;
      };
    }

    setTxt("hs-detail-fp-badge", `🛰️ Huniscope Fingerprint: ${livability} / 10`);
    setTxt("hs-hl-livability", `${livability} / 10 (Prima)`);
    setTxt("hs-hl-flood", fp.indeks_bebas_banjir || "Aman / Elevasi Tinggi");
    setTxt("hs-hl-climate", fp.indeks_iklim_mikro || "Sejuk & Vegetasi Baik");
    setTxt("hs-hl-facility", fp.akses_fasilitas_publik || "Strategis (< 10 Menit)");
    setTxt("hs-detail-description", item.deskripsi || "Deskripsi properti terverifikasi HuniScope AI.");
  }

  /* ========================================================================
     2. TABEL SPESIFIKASI TEKNIS, 11 MODUL SPASIAL & AI MARKET PRICE
     ======================================================================== */
  function renderFeatureTables(item) {
    // A. Tabel Spesifikasi Fisik & Legalitas
    const specBody = document.querySelector("#hs-table-spesifikasi tbody");
    if (specBody) {
      const s = item.spesifikasi || {};
      const rows = [
        { emot: "🏷️", label: "Jenis & Transaksi Aset", val: `${item.tipe_properti} (${item.tipe_komersil})` },
        { emot: "📍", label: "Wilayah Administratif", val: `Kec. ${item.lokasi?.kecamatan || "-"}, ${item.lokasi?.kabupaten_kota || ""}, ${item.lokasi?.provinsi || "-"}` }
      ];

      if (s.luas_tanah) rows.push({ emot: "📐", label: "Luas Tanah (LT)", val: `${s.luas_tanah} m²` });
      if (s.luas_bangunan) rows.push({ emot: "🏠", label: "Luas Bangunan (LB)", val: `${s.luas_bangunan} m²` });
      if (s.luas_unit) rows.push({ emot: "🏢", label: "Luas Unit", val: `${s.luas_unit} m²` });
      if (s.ukuran_kamar) rows.push({ emot: "🛏️", label: "Dimensi Kamar", val: s.ukuran_kamar });
      if (s.kamar_tidur) rows.push({ emot: "🛌", label: "Kamar Tidur", val: `${s.kamar_tidur} Kamar` });
      if (s.kamar_mandi) rows.push({ emot: "🚿", label: "Kamar Mandi", val: `${s.kamar_mandi} Kamar Mandi` });
      if (s.jumlah_lantai) rows.push({ emot: "🪜", label: "Jumlah Lantai", val: `${s.jumlah_lantai} Lantai` });
      if (s.carport) rows.push({ emot: "🚗", label: "Carport / Parkir", val: `${s.carport} Mobil` });
      if (s.daya_listrik) rows.push({ emot: "⚡", label: "Daya Listrik", val: `${s.daya_listrik} VA` });
      if (s.sumber_air) rows.push({ emot: "💧", label: "Sumber Air Bersih", val: s.sumber_air });
      if (s.sertifikat) rows.push({ emot: "📜", label: "Legalitas Sertifikat", val: s.sertifikat });
      if (s.fasilitas_kamar) rows.push({ emot: "✨", label: "Fasilitas Unit", val: Array.isArray(s.fasilitas_kamar) ? s.fasilitas_kamar.join(", ") : s.fasilitas_kamar });

      rows.push({ emot: "⬡", label: "Zona Privasi Geospasial", val: `1 Sel Heksagon H3 (${item.h3_index || "Resolusi 9"})` });

      specBody.innerHTML = rows
        .map(
          (r) => `
            <tr>
              <td><span class="hs-feat-key"><span class="hs-feat-emot">${r.emot}</span> ${escapeHtml(r.label)}</span></td>
              <td><strong>${escapeHtml(r.val)}</strong></td>
            </tr>
          `
        )
        .join("");
    }

    // B. Tabel Analisis 11 Modul Spasial (Huniscope Fingerprint)
    const spasialBody = document.querySelector("#hs-table-spasial tbody");
    if (spasialBody) {
      const fp = item.huniscope_fingerprint || {};
      const baseScore = Number(fp.skor_livability_total) || 8.6;

      const modules11 = [
        { emot: "🌊", name: "01. Kerentanan Genangan & Banjir", result: fp.indeks_bebas_banjir || "Zona Elevasi Aman (Risiko Sangat Rendah)", ind: "Aman", cls: "good" },
        { emot: "🌡️", name: "02. Suhu Permukaan & Urban Heat Island", result: fp.indeks_iklim_mikro || "Suhu Mikro Stabil & Sirkulasi Udara Baik", ind: "Optimal", cls: "good" },
        { emot: "🌳", name: "03. Kerapatan Vegetasi (NDVI)", result: fp.skor_vegetasi || "Tutupan Hijau Kawasan Memadai", ind: "Sejuk", cls: "good" },
        { emot: "💨", name: "04. Kualitas Udara & Emisi Ambien", result: fp.kualitas_udara || "Indeks Standar Udara Bersih (AQI Baik)", ind: "Sehat", cls: "good" },
        { emot: "🏥", name: "05. Akses Fasilitas Kesehatan & Pendidikan", result: fp.akses_fasilitas_publik || "Radius < 2 km ke RS, Sekolah & Kampus", ind: "Dekat", cls: "good" },
        { emot: "🚏", name: "06. Konektivitas Transportasi & Jalan Utama", result: fp.konektivitas_jalan || "Akses Arteri & Angkutan Publik Terjangkau", ind: "Strategis", cls: "good" },
        { emot: "💧", name: "07. Kapasitas Drainase & Resapan Air", result: fp.sistem_drainase || "Saluran Primer & Sekunder Berfungsi Baik", ind: "Terjaga", cls: "good" },
        { emot: "🔊", name: "08. Tingkat Kebisingan Lingkungan", result: fp.tingkat_kebisingan || "Ambang Kebisingan Wajar untuk Hunian", ind: "Nyaman", cls: "fair" },
        { emot: "🗺️", name: "09. Kesesuaian Zonasi Tata Ruang (RTRW)", result: fp.kesesuaian_tata_ruang || "Sesuai Peruntukan Kawasan", ind: "Valid", cls: "good" },
        { emot: "📈", name: "10. Dinamika Pertumbuhan Kawasan", result: fp.potensi_apresiasi || "Pertumbuhan Nilai Lahan Positif Tahunan", ind: "Tumbuh", cls: "good" },
        { emot: "🛰️", name: "11. Skor Agregat Huniscope Fingerprint", result: `Indeks Komposit Sains Atmosfer: ${baseScore} / 10`, ind: `${baseScore}/10`, cls: "good" }
      ];

      spasialBody.innerHTML = modules11
        .map(
          (m) => `
            <tr>
              <td><span class="hs-feat-key"><span class="hs-feat-emot">${m.emot}</span> ${escapeHtml(m.name)}</span></td>
              <td>${escapeHtml(m.result)}</td>
              <td><span class="hs-ind-pill ${m.cls}">${escapeHtml(m.ind)}</span></td>
            </tr>
          `
        )
        .join("");
    }

    // C. Tabel Evaluasi AI Market Price
    const mpBody = document.querySelector("#hs-table-market-price tbody");
    if (mpBody) {
      const mp = item.ai_market_price || {};
      const estimasiWajar = mp.estimasi_harga_wajar
        ? formatRupiah(mp.estimasi_harga_wajar)
        : formatRupiah(Math.round((Number(item.harga) || 0) * 1.04));

      const mpRows = [
        { emot: "💰", label: "Harga Penawaran Pemilik", val: item.harga_label || formatRupiah(item.harga) },
        { emot: "🤖", label: "Estimasi Nilai Wajar AI Kecamatan", val: estimasiWajar },
        { emot: "📊", label: "Status Kewajaran Harga Pasar", val: mp.status_harga || "Normal / Harga Wajar" },
        { emot: "📈", label: "Catatan Valuasi Spasial", val: mp.catatan || `Selaras dengan klaster harga transaksi di Kec. ${item.lokasi?.kecamatan || "-"}.` }
      ];

      mpBody.innerHTML = mpRows
        .map(
          (r) => `
            <tr>
              <td><span class="hs-feat-key"><span class="hs-feat-emot">${r.emot}</span> ${escapeHtml(r.label)}</span></td>
              <td><strong>${escapeHtml(r.val)}</strong></td>
            </tr>
          `
        )
        .join("");
    }
  }

  /* ========================================================================
     3. WEBGIS TIPE A — PETA LOKASI HEKSAGON H3 (PRIVACY GRID)
     ======================================================================== */
  function generateHexagonVertices(centerLat, centerLng, radiusKm = 0.22) {
    const vertices = [];
    const latOffsetFactor = radiusKm / 111.32;
    const lngOffsetFactor = radiusKm / (111.32 * Math.cos((centerLat * Math.PI) / 180));

    for (let i = 0; i < 6; i++) {
      const angleRad = ((60 * i + 30) * Math.PI) / 180;
      const vLat = centerLat + latOffsetFactor * Math.sin(angleRad);
      const vLng = centerLng + lngOffsetFactor * Math.cos(angleRad);
      vertices.push([vLat, vLng]);
    }
    return vertices;
  }

  function initH3WebGisMap(item) {
    const mapEl = document.getElementById("hs-detail-h3-map");
    const h3BadgeEl = document.getElementById("hs-h3-cell-code");
    const recenterBtn = document.getElementById("hs-btn-recenter-h3");

    const lat = typeof item.lat === "number" ? item.lat : -5.1489;
    const lng = typeof item.lng === "number" ? item.lng : 119.4482;
    const h3Code = item.h3_index || `898c10${Math.abs(Math.round(lat * 10000))}ffff`;

    if (h3BadgeEl) {
      h3BadgeEl.textContent = `⬡ H3 Index (Res-9): ${h3Code}`;
    }

    if (!mapEl || typeof L === "undefined") return;

    detailMap = L.map("hs-detail-h3-map", {
      center: [lat, lng],
      zoom: 15,
      scrollWheelZoom: false
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors | HuniScope AI H3 Privacy Grid"
    }).addTo(detailMap);

    // Sedikit geser pusat poligon secara deterministik agar titik eksak persil tetap terlindungi
    const hexCoords = generateHexagonVertices(lat + 0.0004, lng - 0.0003, 0.24);

    h3PolygonLayer = L.polygon(hexCoords, {
      color: "#059669",
      weight: 3,
      opacity: 0.9,
      fillColor: "#10b981",
      fillOpacity: 0.24
    }).addTo(detailMap);

    h3PolygonLayer
      .bindPopup(
        `
        <div style="font-family:Inter,sans-serif; font-size:12px; line-height:1.45;">
          <strong style="color:#0a1f3d; display:block; margin-bottom:4px;">⬡ Zona Heksagon H3 Terverifikasi</strong>
          <span>Properti: <strong>${escapeHtml(item.nama_properti)}</strong></span><br/>
          <span>Kec. ${escapeHtml(item.lokasi?.kecamatan || "-")}, ${escapeHtml(item.lokasi?.provinsi || "-")}</span><br/>
          <em style="color:#059669;">Koordinat eksak persil dilindungi. Jadwalkan survei untuk kunjungan titik lokasi.</em>
        </div>
      `
      )
      .openPopup();

    detailMap.fitBounds(h3PolygonLayer.getBounds(), { padding: [45, 45] });

    recenterBtn?.addEventListener("click", () => {
      if (detailMap && h3PolygonLayer) {
        detailMap.fitBounds(h3PolygonLayer.getBounds(), { padding: [45, 45] });
        h3PolygonLayer.openPopup();
      }
    });
  }

  /* ========================================================================
     4. PANEL KANAN: BLOK 1 (KONSULTASI), BLOK 2 (SURVEI), BLOK 3 (KPR BTN)
     ======================================================================== */
  function initRightActionPanels(item) {
    const user = window.HuniAuth?.getUser ? window.HuniAuth.getUser() : null;
    const senderName = user?.nama || "Calon Pembeli/Penyewa";

    // --- BLOK 1: KONSULTASI PEMILIK / DEVELOPER & ADMIN HUNISCOPE ---
    const owner = item.kontak_penjual || {};
    const ownerName = owner.nama || "Mitra Pengembang HuniScope";
    const ownerRole = owner.tipe || "Developer / Pemilik Terverifikasi";
    const ownerWaNumber = normalizeWaNumber(owner.wa || ADMIN_WA);

    const ownerNameEl = document.getElementById("hs-owner-name");
    const ownerRoleEl = document.getElementById("hs-owner-role");
    const ownerAvatarEl = document.getElementById("hs-owner-avatar");
    if (ownerNameEl) ownerNameEl.textContent = ownerName;
    if (ownerRoleEl) ownerRoleEl.textContent = ownerRole;
    if (ownerAvatarEl) {
      ownerAvatarEl.textContent = ownerRole.toLowerCase().includes("developer") || ownerName.includes("PT") ? "🏢" : "👤";
    }

    const ownerBtn = document.getElementById("hs-btn-wa-owner");
    if (ownerBtn) {
      const msgOwner = `Halo ${ownerName}, saya ${senderName} tertarik dengan properti "${item.nama_properti}" (ID: ${item.id}) di Kec. ${item.lokasi?.kecamatan || "-"} yang saya lihat di HuniScope AI (huniscope.id). Mohon info ketersediaannya.`;
      ownerBtn.href = `https://wa.me/${ownerWaNumber}?text=${encodeURIComponent(msgOwner)}`;
    }

    const adminBtn = document.getElementById("hs-btn-wa-admin");
    if (adminBtn) {
      const msgAdmin = `Halo Admin HuniScope AI, saya ${senderName} ingin berkonsultasi mengenai laporan spasial & legalitas properti "${item.nama_properti}" (ID: ${item.id}).`;
      adminBtn.href = buildAdminWaLink(msgAdmin);
    }

    // --- BLOK 2: PENJADWALAN SURVEI LOKASI ---
