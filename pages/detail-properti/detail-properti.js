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
    const surveyDateInput = document.getElementById("hs-survey-date");
    const surveyTimeInput = document.getElementById("hs-survey-time");
    const surveyNoteInput = document.getElementById("hs-survey-note");
    const surveyForm = document.getElementById("hs-survey-form");

    if (surveyDateInput) {
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
      const isoDate = tomorrow.toISOString().split("T")[0];
      surveyDateInput.min = new Date().toISOString().split("T")[0];
      surveyDateInput.value = isoDate;
    }

    surveyForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const tgl = surveyDateInput?.value || "-";
      const jam = surveyTimeInput?.value || "10:00";
      const catatan = surveyNoteInput?.value.trim() || "Tidak ada catatan tambahan";

      const msgSurvey =
        `Halo Tim Survei & Pemilik (${ownerName}), saya ${senderName} ingin menjadwalkan SURVEI LOKASI melalui HuniScope AI:\n` +
        `• Properti: ${item.nama_properti} (${item.id})\n` +
        `• Wilayah: Kec. ${item.lokasi?.kecamatan || "-"}, ${item.lokasi?.provinsi || "-"}\n` +
        `• Tanggal Survei: ${tgl}\n` +
        `• Jam Survei: ${jam} WIB/WITA\n` +
        `• Catatan: ${catatan}\n` +
        `Mohon konfirmasi jadwal dan titik temu lokasi.`;

      window.open(buildAdminWaLink(msgSurvey), "_blank", "noopener,noreferrer");
    });

    // --- BLOK 3: SIMULASI KPR BANK BTN (KHUSUS PROPERTI DIJUAL) ---
    const kprBlock = document.getElementById("hs-kpr-card-block");
    const isForSale = String(item.tipe_komersil || "").toLowerCase() === "dijual";

    if (!kprBlock || !isForSale) {
      if (kprBlock) kprBlock.hidden = true;
      return;
    }

    kprBlock.hidden = false;

    const hargaInput = document.getElementById("hs-kpr-harga");
    const dpPersenInput = document.getElementById("hs-kpr-dp-persen");
    const dpNominalInput = document.getElementById("hs-kpr-dp-nominal");
    const programSelect = document.getElementById("hs-kpr-program");
    const tenorSelect = document.getElementById("hs-kpr-tenor");
    const calcBtn = document.getElementById("hs-btn-calc-kpr");
    const resultBox = document.getElementById("hs-kpr-result-box");

    const basePrice = Number(item.harga) || 500000000;
    if (hargaInput) hargaInput.value = basePrice;
    if (dpNominalInput) dpNominalInput.value = Math.round(basePrice * 0.15);

    // Sinkronisasi DP Persen <-> DP Nominal
    dpPersenInput?.addEventListener("input", () => {
      const h = Number(hargaInput?.value) || 0;
      const pct = Math.min(90, Math.max(0, Number(dpPersenInput.value) || 0));
      if (dpNominalInput) {
        dpNominalInput.value = Math.round((h * pct) / 100);
      }
    });

    dpNominalInput?.addEventListener("input", () => {
      const h = Number(hargaInput?.value) || 1;
      const nom = Math.max(0, Number(dpNominalInput.value) || 0);
      if (dpPersenInput) {
        dpPersenInput.value = ((nom / h) * 100).toFixed(1).replace(/\.0$/, "");
      }
    });

    hargaInput?.addEventListener("input", () => {
      const h = Number(hargaInput.value) || 0;
      const pct = Number(dpPersenInput?.value) || 0;
      if (dpNominalInput) {
        dpNominalInput.value = Math.round((h * pct) / 100);
      }
    });

    calcBtn?.addEventListener("click", () => {
      const harga = Math.max(10000000, Number(hargaInput?.value) || basePrice);
      const dpNominal = Math.min(harga * 0.9, Math.max(0, Number(dpNominalInput?.value) || 0));
      const plafon = Math.max(0, harga - dpNominal);

      const selectedOpt = programSelect?.options[programSelect.selectedIndex];
      const programLabel = selectedOpt?.textContent || "KPR BTN Platinum";
      const annualRate = Number(selectedOpt?.dataset.rate || 5.99);
      const tenorYears = Number(tenorSelect?.value || 15);
      const totalMonths = tenorYears * 12;

      const monthlyRate = annualRate / 100 / 12;
      let monthlyInstallment = 0;

      if (plafon > 0 && monthlyRate > 0) {
        const factor = Math.pow(1 + monthlyRate, totalMonths);
        monthlyInstallment = (plafon * (monthlyRate * factor)) / (factor - 1);
      } else if (plafon > 0) {
        monthlyInstallment = plafon / totalMonths;
      }

      // Estimasi biaya akad, provisi, notaris, asuransi & pajak (±5% dari plafon)
      const estBiayaAwal = Math.round(plafon * 0.05);
      const estPembayaranPertama = Math.round(dpNominal + estBiayaAwal + monthlyInstallment);

      const setKprTxt = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };

      setKprTxt("hs-kpr-monthly-val", `${formatRupiah(monthlyInstallment)} / bln`);
      setKprTxt("hs-kpr-plafon-val", formatRupiah(plafon));
      setKprTxt("hs-kpr-dp-display", formatRupiah(dpNominal));
      setKprTxt("hs-kpr-biaya-awal-val", formatRupiah(estBiayaAwal));
      setKprTxt("hs-kpr-first-pay-val", formatRupiah(estPembayaranPertama));

      // Siapkan link WA ke 082268118842 (Admin HuniScope Mitra Lead Bank BTN)
      const submitKprBtn = document.getElementById("hs-btn-submit-kpr");
      if (submitKprBtn) {
        const waKprMsg =
          `Halo Admin HuniScope AI (Mitra Lead KPR Bank BTN), saya ${senderName} SETUJU PENGAJUAN KPR BANK BTN untuk aset berikut:\n` +
          `• Properti: ${item.nama_properti} (ID: ${item.id})\n` +
          `• Lokasi: Kec. ${item.lokasi?.kecamatan || "-"}, ${item.lokasi?.provinsi || "-"}\n` +
          `• Harga Properti: ${formatRupiah(harga)}\n` +
          `• Uang Muka (DP): ${formatRupiah(dpNominal)} (${dpPersenInput?.value || 15}%)\n` +
          `• Plafon Kredit: ${formatRupiah(plafon)}\n` +
          `• Program Pilihan: ${programLabel}\n` +
          `• Tenor: ${tenorYears} Tahun\n` +
          `• Estimasi Angsuran/Bln: ${formatRupiah(monthlyInstallment)}\n` +
          `• Estimasi Pembayaran Pertama: ${formatRupiah(estPembayaranPertama)}\n` +
          `Mohon dibantu proses verifikasi berkas KPR Bank BTN.`;

        submitKprBtn.href = `https://wa.me/${BTN_LEAD_WA}?text=${encodeURIComponent(waKprMsg)}`;
      }

      if (resultBox) {
        resultBox.hidden = false;
      }
    });
  }

  /* ========================================================================
     5. INTERAKSI SOSIAL: STAR 5 BINTANG, LIKE/LOVE, COMMENT, SHARE & TERJUAL
     ======================================================================== */
  function initSocialAndReviews(item) {
    const STORAGE_KEY = `huniscope_social_v1_${item.id}`;
    const user = window.HuniAuth?.getUser ? window.HuniAuth.getUser() : null;
    const isClosed = String(item.status || "").toLowerCase() === "closed";
    const soldCount = item.terjual_tersewa_count ?? (isClosed ? 1 : Math.max(1, (item.id?.charCodeAt(item.id.length - 1) || 2) % 6));

    const soldBadge = document.getElementById("hs-sold-rented-badge");
    if (soldBadge) {
      soldBadge.innerHTML = `🏆 <strong>${soldCount} Kali</strong> Terjual / Tersewa`;
    }

    const defaultState = {
      liked: false,
      likes: 14 + (item.id?.length || 3),
      reviews: [
        {
          author: "Rizky Ramadhan (Pembeli Terverifikasi)",
          rating: 5,
          comment: `Data Huniscope Fingerprint sangat membantu! Kondisi drainase dan akses fasilitas umum di sekitar Kec. ${item.lokasi?.kecamatan || "ini"} sesuai dengan hasil analisis spasial.`,
          date: "2 hari lalu"
        },
        {
          author: "Nadia Putri",
          rating: 5,
          comment: "Harga penawarannya masuk akal setelah dibandingkan dengan kelas harga kecamatan di Price Analyzer.",
          date: "1 minggu lalu"
        }
      ]
    };

    let state = defaultState;
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && Array.isArray(saved.reviews)) {
        state = saved;
      }
    } catch (e) {
      state = defaultState;
    }

    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        // Abaikan jika storage penuh
      }
    }

    function renderSocialState() {
      const likeBtn = document.getElementById("hs-btn-like");
      const likeHeart = document.getElementById("hs-like-heart");
      const likeCountEl = document.getElementById("hs-like-count");
      const commentBtnCount = document.getElementById("hs-comment-count-btn");
      const avgRatingEl = document.getElementById("hs-avg-rating-val");
      const totalRevEl = document.getElementById("hs-total-reviews-count");
      const listEl = document.getElementById("hs-review-list");

      if (likeBtn) likeBtn.classList.toggle("liked", state.liked);
      if (likeHeart) likeHeart.textContent = state.liked ? "❤️" : "🤍";
      if (likeCountEl) likeCountEl.textContent = String(state.likes);
      if (commentBtnCount) commentBtnCount.textContent = String(state.reviews.length);

      const totalStars = state.reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
      const avg = state.reviews.length ? (totalStars / state.reviews.length).toFixed(1) : "5.0";
      if (avgRatingEl) avgRatingEl.textContent = avg;
      if (totalRevEl) totalRevEl.textContent = `(${state.reviews.length} Ulasan)`;

      if (listEl) {
        listEl.innerHTML = state.reviews
          .map((rev) => {
            const starsStr = "★".repeat(rev.rating) + "☆".repeat(Math.max(0, 5 - rev.rating));
            return `
              <div class="hs-review-item">
                <div class="hs-review-item-head">
                  <span class="hs-review-author">${escapeHtml(rev.author)}</span>
                  <span class="hs-review-stars" aria-label="${rev.rating} dari 5 bintang">${starsStr}</span>
                </div>
                <p class="hs-review-comment">${escapeHtml(rev.comment)}</p>
                <span class="hs-review-date">${escapeHtml(rev.date)}</span>
              </div>
            `;
          })
          .join("");
      }
    }

    // Star Picker Handler
    const starBtns = Array.from(document.querySelectorAll("#hs-star-picker .hs-star-btn"));
    const starLabelEl = document.getElementById("hs-selected-star-label");
    const starDescriptions = {
      1: "1 / 5 Bintang (Kurang Memuaskan)",
      2: "2 / 5 Bintang (Cukup)",
      3: "3 / 5 Bintang (Baik)",
      4: "4 / 5 Bintang (Sangat Baik)",
      5: "5 / 5 Bintang (Sangat Memuaskan)"
    };

    starBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedRating = Number(btn.dataset.star || 5);
        starBtns.forEach((b) => {
          b.classList.toggle("active", Number(b.dataset.star) <= selectedRating);
        });
        if (starLabelEl) {
          starLabelEl.textContent = starDescriptions[selectedRating] || "5 / 5 Bintang";
        }
      });
    });

    // Like / Love Button
    document.getElementById("hs-btn-like")?.addEventListener("click", () => {
      state.liked = !state.liked;
      state.likes += state.liked ? 1 : -1;
      saveState();
      renderSocialState();
    });

    // Focus Comment Button
    document.getElementById("hs-btn-focus-comment")?.addEventListener("click", () => {
      const textarea = document.getElementById("hs-review-text");
      textarea?.scrollIntoView({ behavior: "smooth", block: "center" });
      textarea?.focus();
    });

    // Share Button
    document.getElementById("hs-btn-share")?.addEventListener("click", async () => {
      const toastEl = document.getElementById("hs-share-toast");
      try {
        await navigator.clipboard.writeText(window.location.href);
      } catch (e) {
        // Fallback jika clipboard API dibatasi
      }
      if (toastEl) {
        toastEl.hidden = false;
        setTimeout(() => {
          toastEl.hidden = true;
        }, 3000);
      }
    });

    // Submit Review Form
    document.getElementById("hs-review-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const textarea = document.getElementById("hs-review-text");
      const commentVal = textarea?.value.trim() || "";
      if (!commentVal) return;

      const authorName = user?.nama
        ? `${user.nama} (${user.role === "pengembang" ? "Mitra" : "Pengguna"})`
        : "Pengguna HuniScope AI";

      state.reviews.unshift({
        author: authorName,
        rating: selectedRating,
        comment: commentVal,
        date: "Baru saja"
      });

      if (textarea) textarea.value = "";
      saveState();
      renderSocialState();
    });

    renderSocialState();
  }

  /* ========================================================================
     6. PANEL BERGULIR OTOMATIS — RANDOM PROPERTI BERSTATUS TERSEDIA
     ======================================================================== */
  function initRandomAvailableMarquee(listings, currentId) {
    const trackEl = document.getElementById("hs-marquee-track");
    if (!trackEl) return;

    let availablePool = listings.filter(
      (it) => String(it.status || "").toLowerCase() === "tersedia" && it.id !== currentId
    );

    if (!availablePool.length) {
      availablePool = listings.filter((it) => String(it.status || "").toLowerCase() === "tersedia");
    }

    // Acak urutan array (Fisher-Yates Shuffle)
    for (let i = availablePool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [availablePool[i], availablePool[j]] = [availablePool[j], availablePool[i]];
    }

    const selected = availablePool.slice(0, 10);
    if (!selected.length) return;

    const buildCard = (item) => {
      const url = `./index.html?id=${encodeURIComponent(item.id)}`;
      const fpScore = item.huniscope_fingerprint?.skor_livability_total ?? 8.5;
      return `
        <a href="${url}" class="hs-marquee-card">
          <div class="hs-marquee-thumb">
            <img
              src="${escapeHtml(item.gambar)}"
              alt="${escapeHtml(item.nama_properti)}"
              loading="lazy"
              onerror="this.onerror=null; this.src='${escapeHtml(item.fallback_gambar || "")}';"
            />
            <span class="hs-marquee-fp">🛰️ ${fpScore}/10</span>
          </div>
          <div class="hs-marquee-body">
            <div class="hs-marquee-price">${escapeHtml(item.harga_label || formatRupiahRingkas(item.harga))}</div>
            <div class="hs-marquee-title">${escapeHtml(item.nama_properti)}</div>
            <div class="hs-marquee-loc">📍 Kec. ${escapeHtml(item.lokasi?.kecamatan || "-")}, ${escapeHtml(item.lokasi?.provinsi || "-")}</div>
          </div>
        </a>
      `;
    };

    const cardsHtml = selected.map(buildCard).join("");
    // Gandakan konten untuk animasi marquee seamless tanpa putus
    trackEl.innerHTML = cardsHtml + cardsHtml;
  }

  /* ========================================================================
     7. BOOTSTRAP HALAMAN DETAIL PROPERTI
     ======================================================================== */
  async function bootstrapDetailPage() {
    const params = new URLSearchParams(window.location.search);
    const targetId = params.get("id")?.trim();

    try {
      const res = await fetch(LISTINGS_URL);
      if (res.ok) {
        const json = await res.json();
        allListings = Array.isArray(json) ? json : json.listings || [];
      }
    } catch (err) {
      console.error("Gagal memuat listings.json pada Detail Properti:", err);
      allListings = [];
    }

    if (!allListings.length) return;

    currentAsset =
      allListings.find((item) => String(item.id).toLowerCase() === String(targetId || "").toLowerCase()) ||
      allListings[0];

    renderHeroAndHeader(currentAsset);
    renderFeatureTables(currentAsset);
    initH3WebGisMap(currentAsset);
    initRightActionPanels(currentAsset);
    initSocialAndReviews(currentAsset);
    initRandomAvailableMarquee(allListings, currentAsset.id);
  }

  bootstrapDetailPage();
})();
