/* ==========================================================================
   HUNISCOPE AI — ISOLATED KPR BANK BTN CALCULATOR & PAGE LOGIC
   Mitra KPR: PT Bank Tabungan Negara (Persero) Tbk | Lead WA: 082268118842
   ========================================================================== */

(() => {
  const LISTINGS_URL =
    window.HUNISCOPE_CONFIG?.LISTINGS_JSON_PATH || "../../shared/data/listings.json";
  const BTN_LEAD_WA = "6282268118842";

  let forSaleListings = [];

  const assetPicker = document.getElementById("hs-kpr-asset-picker");
  const selectedAssetTag = document.getElementById("hs-selected-asset-tag");
  const hargaInput = document.getElementById("hs-kpr-harga");
  const dpPersenInput = document.getElementById("hs-kpr-dp-persen");
  const dpNominalInput = document.getElementById("hs-kpr-dp-nominal");
  const programSelect = document.getElementById("hs-kpr-program");
  const tenorSelect = document.getElementById("hs-kpr-tenor");
  const incomeInput = document.getElementById("hs-kpr-income");
  const simulateBtn = document.getElementById("hs-btn-simulate-kpr");

  function formatRupiah(num) {
    const val = Math.round(Number(num) || 0);
    return `Rp ${val.toLocaleString("id-ID")}`;
  }

  /* ========================================================================
     1. MUAT DAFTAR PROPERTI DIJUAL DARI LISTINGS.JSON
     ======================================================================== */
  async function loadForSaleProperties() {
    if (!assetPicker) return;

    try {
      const res = await fetch(LISTINGS_URL);
      if (!res.ok) return;
      const data = await res.json();
      const all = Array.isArray(data) ? data : data.listings || [];

      forSaleListings = all.filter(
        (item) => String(item.tipe_komersil || "").toLowerCase() === "dijual"
      );

      forSaleListings.forEach((item) => {
        const opt = document.createElement("option");
        opt.value = item.id;
        opt.textContent = `${item.nama_properti} (${item.lokasi?.kecamatan || "-"}) — ${item.harga_label || formatRupiah(item.harga)}`;
        assetPicker.appendChild(opt);
      });
    } catch (err) {
      console.warn("Gagal memuat katalog properti untuk simulasi KPR:", err);
    }
  }

  /* ========================================================================
     2. KALKULASI ANUITAS KPR BANK BTN & PEMBARUAN PANEL HASIL
     ======================================================================== */
  function calculateAndRenderKpr() {
    const harga = Math.max(10000000, Number(hargaInput?.value) || 750000000);
    const dpNominal = Math.min(harga * 0.9, Math.max(0, Number(dpNominalInput?.value) || 0));
    const dpPct = ((dpNominal / harga) * 100).toFixed(1).replace(/\.0$/, "");
    const plafon = Math.max(0, harga - dpNominal);

    const selectedOpt = programSelect?.options[programSelect.selectedIndex];
    const programName = selectedOpt?.dataset.name || "KPR BTN Platinum";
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

    // Estimasi biaya akad, provisi, notaris, APHT & asuransi (±5% dari plafon kredit)
    const estBiayaAwal = Math.round(plafon * 0.05);
    const estFirstPayment = Math.round(dpNominal + estBiayaAwal + monthlyInstallment);

    const setTxt = (id, text) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    };

    setTxt("hs-res-program-badge", `${programName} (${annualRate.toFixed(2).replace(".", ",")}% p.a.)`);
    setTxt("hs-res-monthly", `${formatRupiah(monthlyInstallment)} / bulan`);
    setTxt("hs-res-harga", formatRupiah(harga));
    setTxt("hs-res-dp", `${formatRupiah(dpNominal)} (${dpPct}%)`);
    setTxt("hs-res-plafon", formatRupiah(plafon));
    setTxt("hs-res-biaya-awal", formatRupiah(estBiayaAwal));
    setTxt("hs-res-first-payment", formatRupiah(estFirstPayment));

    // Analisis Rasio Kemampuan Cicilan (DBR)
    const income = Number(incomeInput?.value) || 0;
    const dbrBox = document.getElementById("hs-res-dbr-box");
    const dbrPctEl = document.getElementById("hs-res-dbr-pct");
    const dbrTextEl = document.getElementById("hs-res-dbr-text");

    if (dbrBox && dbrPctEl && dbrTextEl) {
      if (income > 0) {
        const dbr = (monthlyInstallment / income) * 100;
        dbrPctEl.textContent = `${dbr.toFixed(1).replace(".", ",")}%`;
        if (dbr <= 40) {
          dbrBox.className = "hs-dbr-box ideal";
          dbrTextEl.textContent =
            "Rasio cicilan berada dalam batas sehat perbankan (≤ 40% dari penghasilan bulanan). Peluang persetujuan kredit Bank BTN tinggi.";
        } else {
          dbrBox.className = "hs-dbr-box warning";
          dbrTextEl.textContent =
            "Rasio cicilan melebihi 40% penghasilan. Disarankan memperpanjang tenor kredit, menambah uang muka (DP), atau menggunakan skema joint income pasangan.";
        }
      } else {
        dbrPctEl.textContent = "-";
        dbrBox.className = "hs-dbr-box ideal";
        dbrTextEl.textContent =
          "Masukkan estimasi penghasilan bersih bulanan Anda untuk melihat analisis kelayakan rasio cicilan Bank BTN.";
      }
    }

    // Siapkan Tautan WhatsApp ke Admin Mitra Lead Bank BTN (082268118842)
    const waBtn = document.getElementById("hs-btn-apply-btn-wa");
    if (waBtn) {
      const user = window.HuniAuth?.getUser ? window.HuniAuth.getUser() : null;
      const senderName = user?.nama || "Calon Debitur KPR";
      const selectedAsset = forSaleListings.find((x) => x.id === assetPicker?.value);
      const assetInfo = selectedAsset
        ? `${selectedAsset.nama_properti} (ID: ${selectedAsset.id} — Kec. ${selectedAsset.lokasi?.kecamatan || "-"})`
        : "Properti Pilihan (Input Simulasi KPR)";

      const waMessage =
        `Halo Admin HuniScope AI (Mitra Lead KPR Bank BTN), saya ${senderName} ingin mengajukan KPR BANK BTN dengan rincian simulasi berikut:\n` +
        `• Objek Properti: ${assetInfo}\n` +
        `• Harga Properti: ${formatRupiah(harga)}\n` +
        `• Uang Muka (DP): ${formatRupiah(dpNominal)} (${dpPct}%)\n` +
        `• Plafon Kredit: ${formatRupiah(plafon)}\n` +
        `• Program KPR: ${programName}\n` +
        `• Tenor Kredit: ${tenorYears} Tahun\n` +
        `• Estimasi Angsuran/Bln: ${formatRupiah(monthlyInstallment)}\n` +
        `• Estimasi Pembayaran Pertama: ${formatRupiah(estFirstPayment)}\n` +
        `Mohon dibantu proses verifikasi berkas & konsultasi KPR Bank BTN.`;

      waBtn.href = `https://wa.me/${BTN_LEAD_WA}?text=${encodeURIComponent(waMessage)}`;
    }
  }

  /* ========================================================================
     3. EVENT LISTENERS SINKRONISASI INPUT & FAQ ACCORDION
     ======================================================================== */
  function bindEvents() {
    // Pilih properti dari katalog
    assetPicker?.addEventListener("change", () => {
      const selected = forSaleListings.find((x) => x.id === assetPicker.value);
      if (selected && hargaInput) {
        hargaInput.value = Number(selected.harga) || 750000000;
        const pct = Number(dpPersenInput?.value) || 15;
        if (dpNominalInput) {
          dpNominalInput.value = Math.round((Number(hargaInput.value) * pct) / 100);
        }
        if (selectedAssetTag) {
          selectedAssetTag.textContent = `Aset Terpilih: ${selected.id}`;
        }
      } else if (selectedAssetTag) {
        selectedAssetTag.textContent = "Input Manual / Katalog";
      }
      calculateAndRenderKpr();
    });

    // Harga berubah -> sesuaikan nominal DP berdasarkan persentase aktif
    hargaInput?.addEventListener("input", () => {
      const h = Number(hargaInput.value) || 0;
      const pct = Number(dpPersenInput?.value) || 0;
      if (dpNominalInput) {
        dpNominalInput.value = Math.round((h * pct) / 100);
      }
      calculateAndRenderKpr();
    });

    // DP Persen berubah -> hitung DP Nominal
    dpPersenInput?.addEventListener("input", () => {
      const h = Number(hargaInput?.value) || 0;
      const pct = Math.min(90, Math.max(0, Number(dpPersenInput.value) || 0));
      if (dpNominalInput) {
        dpNominalInput.value = Math.round((h * pct) / 100);
      }
      calculateAndRenderKpr();
    });

    // DP Nominal berubah -> hitung DP Persen
    dpNominalInput?.addEventListener("input", () => {
      const h = Number(hargaInput?.value) || 1;
      const nom = Math.max(0, Number(dpNominalInput.value) || 0);
      if (dpPersenInput) {
        dpPersenInput.value = ((nom / h) * 100).toFixed(1).replace(/\.0$/, "");
      }
      calculateAndRenderKpr();
    });

    programSelect?.addEventListener("change", calculateAndRenderKpr);
    tenorSelect?.addEventListener("change", calculateAndRenderKpr);
    incomeInput?.addEventListener("input", calculateAndRenderKpr);
    simulateBtn?.addEventListener("click", calculateAndRenderKpr);

    // FAQ Accordion
    const faqItems = Array.from(document.querySelectorAll("#hs-kpr-faq-list .hs-faq-item"));
    faqItems.forEach((item) => {
      const btn = item.querySelector(".hs-faq-question");
      const icon = item.querySelector(".hs-faq-icon");
      btn?.addEventListener("click", () => {
        const isOpen = item.classList.toggle("open");
        if (icon) icon.textContent = isOpen ? "−" : "+";
      });
    });
  }

  /* ========================================================================
     4. BOOTSTRAP HALAMAN KPR BANK BTN
     ======================================================================== */
  async function bootstrapKprPage() {
    bindEvents();
    await loadForSaleProperties();
    calculateAndRenderKpr();
  }

  bootstrapKprPage();
})();
