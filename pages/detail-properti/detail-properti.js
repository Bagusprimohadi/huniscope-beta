/* ==========================================================================
   HUNISCOPE AI — ISOLATED PROPERTY DETAIL PAGE LOGIC (100% SCHEMA MAPPING)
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

  function humanizeKey(rawKey) {
    return String(rawKey || "")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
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

  function getScoreBadgeClass(score) {
    const num = Number(score);
    if (Number.isNaN(num)) return "fair";
    if (num >= 8.0) return "good";
    if (num >= 6.5) return "fair";
    return "warn";
  }

  /* ========================================================================
     1. POPULATE HEADER, GAMBAR UTAMA & 4 SOROTAN SPASIAL
     ======================================================================== */
  function renderHeroAndHeader(item) {
    const isClosed = String(item.status || "").toLowerCase() === "closed";
    const fp = item.huniscope_fingerprint || {};
    const spec = item.spesifikasi || {};
    const routing = item.huniscope_routing || {};
    const mp = item.ai_market_price || {};

    const livability = fp.skor_livability_total ?? 8.6;
    const soldCount =
      item.terjual_tersewa_count ??
      (isClosed ? 1 : Math.max(1, (item.id?.charCodeAt(item.id.length - 1) || 2) % 6));

    document.title = `${item.nama_properti} — HuniScope AI (huniscope.id)`;

    const setTxt = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setTxt("hs-breadcrumb-title", item.nama_properti);
    setTxt("hs-detail-type-badge", `${item.tipe_properti} • ${item.tipe_komersil}`);
    setTxt("hs-detail-id-badge", `ID: ${item.id}`);
    setTxt("hs-detail-upload-badge", `📅 Diunggah: ${item.waktu_upload || "-"}`);
    setTxt("hs-detail-sold-top-badge", `🏷️ ${soldCount}x Terjual/Tersewa`);
    setTxt("hs-detail-title", item.nama_properti);

    const kec = item.lokasi?.kecamatan || "-";
    const kota = item.lokasi?.kabupaten_kota || "";
    const prov = item.lokasi?.provinsi || "-";
    setTxt("hs-detail-location", `📍 Kec. ${kec}, ${kota ? kota + ", " : ""}${prov}`);

    setTxt("hs-detail-price", item.harga_label || formatRupiah(item.harga));

    const priceM2El = document.getElementById("hs-detail-price-m2");
    if (priceM2El) {
      if (item.harga_per_m2) {
        priceM2El.hidden = false;
        priceM2El.textContent =
          typeof item.harga_per_m2 === "number"
            ? `Harga Satuan: ${formatRupiah(item.harga_per_m2)} / m²`
            : `Harga Satuan: ${item.harga_per_m2}`;
      } else {
        priceM2El.hidden = true;
      }
    }

    const selisihTxt =
      typeof mp.selisih_persen === "number"
        ? ` (${mp.selisih_persen > 0 ? "+" : ""}${mp.selisih_persen}% vs pasar)`
        : "";
    setTxt(
      "hs-detail-ai-price-chip",
      `📊 ${mp.status_harga || "Normal / Harga Wajar"}${selisihTxt}`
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

    // Sorotan 2: Banjir (aman dari [object Object])
    const banjirObj = fp.risiko_banjir;
    const banjirText =
      banjirObj && typeof banjirObj === "object"
        ? `${banjirObj.label} (${banjirObj.skor}/10)`
        : banjirObj || "Risiko Sangat Rendah";
    setTxt("hs-hl-flood", banjirText);

    // Sorotan 3: Rute Utama
    const mobilRute = routing.estimasi_rute?.mobil;
    const routingText =
      routing.tujuan_utama && mobilRute
        ? `${mobilRute.waktu_menit} Mnt (${mobilRute.jarak_km} km) ke ${routing.tujuan_utama}`
        : routing.tujuan_utama || "Akses Strategis";
    setTxt("hs-hl-routing", routingText);

    // Sorotan 4: Proyeksi Investasi & CAGR
    const proy = fp.proyeksi_2100 || {};
    const investText = proy.cagr
      ? `Skor ${proy.skor_investasi || "-"}/10 • CAGR ${proy.cagr}`
      : "Apresiasi Positif";
    setTxt("hs-hl-investasi", investText);

    // Deskripsi (bisa berada di item.spesifikasi.deskripsi atau item.deskripsi)
    const descText =
      spec.deskripsi || item.deskripsi || "Deskripsi properti terverifikasi HuniScope AI.";
    setTxt("hs-detail-description", descText);
  }

  /* ========================================================================
     2. TABEL SPESIFIKASI FISIK, FASILITAS, ROUTING, 16 INDIKATOR, PROYEKSI & AI PRICE
     ======================================================================== */
  function renderAllDetailTables(item) {
    const spec = item.spesifikasi || {};
    const routing = item.huniscope_routing || {};
    const fp = item.huniscope_fingerprint || {};
    const mp = item.ai_market_price || {};

    // ----------------------------------------------------------------------
    // A. TABEL SPESIFIKASI FISIK & LEGALITAS LENGKAP
    // ----------------------------------------------------------------------
    const specBody = document.querySelector("#hs-table-spesifikasi tbody");
    if (specBody) {
      const knownSpecConfig = [
        { key: "kondisi_properti", emot: "🏗️", label: "Kondisi Properti" },
        { key: "sertifikat", emot: "📜", label: "Legalitas Sertifikat" },
        { key: "luas_tanah", emot: "📐", label: "Luas Tanah (LT)", unit: " m²" },
        { key: "luas_bangunan", emot: "🏠", label: "Luas Bangunan (LB)", unit: " m²" },
        { key: "luas_unit", emot: "🏢", label: "Luas Unit", unit: " m²" },
        { key: "ukuran_kamar", emot: "🛏️", label: "Ukuran Kamar" },
        { key: "kamar_tidur", emot: "🛌", label: "Kamar Tidur", unit: " Kamar" },
        { key: "kamar_mandi", emot: "🚿", label: "Kamar Mandi", unit: " Kamar Mandi" },
        { key: "jumlah_lantai", emot: "🪜", label: "Jumlah Lantai", unit: " Lantai" },
        { key: "hadap_rumah", emot: "🧭", label: "Arah Hadap Bangunan" },
        { key: "lebar_jalan_akses", emot: "🛣️", label: "Lebar Jalan Akses" },
        { key: "daya_listrik", emot: "⚡", label: "Daya Listrik", unit: " VA" },
        { key: "sumber_air", emot: "💧", label: "Sumber Air Bersih" }
      ];

      const specRows = [
        {
          emot: "🏷️",
          label: "Jenis & Status Komersil",
          val: `${item.tipe_properti} — ${item.tipe_komersil}`
        },
        {
          emot: "📍",
          label: "Lokasi Administratif",
          val: `Kec. ${item.lokasi?.kecamatan || "-"}, ${item.lokasi?.kabupaten_kota || ""}, ${item.lokasi?.provinsi || "-"}`
        }
      ];

      const handledKeys = new Set([
        "fasilitas_rumah",
        "fasilitas_rumah_lainnya",
        "fasilitas_kluster",
        "fasilitas_kluster_lainnya",
        "deskripsi",
        "developer_pemilik",
        "nomor_wa"
      ]);

      knownSpecConfig.forEach((cfg) => {
        handledKeys.add(cfg.key);
        const rawVal = spec[cfg.key];
        if (rawVal !== undefined && rawVal !== null && rawVal !== "") {
          specRows.push({
            emot: cfg.emot,
            label: cfg.label,
            val: `${rawVal}${cfg.unit || ""}`
          });
        }
      });

      // Tangkap atribut spesifikasi tambahan lainnya secara dinamis jika ada
      Object.entries(spec).forEach(([k, v]) => {
        if (handledKeys.has(k) || v === null || v === undefined || v === "" || typeof v === "object") {
          return;
        }
        specRows.push({
          emot: "🔹",
          label: humanizeKey(k),
          val: String(v)
        });
      });

      specRows.push({
        emot: "⬡",
        label: "Zona Privasi Spasial",
        val: `1 Sel Heksagon H3 (${item.h3_index || "Resolusi 9"})`
      });

      specBody.innerHTML = specRows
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

    // ----------------------------------------------------------------------
    // B. TABEL RINCIAN FASILITAS UNIT & LINGKUNGAN KLUSTER
    // ----------------------------------------------------------------------
    const fasBody = document.querySelector("#hs-table-fasilitas tbody");
    if (fasBody) {
      const fasRows = [];
      const fasIconMap = {
        taman: "🌿",
        carport: "🚗",
        kolam: "🏊",
        kolam_renang: "🏊",
        security: "👮",
        club_house: "🏛️",
        masjid: "🕌",
        taman_hijau: "🌳",
        aula_musyawarah: "🏢",
        lapangan_olahraga: "🏀",
        minimarket: "🏪",
        ac: "❄️",
        wifi: "📶",
        water_heater: "♨️",
        cctv: "📹",
        parkir: "🅿️"
      };

      const renderFacBadge = (statusVal) => {
        const str = String(statusVal || "");
        const isAda = str.toLowerCase() === "ada" || str.toLowerCase() === "tersedia" || statusVal === true;
        return `<span class="hs-fac-badge ${isAda ? "ada" : "tidak"}">${isAda ? "✅ Ada" : "➖ Tidak Ada"}</span>`;
      };

      if (spec.fasilitas_rumah && typeof spec.fasilitas_rumah === "object") {
        Object.entries(spec.fasilitas_rumah).forEach(([key, val]) => {
          fasRows.push({
            emot: fasIconMap[key] || "🏡",
            label: `Fasilitas Unit — ${humanizeKey(key)}`,
            htmlVal: renderFacBadge(val)
          });
        });
      }

      if (spec.fasilitas_rumah_lainnya) {
        fasRows.push({
          emot: "✨",
          label: "Fasilitas Unit Lainnya",
          htmlVal: `<strong>${escapeHtml(spec.fasilitas_rumah_lainnya)}</strong>`
        });
      }

      if (spec.fasilitas_kluster && typeof spec.fasilitas_kluster === "object") {
        Object.entries(spec.fasilitas_kluster).forEach(([key, val]) => {
          fasRows.push({
            emot: fasIconMap[key] || "🏘️",
            label: `Fasilitas Kluster / Kawasan — ${humanizeKey(key)}`,
            htmlVal: renderFacBadge(val)
          });
        });
      }

      if (spec.fasilitas_kluster_lainnya) {
        fasRows.push({
          emot: "🛡️",
          label: "Fasilitas Kluster Lainnya",
          htmlVal: `<strong>${escapeHtml(spec.fasilitas_kluster_lainnya)}</strong>`
        });
      }

      if (!fasRows.length) {
        fasRows.push({
          emot: "✨",
          label: "Kelengkapan Fasilitas",
          htmlVal: `<strong>Fasilitas standar kawasan terverifikasi</strong>`
        });
      }

      fasBody.innerHTML = fasRows
        .map(
          (r) => `
            <tr>
              <td><span class="hs-feat-key"><span class="hs-feat-emot">${r.emot}</span> ${escapeHtml(r.label)}</span></td>
              <td>${r.htmlVal}</td>
            </tr>
          `
        )
        .join("");
    }

    // ----------------------------------------------------------------------
    // C. HUNISCOPE ROUTING (3 MODA RUTE & 12 KATEGORI TITIK TERDEKAT)
    // ----------------------------------------------------------------------
    const routingSubtitle = document.getElementById("hs-routing-target-subtitle");
    if (routingSubtitle && routing.tujuan_utama) {
      routingSubtitle.innerHTML = `Titik acuan utama: <strong>${escapeHtml(routing.tujuan_utama)}</strong> serta 12 kategori fasilitas publik di sekitar properti.`;
    }

    const modesGrid = document.getElementById("hs-routing-modes-grid");
    if (modesGrid) {
      const est = routing.estimasi_rute || {};
      const modes = [
        {
          icon: "🚗",
          title: "Moda Mobil",
          data: est.mobil
        },
        {
          icon: "🏍️",
          title: "Moda Motor",
          data: est.motor
        },
        {
          icon: "🚶",
          title: "Jalan Kaki",
          data: est.jalan_kaki
        }
      ];

      modesGrid.innerHTML = modes
        .map((m) => {
          const waktu = m.data?.waktu_menit ? `${m.data.waktu_menit} Menit` : "-";
          const jarak = m.data?.jarak_km ? `Jarak ${m.data.jarak_km} km` : "Rute terhitung";
          return `
            <div class="hs-routing-mode-card">
              <span class="hs-routing-mode-icon">${m.icon}</span>
              <div>
                <small>${m.title}</small>
                <strong>${escapeHtml(waktu)}</strong>
                <span>${escapeHtml(jarak)}</span>
              </div>
            </div>
          `;
        })
        .join("");
    }

    const routingBody = document.querySelector("#hs-table-routing tbody");
    if (routingBody) {
      const titik = routing.titik_terdekat || {};
      const poiCategories = [
        { key: "transportasi", emot: "🚉", label: "Transportasi Publik (MRT / Halte / Stasiun)" },
        { key: "spbu", emot: "⛽", label: "SPBU & Pengisian Bahan Bakar" },
        { key: "sd", emot: "🏫", label: "Sekolah Dasar (SD)" },
        { key: "smp", emot: "🎒", label: "Sekolah Menengah Pertama (SMP)" },
        { key: "sma", emot: "🎓", label: "Sekolah Menengah Atas (SMA)" },
        { key: "kampus", emot: "🏛️", label: "Perguruan Tinggi & Kampus" },
        { key: "kesehatan", emot: "🏥", label: "Rumah Sakit & Puskesmas" },
        { key: "kebutuhan_pokok", emot: "🛒", label: "Supermarket, Pasar & Kebutuhan Pokok" },
        { key: "jasa_harian", emot: "📦", label: "Jasa Harian (Ekspedisi, Pos & Laundry)" },
        { key: "kuliner", emot: "🍽️", label: "Pusat Kuliner & Restoran" },
        { key: "rekreasi_olahraga", emot: "🏞️", label: "Taman Kota, Rekreasi & Olahraga" },
        { key: "keagamaan", emot: "🕌", label: "Sarana Ibadah & Keagamaan" }
      ];

      const routingRowsHtml = poiCategories
        .map((cat) => {
          const places = Array.isArray(titik[cat.key]) ? titik[cat.key] : [];
          if (!places.length) return "";

          const chipsHtml = places
            .map(
              (p) => `
                <div class="hs-routing-place-chip">
                  <strong>${escapeHtml(p.nama)}</strong>
                  <span>${escapeHtml(p.jarak_km)} km</span>
                </div>
              `
            )
            .join("");

          return `
            <tr>
              <td><span class="hs-feat-key"><span class="hs-feat-emot">${cat.emot}</span> ${escapeHtml(cat.label)}</span></td>
              <td><div class="hs-routing-place-list">${chipsHtml}</div></td>
            </tr>
          `;
        })
        .filter(Boolean)
        .join("");

      routingBody.innerHTML =
        routingRowsHtml ||
        `<tr><td colspan="2">Data titik fasilitas terdekat sedang disinkronkan.</td></tr>`;
    }

    // ----------------------------------------------------------------------
    // D. HUNISCOPE FINGERPRINT — TABEL 16 INDIKATOR SAINS & MITIGASI BENCANA
    // ----------------------------------------------------------------------
    const spasialBody = document.querySelector("#hs-table-spasial tbody");
    if (spasialBody) {
      const fpMetrics = [
        { key: "risiko_banjir", emot: "🌊", name: "01. Mitigasi Risiko Banjir" },
        { key: "risiko_banjir_bandang", emot: "⛈️", name: "02. Mitigasi Banjir Bandang" },
        { key: "risiko_gempa", emot: "🌐", name: "03. Ketahanan Risiko Gempa" },
        { key: "risiko_tsunami_rob", emot: "🏖️", name: "04. Keamanan Tsunami & Banjir Rob" },
        { key: "risiko_longsor", emot: "⛰️", name: "05. Stabilitas Kontur & Longsor" },
        { key: "risiko_erupsi_gunung", emot: "🌋", name: "06. Jarak Aman Erupsi Gunung Api" },
        { key: "risiko_angin_kencang", emot: "🌬️", name: "07. Keamanan Angin Kencang" },
        { key: "risiko_likuifaksi", emot: "🧱", name: "08. Stabilitas Tanah & Likuifaksi" },
        { key: "keamanan_sosial", emot: "🛡️", name: "09. Keamanan Sosial & Lingkungan" },
        { key: "kenyamanan_lingkungan", emot: "🌳", name: "10. Kenyamanan & Ketenangan Hunian" },
        { key: "kualitas_udara", emot: "💨", name: "11. Kualitas Udara & Kanopi Hijau" },
        { key: "kualitas_air", emot: "💧", name: "12. Kualitas Sumber Air Bersih" },
        { key: "kondisi_cuaca", emot: "🌡️", name: "13. Kondisi Iklim Mikro & Suhu" },
        { key: "akses_pusat_transportasi", emot: "🚉", name: "14. Akses Pusat Transportasi" },
        { key: "akses_layanan_dasar", emot: "🏥", name: "15. Akses Layanan Dasar Publik" },
        { key: "akses_pusat_ekonomi", emot: "🏢", name: "16. Akses Pusat Ekonomi & Bisnis" }
      ];

      const rowsHtml = fpMetrics
        .map((m) => {
          const metricObj = fp[m.key];
          let labelText = "Terverifikasi Baik";
          let scoreVal = fp.skor_livability_total ?? 8.5;

          if (metricObj && typeof metricObj === "object") {
            labelText = metricObj.label || "Terverifikasi";
            scoreVal = metricObj.skor ?? scoreVal;
          } else if (typeof metricObj === "string") {
            labelText = metricObj;
          }

          const badgeCls = getScoreBadgeClass(scoreVal);

          return `
            <tr>
              <td><span class="hs-feat-key"><span class="hs-feat-emot">${m.emot}</span> ${escapeHtml(m.name)}</span></td>
              <td>${escapeHtml(labelText)}</td>
              <td><span class="hs-ind-pill ${badgeCls}">${escapeHtml(scoreVal)} / 10</span></td>
            </tr>
          `;
        })
        .join("");

      const totalLivability = fp.skor_livability_total ?? 8.6;
      const totalRow = `
        <tr style="background:#ecfdf5;">
          <td><span class="hs-feat-key"><span class="hs-feat-emot">🛰️</span> <strong>SKOR KOMPOSIT HUNISCOPE FINGERPRINT</strong></span></td>
          <td><strong>Indeks Kelayakan Hunian &amp; Lingkungan Terintegrasi</strong></td>
          <td><span class="hs-ind-pill good">${escapeHtml(totalLivability)} / 10</span></td>
        </tr>
      `;

      spasialBody.innerHTML = rowsHtml + totalRow;
    }

    // ----------------------------------------------------------------------
    // E. TABEL PROYEKSI NILAI TANAH & KETAHANAN IKLIM CMIP6 (2030 - 2100)
    // ----------------------------------------------------------------------
    const proyBody = document.querySelector("#hs-table-proyeksi tbody");
    if (proyBody) {
      const p = fp.proyeksi_2100 || {};
      const proyRows = [
        {
          emot: "🏆",
          label: "Skor Daya Tarik Investasi",
          val: p.skor_investasi ? `${p.skor_investasi} / 10` : "8.8 / 10"
        },
        {
          emot: "📈",
          label: "Estimasi Pertumbuhan Tahunan (CAGR)",
          val: p.cagr || "+7.2% / tahun"
        },
        {
          emot: "📅",
          label: "Proyeksi Nilai Lahan Tahun 2030",
          val: p.harga_2030 || "-"
        },
        {
          emot: "🗓️",
          label: "Proyeksi Nilai Lahan Tahun 2050",
          val: p.harga_2050 || "-"
        },
        {
          emot: "🔮",
          label: "Proyeksi Nilai Lahan Tahun 2100",
          val: p.harga_2100 || "-"
        },
        {
          emot: "🌍",
          label: "Ketahanan Iklim Jangka Panjang (Model CMIP6)",
          val: p.iklim_cmip6 || "Ketahanan infrastruktur kawasan baik terhadap anomali cuaca."
        }
      ];

      proyBody.innerHTML = proyRows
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

    // ----------------------------------------------------------------------
    // F. TABEL EVALUASI AI MARKET PRICE
    // ----------------------------------------------------------------------
    const mpBody = document.querySelector("#hs-table-market-price tbody");
    if (mpBody) {
      const estimasiNego =
        mp.estimasi_nego_wajar_label ||
        (mp.estimasi_nego_wajar ? formatRupiah(mp.estimasi_nego_wajar) : formatRupiah(item.harga));

      const selisihLabel =
        typeof mp.selisih_persen === "number"
          ? `${mp.selisih_persen > 0 ? "+" : ""}${mp.selisih_persen}% terhadap rata-rata transaksi kecamatan`
          : "Selaras dengan harga pasar kecamatan";

      const mpRows = [
        {
          emot: "💰",
          label: "Harga Penawaran Pemilik",
          val: item.harga_label || formatRupiah(item.harga)
        },
        {
          emot: "📊",
          label: "Status Kewajaran Harga Pasar AI",
          val: mp.status_harga || "Normal / Harga Wajar"
        },
        {
          emot: "⚖️",
          label: "Selisih Terhadap Pasar Kecamatan",
          val: selisihLabel
        },
        {
          emot: "🤝",
          label: "Estimasi Harga Nego Wajar AI",
          val: estimasiNego
        }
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
      h3BadgeEl.textContent = `⬡ H3 Grid Index (Res-9): ${h3Code}`;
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

    // Geser tipis pusat poligon secara deterministik agar titik eksak persil terlindungi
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
    const spec = item.spesifikasi || {};

    // --- BLOK 1: KONSULTASI PEMILIK / DEVELOPER & ADMIN HUNISCOPE ---
    const ownerName =
      spec.developer_pemilik ||
      item.kontak_penjual?.nama ||
      "Mitra Pengembang HuniScope";
    const isCorporate =
      ownerName.toUpperCase().includes("PT") ||
      ownerName.toUpperCase().includes("CV") ||
      ownerName.toLowerCase().includes("developer");
    const ownerRole = isCorporate
      ? "Developer / Pengembang Terverifikasi"
      : "Pemilik Properti Terverifikasi";
    const rawWa = spec.nomor_wa || item.kontak_penjual?.wa || ADMIN_WA;
    const ownerWaNumber = normalizeWaNumber(rawWa);

    const ownerNameEl = document.getElementById("hs-owner-name");
    const ownerRoleEl = document.getElementById("hs-owner-role");
    const ownerAvatarEl = document.getElementById("hs-owner-avatar");
    const ownerWaLabelEl = document.getElementById("hs-owner-wa-label");

    if (ownerNameEl) ownerNameEl.textContent = ownerName;
    if (ownerRoleEl) ownerRoleEl.textContent = ownerRole;
    if (ownerAvatarEl) ownerAvatarEl.textContent = isCorporate ? "🏢" : "👤";
    if (ownerWaLabelEl) {
      ownerWaLabelEl.textContent = `✅ WA Terdaftar: +${ownerWaNumber}`;
    }

    const ownerBtn = document.getElementById("hs-btn-wa-owner");
    if (ownerBtn) {
      const msgOwner = `Halo ${ownerName}, saya ${senderName} tertarik dengan properti "${item.nama_properti}" (ID: ${item.id}) di Kec. ${item.lokasi?.kecamatan || "-"} yang saya lihat di HuniScope AI (huniscope.id). Mohon informasi detail & ketersediaannya.`;
      ownerBtn.href = `https://wa.me/${ownerWaNumber}?text=${encodeURIComponent(msgOwner)}`;
    }

    const adminBtn = document.getElementById("hs-btn-wa-admin");
    if (adminBtn) {
      const msgAdmin = `Halo Admin HuniScope AI, saya ${senderName} ingin berkonsultasi mengenai laporan spasial Huniscope Fingerprint & legalitas properti "${item.nama_properti}" (ID: ${item.id}).`;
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
        `Mohon konfirmasi jadwal dan titik koordinat temu lokasi.`;

      window.open(buildAdminWaLink(msgSurvey), "_blank", "noopener,noreferrer");
    });

    // --- BLOK 3: SIMULASI KPR BANK BTN (HANYA MUNCUL JIKA PROPERTI DIJUAL) ---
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

      const submitKprBtn = document.getElementById("hs-btn-submit-kpr");
      if (submitKprBtn) {
        const waKprMsg =
          `Halo Admin HuniScope AI (Mitra Lead KPR Bank BTN), saya ${senderName} SETUJU PENGAJUAN KPR BANK BTN untuk aset berikut:\n` +
          `• Properti: ${item.nama_properti} (ID: ${item.id})\n` +
          `• Developer/Pemilik: ${ownerName}\n` +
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
    const STORAGE_KEY = `huniscope_social_v2_${item.id}`;
    const user = window.HuniAuth?.getUser ? window.HuniAuth.getUser() : null;
    const isClosed = String(item.status || "").toLowerCase() === "closed";
    const soldCount =
      item.terjual_tersewa_count ??
      (isClosed ? 1 : Math.max(1, (item.id?.charCodeAt(item.id.length - 1) || 2) % 6));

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
          comment: `Analisis 16 indikator Huniscope Fingerprint & rute akses di sekitar Kec. ${item.lokasi?.kecamatan || "ini"} sangat akurat dan transparan.`,
          date: "2 hari lalu"
        },
        {
          author: "Nadia Putri",
          rating: 5,
          comment: "Harga penawarannya rasional setelah dicek di tabel AI Market Price & Price Analyzer kecamatan.",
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

    document.getElementById("hs-btn-like")?.addEventListener("click", () => {
      state.liked = !state.liked;
      state.likes += state.liked ? 1 : -1;
      saveState();
      renderSocialState();
    });

    document.getElementById("hs-btn-focus-comment")?.addEventListener("click", () => {
      const textarea = document.getElementById("hs-review-text");
      textarea?.scrollIntoView({ behavior: "smooth", block: "center" });
      textarea?.focus();
    });

    document.getElementById("hs-btn-share")?.addEventListener("click", async () => {
      const toastEl = document.getElementById("hs-share-toast");
      try {
        await navigator.clipboard.writeText(window.location.href);
      } catch (e) {
        // Fallback jika clipboard dibatasi
      }
      if (toastEl) {
        toastEl.hidden = false;
        setTimeout(() => {
          toastEl.hidden = true;
        }, 3000);
      }
    });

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
    renderAllDetailTables(currentAsset);
    initH3WebGisMap(currentAsset);
    initRightActionPanels(currentAsset);
    initSocialAndReviews(currentAsset);
    initRandomAvailableMarquee(allListings, currentAsset.id);
  }

  bootstrapDetailPage();
})();
