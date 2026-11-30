/* ==========================================================================
   HUNISCOPE AI — ISOLATED DEVELOPER PARTNERSHIP & ALL PROPERTY DOCS LOGIC
   Connects to: Admin WA Verification & Partnership Onboarding (08119944511)
   ========================================================================== */

(() => {
  const ADMIN_WA = window.HUNISCOPE_CONFIG?.ADMIN_WA || "628119944511";

  // 16 Dokumen Persyaratan Lengkap untuk Semua Kategori Mitra & Jenis Properti
  const ALL_PROPERTY_DOCUMENTS = [
    // A. IDENTITAS & LEGALITAS BADAN USAHA / MITRA
    {
      no: 1,
      cat: "identitas",
      catLabel: "🪪 Identitas & Badan Usaha",
      catTone: "navy",
      name: "e-KTP & NPWP Pemilik / Direktur Penanggung Jawab",
      desc: "Validasi identitas sah pemilik sertifikat atau direksi perusahaan pengembang yang berwenang menandatangani kerja sama.",
      reqType: "wajib",
      reqLabel: "Wajib (Semua Mitra)"
    },
    {
      no: 2,
      cat: "identitas",
      catLabel: "🪪 Identitas & Badan Usaha",
      catTone: "navy",
      name: "Akta Pendirian PT/CV & SK Kemenkumham",
      desc: "Memastikan legalitas badan hukum perusahaan pengembang (Developer) yang memasarkan perumahan kluster atau kawasan.",
      reqType: "kondisional",
      reqLabel: "Wajib (Khusus PT/CV)"
    },
    {
      no: 3,
      cat: "identitas",
      catLabel: "🪪 Identitas & Badan Usaha",
      catTone: "navy",
      name: "NIB (OSS RBA) & NPWP Badan Usaha",
      desc: "Nomor Induk Berusaha bidang real estat/konstruksi/perantara perdagangan properti yang masih aktif.",
      reqType: "kondisional",
      reqLabel: "Wajib (PT/CV & Agen)"
    },
    {
      no: 4,
      cat: "identitas",
      catLabel: "🪪 Identitas & Badan Usaha",
      catTone: "navy",
      name: "Surat Kuasa Pemasaran / Listing Agreement",
      desc: "Surat penunjukan resmi dari pemilik/developer kepada agen atau broker properti agar terhindar dari klaim ganda.",
      reqType: "kondisional",
      reqLabel: "Wajib (Khusus Agen)"
    },

    // B. DOKUMEN RUMAH TAPAK & PERUMAHAN KLUSTER
    {
      no: 5,
      cat: "rumah",
      catLabel: "🏠 Rumah & Kluster",
      catTone: "emerald",
      name: "Sertifikat Hak Milik (SHM) atau SHGB Induk / Pecahan",
      desc: "Bukti kepemilikan sah atas tanah tempat bangunan rumah/kluster berdiri (untuk SHGB dicantumkan masa berlaku sertifikat).",
      reqType: "wajib",
      reqLabel: "Wajib (Rumah/Kluster)"
    },
    {
      no: 6,
      cat: "rumah",
      catLabel: "🏠 Rumah & Kluster",
      catTone: "emerald",
      name: "PBG (Persetujuan Bangunan Gedung) / IMB",
      desc: "Izin mendirikan bangunan sesuai fungsi hunian untuk memastikan kelayakan KPR Bank BTN dan kepatuhan tata ruang.",
      reqType: "wajib",
      reqLabel: "Wajib (Rumah/Kluster)"
    },
    {
      no: 7,
      cat: "rumah",
      catLabel: "🏠 Rumah & Kluster",
      catTone: "emerald",
      name: "Siteplan Kluster & Daftar Harga (Pricelist) Resmi",
      desc: "Peta tata letak blok/kavling kluster yang disahkan dinas terkait beserta daftar tipe unit, luas LT/LB, dan harga jual resmi.",
      reqType: "kondisional",
      reqLabel: "Wajib (Proyek Kluster)"
    },
    {
      no: 8,
      cat: "rumah",
      catLabel: "🏠 Rumah & Kluster",
      catTone: "emerald",
      name: "SPPT PBB Tahun Terakhir & Bukti Lunas (STTS)",
      desc: "Membuktikan tidak adanya tunggakan pajak bumi dan bangunan serta mencocokkan NJOP wilayah.",
      reqType: "wajib",
      reqLabel: "Wajib (Semua Aset)"
    },

    // C. DOKUMEN TANAH / LAHAN / KAVLING
    {
      no: 9,
      cat: "tanah",
      catLabel: "📐 Tanah / Kavling",
      catTone: "emerald",
      name: "Sertifikat Tanah (SHM / SHGB) & Gambar Situasi / Surat Ukur",
      desc: "Memuat batas-batas bidang tanah, luas total (m²), serta nomor identifikasi bidang (NIB) BPN yang sah.",
      reqType: "wajib",
      reqLabel: "Wajib (Tanah/Kavling)"
    },
    {
      no: 10,
      cat: "tanah",
      catLabel: "📐 Tanah / Kavling",
      catTone: "emerald",
      name: "Keterangan Zonasi Tata Ruang (KKPR / ITR RTRW)",
      desc: "Keterangan peruntukan lahan (permukiman, komersial, atau campuran) untuk dicocokkan dengan overlay tata ruang WebGIS.",
      reqType: "kondisional",
      reqLabel: "Disarankan / Lahan Luas"
    },

    // D. DOKUMEN APARTEMEN, RUKO KOMERSIAL & KOSAN
    {
      no: 11,
      cat: "komersial",
      catLabel: "🏢 Apartemen, Ruko & Kosan",
      catTone: "navy",
      name: "SHMSRS (Sertifikat Strata Title) / SHGB Ruko Komersial",
      desc: "Alas hak khusus untuk unit apartemen/rumah susun maupun bangunan ruko/komersial bertingkat.",
      reqType: "wajib",
      reqLabel: "Wajib (Apt & Ruko)"
    },
    {
      no: 12,
      cat: "komersial",
      catLabel: "🏢 Apartemen, Ruko & Kosan",
      catTone: "navy",
      name: "SLF (Sertifikat Laik Fungsi) & Bukti Bebas Tunggakan IPL",
      desc: "Memastikan bangunan gedung bertingkat/komersial laik fungsi serta bebas tunggakan iuran pengelolaan lingkungan.",
      reqType: "kondisional",
      reqLabel: "Khusus Apartemen/Gedung"
    },
    {
      no: 13,
      cat: "komersial",
      catLabel: "🏢 Apartemen, Ruko & Kosan",
      catTone: "navy",
      name: "Bukti Kepemilikan / Izin Operasional Kosan & Daftar Tarif Sewa",
      desc: "SHM/SHGB atau perjanjian kelola sah, rincian ukuran kamar, fasilitas (AC/WiFi/KM dalam), serta tarif sewa bulanan/tahunan.",
      reqType: "wajib",
      reqLabel: "Wajib (Kosan/Sewa)"
    },

    // E. DATA TEKNIS & SPASIAL HUNISCOPE FINGERPRINT
    {
      no: 14,
      cat: "spasial",
      catLabel: "🛰️ Data Teknis & Spasial",
      catTone: "emerald",
      name: "Titik Koordinat Presisi (Pin Google Maps / KML / Shapefile)",
      desc: "Digunakan sistem untuk menghitung 16 parameter Huniscope Fingerprint, jarak rute fasilitas, dan membungkus zona 1 Sel Heksagon H3.",
      reqType: "wajib",
      reqLabel: "Wajib (Semua Aset)"
    },
    {
      no: 15,
      cat: "spasial",
      catLabel: "🛰️ Data Teknis & Spasial",
      catTone: "emerald",
      name: "Minimal 5 Foto Asli Eksterior, Interior & Jalan Akses",
      desc: "Foto asli beresolusi tinggi tanpa watermark portal properti lain yang menampilkan fasad, interior, dan lebar jalan depan.",
      reqType: "wajib",
      reqLabel: "Wajib (Semua Aset)"
    },
    {
      no: 16,
      cat: "spasial",
      catLabel: "🛰️ Data Teknis & Spasial",
      catTone: "emerald",
      name: "Lembar Spesifikasi Fisik, Utilitas & Kontak WhatsApp PIC",
      desc: "Data lengkap LT/LB, KT/KM, daya listrik (VA), sumber air (PDAM/Sumur Bor), arah hadap, serta nomor WA resmi penerima lead.",
      reqType: "wajib",
      reqLabel: "Wajib (Semua Aset)"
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
     1. RENDER TABEL 16 DOKUMEN PERSYARATAN PROPERTI + FILTER TAB
     ======================================================================== */
  function renderDocumentsTable(filterCat = "all") {
    const tbody = document.getElementById("hs-docs-tbody");
    if (!tbody) return;

    const filtered =
      filterCat === "all"
        ? ALL_PROPERTY_DOCUMENTS
        : ALL_PROPERTY_DOCUMENTS.filter((d) => d.cat === filterCat);

    tbody.innerHTML = filtered
      .map(
        (doc) => `
          <tr>
            <td><strong>${String(doc.no).padStart(2, "0")}</strong></td>
            <td><span class="hs-doc-cat-pill ${doc.catTone}">${escapeHtml(doc.catLabel)}</span></td>
            <td><strong>${escapeHtml(doc.name)}</strong></td>
            <td>${escapeHtml(doc.desc)}</td>
            <td><span class="hs-req-badge ${doc.reqType}">${escapeHtml(doc.reqLabel)}</span></td>
          </tr>
        `
      )
      .join("");
  }

  function initDocFilterTabs() {
    const tabs = Array.from(document.querySelectorAll("#hs-doc-filter-tabs .hs-doc-tab"));
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const cat = tab.dataset.doccat || "all";
        tabs.forEach((t) => t.classList.toggle("active", t === tab));
        renderDocumentsTable(cat);
      });
    });
  }

  /* ========================================================================
     2. CHECKLIST DOKUMEN DINAMIS SESUAI KATEGORI MITRA & JENIS PROPERTI
     ======================================================================== */
  function getChecklistForSelection(mitraType, propType) {
    const list = [];

    // Identitas sesuai tipe mitra
    list.push({
      id: "doc-ktp-npwp",
      title: "e-KTP & NPWP Pemilik / Penanggung Jawab",
      sub: "Wajib untuk validasi identitas"
    });

    if (mitraType === "developer") {
      list.push({
        id: "doc-akta-pt",
        title: "Akta Pendirian PT/CV & SK Kemenkumham",
        sub: "Legalitas badan usaha pengembang"
      });
      list.push({
        id: "doc-nib",
        title: "NIB (OSS RBA) & NPWP Badan Usaha",
        sub: "Izin usaha real estat aktif"
      });
    } else if (mitraType === "agen") {
      list.push({
        id: "doc-surat-kuasa",
        title: "Surat Kuasa Pemasaran / Listing Agreement",
        sub: "Penunjukan resmi dari pemilik/developer"
      });
      list.push({
        id: "doc-nib-agen",
        title: "NIB / Kartu Anggota Agensi Properti",
        sub: "Identitas kantor broker terdaftar"
      });
    }

    // Dokumen sesuai jenis properti
    if (propType === "rumah") {
      list.push({
        id: "doc-shm-rumah",
        title: "SHM / SHGB Induk atau Pecahan",
        sub: "Alas hak kepemilikan sah"
      });
      list.push({
        id: "doc-pbg-rumah",
        title: "PBG / IMB Bangunan Rumah",
        sub: "Mendukung kelayakan KPR Bank BTN"
      });
      list.push({
        id: "doc-siteplan",
        title: "Siteplan Kluster & Pricelist Resmi",
        sub: "Khusus perumahan kluster/developer"
      });
    } else if (propType === "tanah") {
      list.push({
        id: "doc-shm-tanah",
        title: "SHM / SHGB Tanah & Gambar Situasi / Surat Ukur",
        sub: "Batas & luas bidang BPN"
      });
      list.push({
        id: "doc-zonasi",
        title: "Keterangan Zonasi RTRW / KKPR",
        sub: "Peruntukan lahan permukiman/komersial"
      });
    } else if (propType === "komersial") {
      list.push({
        id: "doc-shgb-ruko",
        title: "SHM / SHGB Ruko atau Properti Komersial",
        sub: "Alas hak komersial aktif"
      });
      list.push({
        id: "doc-pbg-ruko",
        title: "PBG / IMB Komersial & SLF",
        sub: "Izin peruntukan usaha/komersial"
      });
    } else if (propType === "apartemen") {
      list.push({
        id: "doc-shmsrs",
        title: "SHMSRS (Sertifikat Strata Title) / PPJB",
        sub: "Kepemilikan satuan rumah susun"
      });
      list.push({
        id: "doc-ipl",
        title: "Bukti Bebas Tunggakan IPL & Utilitas",
        sub: "Keterangan pengelola gedung"
      });
    } else if (propType === "kosan") {
      list.push({
        id: "doc-shm-kos",
        title: "SHM / SHGB atau Perjanjian Sewa-Kelola Sah",
        sub: "Bukti hak menyewakan bangunan"
      });
      list.push({
        id: "doc-tarif-kos",
        title: "Daftar Tarif Sewa, Ukuran & Fasilitas Kamar",
        sub: "AC, WiFi, KM dalam, listrik & tata tertib"
      });
    }

    // Dokumen teknis umum wajib semua properti
    list.push({
      id: "doc-pbb",
      title: "SPPT PBB Tahun Terakhir & Bukti Lunas",
      sub: "Validasi objek pajak wilayah"
    });
    list.push({
      id: "doc-coord",
      title: "Titik Koordinat Presisi / Pin Google Maps",
      sub: "Untuk kalkulasi Fingerprint & Grid H3"
    });
    list.push({
      id: "doc-photos",
      title: "Minimal 5 Foto Asli Properti (Tanpa Watermark)",
      sub: "Eksterior, interior & lebar jalan akses"
    });

    return list;
  }

  function updateChecklistProgress() {
    const checkboxes = Array.from(
      document.querySelectorAll("#hs-dynamic-doc-checklist input[type='checkbox']")
    );
    const checkedCount = checkboxes.filter((cb) => cb.checked).length;
    const pillEl = document.getElementById("hs-doc-progress-pill");
    if (pillEl) {
      pillEl.textContent = `${checkedCount} / ${checkboxes.length} Dokumen Siap`;
    }
  }

  function renderDynamicChecklist() {
    const mitraSelect = document.getElementById("hs-ks-mitra-type");
    const propSelect = document.getElementById("hs-ks-prop-type");
    const container = document.getElementById("hs-dynamic-doc-checklist");
    if (!container) return;

    const docs = getChecklistForSelection(
      mitraSelect?.value || "developer",
      propSelect?.value || "rumah"
    );

    container.innerHTML = docs
      .map(
        (d, idx) => `
          <label class="hs-doc-check-item ${idx < 3 ? "checked" : ""}">
            <input type="checkbox" value="${escapeHtml(d.title)}" ${idx < 3 ? "checked" : ""} />
            <span>
              ${escapeHtml(d.title)}
              <em>${escapeHtml(d.sub)}</em>
            </span>
          </label>
        `
      )
      .join("");

    container.querySelectorAll(".hs-doc-check-item input[type='checkbox']").forEach((cb) => {
      cb.addEventListener("change", () => {
        cb.closest(".hs-doc-check-item")?.classList.toggle("checked", cb.checked);
        updateChecklistProgress();
      });
    });

    updateChecklistProgress();
  }

  /* ========================================================================
     3. SUBMIT FORMULIR PENGAJUAN KERJA SAMA KE WHATSAPP ADMIN
     ======================================================================== */
  function initSubmissionForm() {
    const mitraSelect = document.getElementById("hs-ks-mitra-type");
    const propSelect = document.getElementById("hs-ks-prop-type");
    const user = window.HuniAuth?.getUser ? window.HuniAuth.getUser() : null;

    if (user?.nama) {
      const picInput = document.getElementById("hs-ks-pic-name");
      if (picInput) picInput.value = user.nama;
    }

    mitraSelect?.addEventListener("change", () => {
      // Sesuaikan rekomendasi paket default saat kategori mitra berubah
      const pkgSelect = document.getElementById("hs-ks-package");
      if (pkgSelect) {
        if (mitraSelect.value === "perorangan") {
          pkgSelect.selectedIndex = 0;
        } else {
          pkgSelect.selectedIndex = 3; // Iklan Agen Bronze Ulti
        }
      }
      renderDynamicChecklist();
    });

    propSelect?.addEventListener("change", renderDynamicChecklist);

    const form = document.getElementById("hs-ks-submission-form");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();

      const mitraLabel =
        mitraSelect?.options[mitraSelect.selectedIndex]?.textContent.trim() || "-";
      const propLabel =
        propSelect?.options[propSelect.selectedIndex]?.textContent.trim() || "-";
      const companyName = document.getElementById("hs-ks-company-name")?.value.trim() || "-";
      const picName = document.getElementById("hs-ks-pic-name")?.value.trim() || "-";
      const waNumber = document.getElementById("hs-ks-wa")?.value.trim() || "-";
      const pkgSelected = document.getElementById("hs-ks-package")?.value || "-";
      const projectName = document.getElementById("hs-ks-project-name")?.value.trim() || "-";
      const coordVal = document.getElementById("hs-ks-coord")?.value.trim() || "-";

      const allCheckboxes = Array.from(
        document.querySelectorAll("#hs-dynamic-doc-checklist input[type='checkbox']")
      );
      const readyDocs = allCheckboxes.filter((cb) => cb.checked).map((cb) => cb.value);
      const pendingDocs = allCheckboxes.filter((cb) => !cb.checked).map((cb) => cb.value);

      const readyText = readyDocs.length
        ? readyDocs.map((d) => `  ✅ ${d}`).join("\n")
        : "  - Belum dicentang";

      const pendingText = pendingDocs.length
        ? `\n• Dokumen Menyusul:\n${pendingDocs.map((d) => `  ⏳ ${d}`).join("\n")}`
        : "";

      const waMessage =
        `Halo Admin HuniScope AI (huniscope.id), saya mengajukan KERJA SAMA PENAYANGAN IKLAN PROPERTI:\n` +
        `• Kategori Mitra: ${mitraLabel}\n` +
        `• Nama Perusahaan / Pemilik: ${companyName}\n` +
        `• PIC & Jabatan: ${picName}\n` +
        `• No. WhatsApp Lead: ${waNumber}\n` +
        `• Jenis Properti: ${propLabel}\n` +
        `• Nama Proyek / Lokasi: ${projectName}\n` +
        `• Titik Koordinat / Maps: ${coordVal}\n` +
        `• Pilihan Paket Iklan: ${pkgSelected}\n` +
        `• Dokumen Properti Siap Kirim (${readyDocs.length}/${allCheckboxes.length}):\n${readyText}${pendingText}\n` +
        `Saya menyetujui ketentuan Algorithmic Integrity & Grid H3. Mohon arahannya untuk pengiriman berkas verifikasi.`;

      window.open(buildAdminWaLink(waMessage), "_blank", "noopener,noreferrer");
    });

    // Tombol Cetak Ketentuan
    document.getElementById("hs-btn-print-terms")?.addEventListener("click", () => {
      window.print();
    });
  }

  /* ========================================================================
     4. BOOTSTRAP HALAMAN KETENTUAN KERJA SAMA
     ======================================================================== */
  function bootstrapKerjaSamaPage() {
    renderDocumentsTable("all");
    initDocFilterTabs();
    renderDynamicChecklist();
    initSubmissionForm();
  }

  bootstrapKerjaSamaPage();
})();
