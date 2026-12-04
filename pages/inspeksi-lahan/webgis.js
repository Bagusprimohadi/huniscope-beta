/* ==========================================================================
   HUNISCOPE AI — WEBGIS TYPE B (INSPEKSI LAHAN) INTERACTIVE ENGINE
   5 Pillars • 11 Spatial Modules • 51 Indicators + Definitions (0-100 Sim)
   ========================================================================== */

(() => {
  const ADMIN_WA = window.HUNISCOPE_CONFIG?.ADMIN_WA || "628119944511";

  // ========================================================================
  // 1. KATALOG LENGKAP 5 PILAR, 11 MODUL & 51 PARAMETER + DEFINISI MAKNA DATA
  // ========================================================================
  const SPATIAL_HIERARCHY = [
    {
      pillarId: "pilar1",
      pillarTitle: "Pilar 1: Aman & Legal",
      modules: [
        {
          moduleCode: "3. Keamanan Sosial",
          layers: [
            {
              id: "p1_m3_polisi",
              name: "Densitas Pos/Kantor Polisi",
              meaning:
                "Mengukur kepadatan serta waktu tanggap jaringan layanan kepolisian di sekitar tapak. Skor mendekati 100 menandakan jangkauan patroli dan respons keamanan publik sangat cepat."
            },
            {
              id: "p1_m3_damkar",
              name: "Densitas Pemadam Kebakaran",
              meaning:
                "Menilai kedekatan lokasi terhadap pos pemadam kebakaran dan hidran kota. Skor tinggi berarti risiko kerugian akibat kebakaran permukiman dapat ditekan secara cepat."
            },
            {
              id: "p1_m3_tni",
              name: "Densitas Pos/Kantor Militer TNI",
              meaning:
                "Mengukur kedekatan dengan fasilitas teritorial TNI (Koramil/Kodim) sebagai indikator stabilitas keamanan wilayah dan kesiapsiagaan tanggap darurat."
            },
            {
              id: "p1_m3_lapas",
              name: "Densitas Penjara Lapas",
              meaning:
                "Indeks jarak aman (spatial decay) dari fasilitas lembaga pemasyarakatan. Skor tinggi menunjukkan lokasi berada pada radius nyaman dan jauh dari zona kepadatan khusus."
            }
          ]
        }
      ]
    },
    {
      pillarId: "pilar2",
      pillarTitle: "Pilar 2: Sehat & Nyaman",
      modules: [
        {
          moduleCode: "4. Kenyamanan Lingkungan",
          layers: [
            {
              id: "p2_m4_lereng",
              name: "Indeks Kenyamanan Kelerengan",
              meaning:
                "Mengevaluasi kemiringan lereng topografi (DEM). Skor tinggi menunjukkan kontur tanah landai yang hemat biaya konstruksi pondasi dan minim risiko erosi."
            },
            {
              id: "p2_m4_hotspot",
              name: "Indeks Densitas Hotspot",
              meaning:
                "Mengukur tingkat bebas dari titik panas (kebakaran lahan/sampah terbuka) berbasis pantauan termal satelit. Skor tinggi menandakan lingkungan bebas gangguan asap."
            },
            {
              id: "p2_m4_cahaya",
              name: "Indeks Ketenangan Cahaya Malam",
              meaning:
                "Dianalisis dari citra satelit malam VIIRS untuk menyeimbangkan penerangan jalan yang aman sekaligus bebas polusi cahaya berlebih demi kualitas tidur penghuni."
            },
            {
              id: "p2_m4_rth",
              name: "Indeks Fragmentasi & Keterhubungan Ruang Hijau (Green Space Patchiness)",
              meaning:
                "Mengukur keutuhan dan konektivitas vegetasi hijau (Sentinel-2) di sekitar lokasi. Skor tinggi menandakan ekosistem sejuk dan resapan air alami yang terjaga."
            }
          ]
        },
        {
          moduleCode: "5. Kualitas Udara",
          layers: [
            {
              id: "p2_m5_no2",
              name: "Indeks Kebersihan NO2",
              meaning:
                "Memantau tingkat kebersihan udara dari gas Nitrogen Dioksida (emisi kendaraan bermotor) melalui satelit Sentinel-5P. Skor tinggi berarti udara sangat bersih."
            },
            {
              id: "p2_m5_so2",
              name: "Indeks Kebersihan SO2",
              meaning:
                "Mengukur rendahnya konsentrasi Sulfur Dioksida (emisi pembakaran industri/bahan bakar). Skor tinggi menandakan risiko iritasi pernapasan sangat rendah."
            },
            {
              id: "p2_m5_co",
              name: "Indeks Kebersihan CO",
              meaning:
                "Mengevaluasi tingkat kebersihan atmosfer dari Karbon Monoksida di sekitar koridor jalan utama. Skor tinggi menunjukkan sirkulasi udara lingkungan yang sehat."
            },
            {
              id: "p2_m5_aerosol",
              name: "Indeks Kebersihan Aerosol dan Debu",
              meaning:
                "Mengukur kejernihan atmosfer dari partikulat halus dan debu (Aerosol Index). Skor tinggi sangat baik untuk kesehatan paru-paru anak dan lansia."
            }
          ]
        },
        {
          moduleCode: "6. Kualitas Air Bersih",
          layers: [
            {
              id: "p2_m6_intrusi",
              name: "Indeks Bebas Intrusi Air Laut",
              meaning:
                "Pemodelan hidrogeologi jarak pantai dan elevasi untuk memastikan air tanah tidak payau/asin. Skor tinggi berarti sumber air tawar aman dari intrusi air laut."
            },
            {
              id: "p2_m6_kontaminasi",
              name: "Indeks Potensi Kontaminasi",
              meaning:
                "Menilai tingkat keamanan akuifer dangkal dari rembesan limbah domestik maupun industri. Skor tinggi menandakan risiko pencemaran air bawah tanah sangat rendah."
            },
            {
              id: "p2_m6_akuifer",
              name: "Indeks Potensi Air Tanah Akuifer",
              meaning:
                "Mengestimasi cadangan dan produktivitas lapisan pembawa air tanah (akuifer). Skor tinggi menjamin ketersediaan debit air sumur sepanjang musim kemarau."
            }
          ]
        },
        {
          moduleCode: "7. Kenyamanan Mikro-Iklim",
          layers: [
            {
              id: "p2_m7_hujan",
              name: "Indeks Jumlah Hari Hujan",
              meaning:
                "Keseimbangan klimatologi hari hujan tahunan untuk kesegaran udara dan pengisian air tanah tanpa menghambat mobilitas harian warga."
            },
            {
              id: "p2_m7_awan",
              name: "Indeks Tutupan Awan (Menjemur)",
              meaning:
                "Mengukur durasi penyinaran matahari efektif versus tutupan awan harian—praktis untuk kebutuhan pengeringan alami dan efisiensi panel surya atap."
            },
            {
              id: "p2_m7_termal",
              name: "Indeks Kenyamanan Termal (Apparent Heat Index)",
              meaning:
                "Menggabungkan suhu udara dan kelembapan relatif untuk mengukur efek pulau panas perkotaan (Urban Heat Island). Skor tinggi berarti suhu lingkungan terasa sejuk."
            },
            {
              id: "p2_m7_uv",
              name: "Indeks Keterpaparan UV & Radiasi Matahari",
              meaning:
                "Mengevaluasi intensitas radiasi matahari dan indeks ultraviolet lokal sebagai acuan orientasi fasad bangunan serta kenyamanan aktivitas luar ruang."
            }
          ]
        }
      ]
    },
    {
      pillarId: "pilar3",
      pillarTitle: "Pilar 3: Konektivitas",
      modules: [
        {
          moduleCode: "8. Aksesibilitas & Transportasi",
          layers: [
            {
              id: "p3_m8_transit_utama",
              name: "Akses Simpul Transit Utama (05A: Terminal, Stasiun, Bandara, Pelabuhan)",
              meaning:
                "Mengukur kedekatan dan konektivitas jaringan jalan menuju simpul transportasi antarwilayah/massal utama (Stasiun KRL/MRT/LRT, Terminal, Bandara, Pelabuhan)."
            },
            {
              id: "p3_m8_transit_lokal",
              name: "Akses Transit Lokal (05B: Halte & Pangkalan)",
              meaning:
                "Menilai kemudahan menjangkau halte bus kota (Transjakarta/Teman Bus), angkutan pengumpan, dan titik transportasi harian dalam jarak berjalan kaki."
            },
            {
              id: "p3_m8_energi_kendaraan",
              name: "Akses Energi & Layanan Kendaraan (06H: SPBU/EV Charging, 06I: Bengkel)",
              meaning:
                "Kepadatan stasiun pengisian bahan bakar (SPBU), stasiun pengisian kendaraan listrik (SPKLU/EV Charging), serta bengkel perawatan kendaraan di sekitar tapak."
            },
            {
              id: "p3_m8_pusat_kerja",
              name: "Kedekatan Pusat Kerja & Bisnis (06F: Perkantoran Profesional, 04B: Lembaga Teknis/BUMN)",
              meaning:
                "Mengukur potensi efisiensi waktu komuter menuju kawasan perkantoran pusat, instansi pemerintahan, dan sentra bisnis utama."
            }
          ]
        },
        {
          moduleCode: "9. Layanan Dasar & Fasilitas Publik",
          layers: [
            {
              id: "p3_m9_dikdasmen",
              name: "Akses Pendidikan Dasar–Menengah (01A: TK/PAUD, 01B: SD, 01C: SMP, 01D: SMA/SMK)",
              meaning:
                "Menilai ketersediaan dan jarak tempuh ke jenjang sekolah lengkap (PAUD hingga SMA/SMK) yang sangat krusial bagi keluarga muda."
            },
            {
              id: "p3_m9_dikti",
              name: "Akses Pendidikan Tinggi & Literasi (01E: Kampus/Riset, 01F: Kursus, 01G: Perpustakaan)",
              meaning:
                "Mengukur kedekatan dengan universitas, pusat riset, lembaga kursus, dan perpustakaan—juga menjadi indikator kuat tingginya permintaan pasar sewa/kos."
            },
            {
              id: "p3_m9_rs_igd",
              name: "Akses Kesehatan Lanjutan (02A: Rumah Sakit & IGD)",
              meaning:
                "Waktu tempuh kritis menuju Rumah Sakit rujukan dan Instalasi Gawat Darurat (IGD) 24 jam."
            },
            {
              id: "p3_m9_faskes_primer",
              name: "Akses Kesehatan Primer & Farmasi (02B: Puskesmas/Klinik, 02C: Apotek, 02D: Klinik Hewan)",
              meaning:
                "Kemudahan mendapatkan layanan medis harian, klinik pratama, apotek, hingga fasilitas kesehatan hewan peliharaan."
            },
            {
              id: "p3_m9_sosial",
              name: "Akses Perlindungan Sosial (02E: Panti & Fasilitas Sosial)",
              meaning:
                "Ketersediaan pusat layanan sosial, balai warga, dan fasilitas pemberdayaan komunitas di lingkungan kelurahan."
            },
            {
              id: "p3_m9_ibadah",
              name: "Kohesi Sosial & Keagamaan (09A: Tempat Ibadah)",
              meaning:
                "Aksesibilitas terhadap masjid, gereja, pura, wihara, dan pusat kegiatan sosial keagamaan yang mendukung keharmonisan bertetangga."
            },
            {
              id: "p3_m9_utilitas_air",
              name: "Akses Fasilitas dan Utilitas Air Bersih (04C: Utilitas Air Bersih)",
              meaning:
                "Ketersediaan jaringan distribusi air perpipaan (PDAM/PAM Jaya) dan infrastruktur pengolahan air bersih perkotaan."
            }
          ]
        },
        {
          moduleCode: "10. Layanan & Fasilitas Ekonomi-Sosial Lanjutan",
          layers: [
            {
              id: "p3_m10_sembako",
              name: "Akses Pemenuhan Kebutuhan Pokok (06A: Pasar/Supermarket, 06B: Minimarket)",
              meaning:
                "Kemudahan memenuhi kebutuhan belanja harian maupun mingguan ke pasar tradisional, supermarket, dan jaringan minimarket terdekat."
            },
            {
              id: "p3_m10_logistik",
              name: "Akses Jasa Harian & Logistik (06D: Pos/Ekspedisi, 06E: Jasa Harian/Personal)",
              meaning:
                "Kepadatan gerai ekspedisi/kurir, perbankan/ATM, binatu, dan jasa harian yang menunjang gaya hidup modern maupun operasional ruko."
            },
            {
              id: "p3_m10_kuliner",
              name: "Vitalitas Kuliner & Ruang Ketiga (07A: Restoran, 07B: Coffeeshop/Cafe)",
              meaning:
                "Mengukur keragaman pusat kuliner, restoran keluarga, dan coffeeshop sebagai ruang interaksi sosial serta indikator daya beli kawasan."
            },
            {
              id: "p3_m10_rekreasi",
              name: "Akses Rekreasi, Olahraga & RTH (08A: Olahraga, 08B: Taman/RTH Komunitas, 08C: Mall, 08D: Wisata, 08E: Hotel)",
              meaning:
                "Ketersediaan sarana olahraga, taman kota/RTH publik, pusat perbelanjaan (mall), destinasi wisata, dan perhotelan."
            }
          ]
        },
        {
          moduleCode: "12. Ketenangan & Zona Penyangga Kawasan",
          layers: [
            {
              id: "p3_m12_tpa",
              name: "Decay Jarak TPA Sampah",
              meaning:
                "Mengukur jarak aman dari Tempat Pemrosesan Akhir (TPA) sampah. Skor tinggi berarti lokasi bebas bau, lindi, dan lalu lintas truk sampah berat."
            },
            {
              id: "p3_m12_makam",
              name: "Decay Jarak Pemakaman",
              meaning:
                "Evaluasi jarak buffer dari area pemakaman umum (TPU) sesuai preferensi psikologis pasar hunian residensial."
            },
            {
              id: "p3_m12_industri",
              name: "Densitas & Decay Kawasan Industri/Pabrik",
              meaning:
                "Mengukur keterpisahan dari zona pabrik berat untuk menghindari kebisingan mesin, polusi udara lokal, dan kemacetan kendaraan logistik."
            },
            {
              id: "p3_m12_hiburan",
              name: "Decay Jarak Hiburan Malam",
              meaning:
                "Menilai ketenangan lingkungan hunian keluarga pada malam hari dari radius pusat hiburan malam dan keramaian larut malam."
            },
            {
              id: "p3_m12_tambang",
              name: "Decay Area Jarak Tambang",
              meaning:
                "Memastikan tapak lahan jauh dari aktivitas pertambangan/galian C yang berpotensi merusak jalan, debu, dan stabilitas tanah."
            }
          ]
        }
      ]
    },
    {
      pillarId: "pilar4",
      pillarTitle: "Pilar 4: Cerdas Investasi",
      modules: [
        {
          moduleCode: "11. Pertumbuhan Urban & Valuasi Lahan",
          layers: [
            {
              id: "p4_m11_lulc",
              name: "Simulasi Ekspansi Tutupan Lahan (LULC 2030–2100, interval 10 tahun)",
              meaning:
                "Model Cellular Automata–Artificial Neural Network (CA-ANN) yang memproyeksikan arah ekspansi kawasan terbangun per 10 tahun hingga 2100."
            },
            {
              id: "p4_m11_focal",
              name: "Dinamika Kepadatan Urban & Ruang Hijau (Focal Density 500m & 2km, 2030–2100)",
              meaning:
                "Mengukur keseimbangan pertumbuhan kepadatan bangunan dan ketersediaan ruang hijau pada radius mikro (500 m) dan makro (2 km)."
            },
            {
              id: "p4_m11_cmip6",
              name: "Proyeksi Bahaya Hidrometeorologi (CMIP6 Rx5day × LULC 2030–2100)",
              meaning:
                "Menggabungkan skenario curah hujan ekstrem 5-harian (CMIP6) dengan perubahan tutupan lahan untuk memprediksi ketahanan iklim aset jangka panjang."
            },
            {
              id: "p4_m11_valuasi",
              name: "Proyeksi Valuasi Aset Tanah (8 Layer Raster: 2030–2100)",
              meaning:
                "Regresi Spatial Hedonic Machine Learning yang memproyeksikan kurva kenaikan nilai pasar tanah (Rp/m²) dari tahun 2030 hingga 2100."
            },
            {
              id: "p4_m11_cagr",
              name: "Laju Apresiasi & Diskon Risiko Iklim (Net Growth Rate 2030–2100)",
              meaning:
                "Skor imbal hasil investasi bersih (Climate-Adjusted Investment Score) setelah memperhitungkan laju apresiasi lahan dan diskon risiko bencana iklim."
            }
          ]
        }
      ]
    },
    {
      pillarId: "pilar5",
      pillarTitle: "Pilar 5: Mitigasi Bencana",
      modules: [
        {
          moduleCode: "2. Risiko Bencana",
          layers: [
            {
              id: "p5_m2_gempa",
              name: "Kerentanan Gempa",
              meaning:
                "Mengukur tingkat ketahanan lokasi berdasarkan jarak sesar aktif, percepatan puncak batuan dasar (PGA), dan kelas situs tanah. Skor tinggi berarti risiko gempa rendah/aman."
            },
            {
              id: "p5_m2_banjir",
              name: "Kerentanan Banjir",
              meaning:
                "Pemodelan elevasi mikro, akumulasi aliran permukaan, dan riwayat genangan. Skor mendekati 100 menandakan lahan berada di zona bebas banjir."
            },
            {
              id: "p5_m2_banjir_bandang",
              name: "Kerentanan Banjir Bandang",
              meaning:
                "Mengevaluasi posisi lahan terhadap sempadan sungai berarus deras dan daerah tangkapan air hulu. Skor tinggi berarti aman dari terjangan banjir bandang."
            },
            {
              id: "p5_m2_longsor",
              name: "Kerentanan Longsor",
              meaning:
                "Klasifikasi stabilitas lereng, jenis batuan, dan curah hujan pemicu gerakan tanah. Skor tinggi menandakan tapak stabil dan aman dari longsor."
            },
            {
              id: "p5_m2_erupsi",
              name: "Kerentanan Erupsi Gunung Api",
              meaning:
                "Mengukur posisi lokasi di luar Kawasan Rawan Bencana (KRB I–III) gunung berapi aktif. Skor tinggi berarti aman dari aliran piroklastik dan lahar."
            },
            {
              id: "p5_m2_likuifaksi",
              name: "Kerentanan Likuifaksi",
              meaning:
                "Menilai ketahanan lapisan tanah jenuh air terhadap peluluhan akibat guncangan gempa kuat. Skor tinggi menandakan daya dukung tanah sangat aman."
            },
            {
              id: "p5_m2_angin",
              name: "Kerentanan Angin Kencang",
              meaning:
                "Pemodelan keterpaparan terhadap angin puting beliung dan badai tropis lokal berdasarkan keterbukaan medan. Skor tinggi berarti tingkat keamanan struktur atap tinggi."
            }
          ]
        }
      ]
    }
  ];

  // Menyimpan status buka/tutup accordion pilar agar tetap stabil saat scroll & klik layer
  const openPillarsState = new Set(["pilar5", "pilar1", "pilar4"]);

  let activeLayer = {
    pillarId: "pilar5",
    pillarTitle: "Pilar 5: Mitigasi Bencana",
    moduleCode: "2. Risiko Bencana",
    id: "p5_m2_banjir",
    name: "Kerentanan Banjir",
    meaning:
      "Pemodelan elevasi mikro, akumulasi aliran permukaan, dan riwayat genangan. Skor mendekati 100 menandakan lahan berada di zona bebas banjir."
  };

  let map = null;
  let inspectMarker = null;
  let h3Polygon = null;
  let isH3Visible = true;
  let isMeasureMode = false;
  let measurePoints = [];
  let measureLine = null;
  let measureMarkers = [];

  let lastInspectedLatLng = { lat: -6.2255, lng: 106.8085 };
  let lastSimulationData = null;
  let activeReportPillar = "all";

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

  // Menghasilkan pseudo H3 Resolution 9 Index dari koordinat
  function computePseudoH3Index(lat, lng) {
    const latPart = Math.abs(Math.round((lat + 90) * 10000)).toString(16).padStart(5, "0");
    const lngPart = Math.abs(Math.round((lng + 180) * 10000)).toString(16).padStart(5, "0");
    return `89${latPart.slice(0, 4)}${lngPart.slice(0, 4)}ffff`;
  }

  // Membuat poligon heksagon H3 (~185m radius) di sekitar titik klik
  function buildHexagonVertices(lat, lng, radiusMeters = 185) {
    const coords = [];
    const latRad = (lat * Math.PI) / 180;
    const degLat = radiusMeters / 111320;
    const degLng = radiusMeters / (111320 * Math.cos(latRad));

    for (let i = 0; i < 6; i++) {
      const angle = ((60 * i + 30) * Math.PI) / 180;
      coords.push([lat + degLat * Math.sin(angle), lng + degLng * Math.cos(angle)]);
    }
    return coords;
  }

  /* ========================================================================
     2. RENDER KATALOG LAYER PANEL KIRI + PENCARIAN LAYER
     ======================================================================== */
  function renderSidebarLayerTree(searchQuery = "") {
    const treeContainer = document.getElementById("hs-layer-tree");
    if (!treeContainer) return;

    const prevScrollTop = treeContainer.scrollTop;
    const q = searchQuery.trim().toLowerCase();
    treeContainer.innerHTML = "";

    SPATIAL_HIERARCHY.forEach((pillar) => {
      let totalMatchedInPillar = 0;

      const modulesHtml = pillar.modules
        .map((mod) => {
          const matchedLayers = mod.layers.filter((lyr) => {
            if (!q) return true;
            return (
              lyr.name.toLowerCase().includes(q) ||
              mod.moduleCode.toLowerCase().includes(q) ||
              pillar.pillarTitle.toLowerCase().includes(q)
            );
          });

          totalMatchedInPillar += matchedLayers.length;
          if (!matchedLayers.length) return "";

          const itemsHtml = matchedLayers
            .map((lyr) => {
              const isSelected = lyr.id === activeLayer.id;
              return `
                <button
                  type="button"
                  class="hs-layer-item ${isSelected ? "active" : ""}"
                  data-pillar-id="${escapeHtml(pillar.pillarId)}"
                  data-layer-id="${escapeHtml(lyr.id)}"
                >
                  <span class="hs-layer-radio"></span>
                  <span>${escapeHtml(lyr.name)}</span>
                </button>
              `;
            })
            .join("");

          return `
            <div class="hs-module-block">
              <div class="hs-module-title">${escapeHtml(mod.moduleCode)}</div>
              <div class="hs-layer-list">${itemsHtml}</div>
            </div>
          `;
        })
        .join("");

      if (totalMatchedInPillar === 0) return;

      const isOpen = Boolean(q) || openPillarsState.has(pillar.pillarId);
      const groupEl = document.createElement("div");
      groupEl.className = `hs-pillar-group ${isOpen ? "is-open" : ""}`;

      groupEl.innerHTML = `
        <button type="button" class="hs-pillar-header" aria-expanded="${isOpen}">
          <span class="hs-pillar-header-left">
            <span class="hs-pillar-chevron">▶</span>
            <span>${escapeHtml(pillar.pillarTitle)}</span>
          </span>
          <span class="hs-pillar-count">${totalMatchedInPillar} Layer</span>
        </button>
        <div class="hs-pillar-body" ${isOpen ? "" : "hidden"}>
          ${modulesHtml}
        </div>
      `;

      const headerBtn = groupEl.querySelector(".hs-pillar-header");
      const bodyDiv = groupEl.querySelector(".hs-pillar-body");
      headerBtn?.addEventListener("click", () => {
        if (!bodyDiv) return;
        const willOpen = bodyDiv.hidden;
        bodyDiv.hidden = !willOpen;
        groupEl.classList.toggle("is-open", willOpen);
        headerBtn.setAttribute("aria-expanded", String(willOpen));
        if (willOpen) {
          openPillarsState.add(pillar.pillarId);
        } else {
          openPillarsState.delete(pillar.pillarId);
        }
      });

      groupEl.querySelectorAll(".hs-layer-item").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectActiveLayer(btn.dataset.layerId);
        });
      });

      treeContainer.appendChild(groupEl);
    });

    if (!treeContainer.children.length) {
      treeContainer.innerHTML = `
        <div style="text-align:center; padding:28px 14px; color:#64748b; font-size:0.8rem;">
          Layer tidak ditemukan untuk kata kunci <strong>"${escapeHtml(searchQuery)}"</strong>.
        </div>
      `;
    }

    treeContainer.scrollTop = prevScrollTop;
  }

  function selectActiveLayer(layerId) {
    for (const pillar of SPATIAL_HIERARCHY) {
      for (const mod of pillar.modules) {
        const found = mod.layers.find((l) => l.id === layerId);
        if (found) {
          openPillarsState.add(pillar.pillarId);
          activeLayer = {
            pillarId: pillar.pillarId,
            pillarTitle: pillar.pillarTitle,
            moduleCode: mod.moduleCode,
            id: found.id,
            name: found.name,
            meaning: found.meaning
          };

          const pillEl = document.getElementById("hs-active-pillar-pill");
          const titleEl = document.getElementById("hs-dynamic-map-title");
          const legShortEl = document.getElementById("hs-legend-layer-short");

          if (pillEl) {
            pillEl.textContent = `${pillar.pillarTitle} • ${mod.moduleCode}`;
          }
          if (titleEl) {
            titleEl.textContent = `Peta Analisis: ${found.name}`;
          }
          if (legShortEl) {
            legShortEl.textContent = found.name;
          }

          renderSidebarLayerTree(
            document.getElementById("hs-layer-search-input")?.value || ""
          );
          return;
        }
      }
    }
  }

  /* ========================================================================
     3. INISIALISASI PETA OSM BASEMAP & INTERAKSI KLIK LOKASI
     ======================================================================== */
  function initInspectorMap() {
    const mapEl = document.getElementById("hs-inspector-map");
    if (!mapEl || typeof L === "undefined") return;

    map = L.map("hs-inspector-map", {
      center: [-6.2255, 106.8085],
      zoom: 14,
      zoomControl: false
    });

    L.control.zoom({ position: "bottomleft" }).addTo(map);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap Contributors | HuniScope AI Inspector"
    }).addTo(map);

    map.on("mousemove", (e) => {
      const lat = e.latlng.lat.toFixed(5);
      const lng = e.latlng.lng.toFixed(5);
      const h3Id = computePseudoH3Index(e.latlng.lat, e.latlng.lng);
      const coordEl = document.getElementById("hs-tele-coords");
      const h3El = document.getElementById("hs-tele-h3");
      if (coordEl) coordEl.textContent = `Lat: ${lat} • Lng: ${lng}`;
      if (h3El) h3El.textContent = `H3 Cell: ${h3Id}`;
    });

    map.on("click", (e) => {
      if (isMeasureMode) {
        handleMeasureClick(e.latlng);
        return;
      }
      inspectLocationAt(e.latlng.lat, e.latlng.lng);
    });
  }

  function handleMeasureClick(latlng) {
    measurePoints.push(latlng);

    const dot = L.circleMarker(latlng, {
      radius: 5,
      color: "#040f22",
      fillColor: "#10b981",
      fillOpacity: 1,
      weight: 2
    }).addTo(map);
    measureMarkers.push(dot);

    if (measureLine) {
      map.removeLayer(measureLine);
    }

    if (measurePoints.length >= 2) {
      measureLine = L.polyline(measurePoints, {
        color: "#059669",
        weight: 3,
        dashArray: "6, 6"
      }).addTo(map);

      let totalMeters = 0;
      for (let i = 1; i < measurePoints.length; i++) {
        totalMeters += measurePoints[i - 1].distanceTo(measurePoints[i]);
      }

      const measureText =
        totalMeters >= 1000
          ? `${(totalMeters / 1000).toFixed(2)} km`
          : `${Math.round(totalMeters)} m`;

      const teleMeasure = document.getElementById("hs-tele-measure");
      if (teleMeasure) teleMeasure.textContent = `Jarak Ukur: ${measureText}`;
    }
  }

  function clearMapOverlays() {
    if (inspectMarker && map) {
      map.removeLayer(inspectMarker);
      inspectMarker = null;
    }
    if (h3Polygon && map) {
      map.removeLayer(h3Polygon);
      h3Polygon = null;
    }
    if (measureLine && map) {
      map.removeLayer(measureLine);
      measureLine = null;
    }
    if (map) {
      measureMarkers.forEach((m) => map.removeLayer(m));
    }
    measureMarkers = [];
    measurePoints = [];

    const teleMeasure = document.getElementById("hs-tele-measure");
    if (teleMeasure) teleMeasure.textContent = "Jarak Ukur: 0 m";
  }

  /* ========================================================================
     4. GENERATOR SIMULASI RANDOM 0-100 & JENDELA POP-UP ANALISA LENGKAP
     ======================================================================== */
  function generateRandomSimulation(lat, lng) {
    const h3Index = computePseudoH3Index(lat, lng);
    const pillarScores = {};
    const pillarsResult = SPATIAL_HIERARCHY.map((pillar) => {
      let sum = 0;
      let count = 0;

      const modulesResult = pillar.modules.map((mod) => {
        const layersResult = mod.layers.map((lyr) => {
          const score = Math.floor(Math.random() * 101);
          sum += score;
          count += 1;

          let tierClass = "mid";
          let statusText = "Moderat / Cukup Baik";
          let barColor = "#f59e0b";

          if (score >= 70) {
            tierClass = "high";
            statusText = "Optimal / Sangat Aman";
            barColor = "#10b981";
          } else if (score < 40) {
            tierClass = "low";
            statusText = "Perlu Mitigasi / Perhatian";
            barColor = "#ef4444";
          }

          return {
            ...lyr,
            score,
            tierClass,
            statusText,
            barColor
          };
        });

        return {
          moduleCode: mod.moduleCode,
          layers: layersResult
        };
      });

      const avgPillar = count > 0 ? Math.round(sum / count) : 50;
      pillarScores[pillar.pillarId] = avgPillar;

      return {
        pillarId: pillar.pillarId,
        pillarTitle: pillar.pillarTitle,
        avgScore: avgPillar,
        modules: modulesResult
      };
    });

    const overallScore = Math.round(
      Object.values(pillarScores).reduce((a, b) => a + b, 0) /
        Math.max(1, Object.keys(pillarScores).length)
    );

    const isJakarta = lat < -5.8 && lat > -6.5 && lng > 106.5 && lng < 107.1;
    const baseLandPrice = isJakarta
      ? 14_500_000 + Math.floor(Math.random() * 18_000_000)
      : 3_200_000 + Math.floor(Math.random() * 6_500_000);
    const cagrPct = (6.8 + Math.random() * 4.4).toFixed(1);
    const projected2050 = Math.round(baseLandPrice * Math.pow(1 + Number(cagrPct) / 100, 12));

    return {
      lat,
      lng,
      h3Index,
      overallScore,
      pillarScores,
      baseLandPrice,
      projected2050,
      cagrPct,
      pillars: pillarsResult
    };
  }

  function inspectLocationAt(lat, lng) {
    lastInspectedLatLng = { lat, lng };
    const h3Index = computePseudoH3Index(lat, lng);

    if (map) {
      if (inspectMarker) map.removeLayer(inspectMarker);
      if (h3Polygon) map.removeLayer(h3Polygon);

      const pinIcon = L.divIcon({
        className: "hs-inspect-pin",
        html: `<div style="background:#059669; color:#ffffff; border:2.5px solid #ffffff; border-radius:99px; padding:4px 10px; font-size:11px; font-weight:800; box-shadow:0 6px 14px rgba(0,0,0,0.34); white-space:nowrap;">📍 Titik Inspeksi</div>`,
        iconSize: [108, 26],
        iconAnchor: [54, 13]
      });

      inspectMarker = L.marker([lat, lng], { icon: pinIcon }).addTo(map);
      inspectMarker.bindTooltip(`H3: ${h3Index} (Klik untuk buka laporan)`, {
        direction: "top",
        offset: [0, -12]
      });
      inspectMarker.on("click", () => {
        if (lastSimulationData) openReportModal(lastSimulationData);
      });

      if (isH3Visible) {
        h3Polygon = L.polygon(buildHexagonVertices(lat, lng, 185), {
          color: "#059669",
          weight: 2,
          fillColor: "#10b981",
          fillOpacity: 0.16
        }).addTo(map);
      }
    }

    lastSimulationData = generateRandomSimulation(lat, lng);

    const reopenBtn = document.getElementById("hs-btn-reopen-report");
    if (reopenBtn) reopenBtn.hidden = false;

    openReportModal(lastSimulationData);
  }

  function closeReportModal() {
    const backdrop = document.getElementById("hs-report-backdrop");
    if (backdrop) backdrop.hidden = true;
    document.body.style.overflow = "";
  }

  function openReportModal(sim) {
    const backdrop = document.getElementById("hs-report-backdrop");
    if (!backdrop || !sim) return;

    const coordLabel = document.getElementById("hs-rep-coord-label");
    if (coordLabel) {
      coordLabel.textContent = `Koordinat: ${sim.lat.toFixed(5)}, ${sim.lng.toFixed(5)} • Sel Heksagon H3: ${sim.h3Index} • Layer Fokus: ${activeLayer.name}`;
    }

    // Ringkasan Lengkap: Skor Total + Semua 5 Pilar + Proyeksi Valuasi Tanah
    const stripEl = document.getElementById("hs-rep-summary-strip");
    if (stripEl) {
      stripEl.innerHTML = `
        <div class="hs-sum-kpi">
          <small>Skor Total HuniScope</small>
          <strong>${sim.overallScore} / 100</strong>
        </div>
        <div class="hs-sum-kpi navy">
          <small>Pilar 1 (Aman &amp; Legal)</small>
          <strong>${sim.pillarScores.pilar1} / 100</strong>
        </div>
        <div class="hs-sum-kpi">
          <small>Pilar 2 (Sehat &amp; Nyaman)</small>
          <strong>${sim.pillarScores.pilar2} / 100</strong>
        </div>
        <div class="hs-sum-kpi navy">
          <small>Pilar 3 (Konektivitas)</small>
          <strong>${sim.pillarScores.pilar3} / 100</strong>
        </div>
        <div class="hs-sum-kpi">
          <small>Pilar 4 (Cerdas Investasi)</small>
          <strong>${sim.pillarScores.pilar4} / 100</strong>
        </div>
        <div class="hs-sum-kpi navy">
          <small>Pilar 5 (Mitigasi Bencana)</small>
          <strong>${sim.pillarScores.pilar5} / 100</strong>
        </div>
        <div class="hs-sum-kpi">
          <small>Est. Tanah &amp; CAGR 2100</small>
          <strong>Rp ${(sim.baseLandPrice / 1_000_000).toFixed(1)} Jt/m&sup2; (+${sim.cagrPct}%)</strong>
        </div>
      `;
    }

    renderReportBody(true);
    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function renderReportBody(resetScroll = false) {
    const bodyEl = document.getElementById("hs-rep-body");
    if (!bodyEl || !lastSimulationData) return;

    const searchQ = (document.getElementById("hs-rep-search-param")?.value || "")
      .trim()
      .toLowerCase();

    const filteredPillars = lastSimulationData.pillars.filter(
      (p) => activeReportPillar === "all" || p.pillarId === activeReportPillar
    );

    const html = filteredPillars
      .map((pillar) => {
        const modulesHtml = pillar.modules
          .map((mod) => {
            const matchedLayers = mod.layers.filter((l) => {
              if (!searchQ) return true;
              return (
                l.name.toLowerCase().includes(searchQ) ||
                l.meaning.toLowerCase().includes(searchQ) ||
                mod.moduleCode.toLowerCase().includes(searchQ)
              );
            });

            if (!matchedLayers.length) return "";

            const cardsHtml = matchedLayers
              .map((l) => {
                const isFocused = l.id === activeLayer.id;
                return `
                  <article class="hs-param-item ${isFocused ? "is-focused-layer" : ""}" data-param-id="${escapeHtml(l.id)}">
                    <div class="hs-param-top">
                      <div class="hs-param-name">
                        ${isFocused ? `<span class="hs-focus-tag">⭐ Layer Fokus Peta</span> ` : ""}
                        ${escapeHtml(l.name)}
                      </div>
                      <span class="hs-param-score-pill ${l.tierClass}">
                        ${l.score} / 100 &bull; ${escapeHtml(l.statusText)}
                      </span>
                    </div>
                    <div class="hs-param-bar-bg">
                      <div class="hs-param-bar-fill" style="width:${l.score}%; background:${l.barColor};"></div>
                    </div>
                    <p class="hs-param-meaning">
                      <strong>Makna Data:</strong> ${escapeHtml(l.meaning)}
                    </p>
                  </article>
                `;
              })
              .join("");

            return `
              <div class="hs-rep-mod-group">
                <div class="hs-rep-mod-name">${escapeHtml(mod.moduleCode)}</div>
                <div class="hs-param-cards-grid">${cardsHtml}</div>
              </div>
            `;
          })
          .join("");

        if (!modulesHtml) return "";

        return `
          <section class="hs-rep-pillar-section">
            <div class="hs-rep-pillar-banner">
              <div>${escapeHtml(pillar.pillarTitle)}</div>
              <span>Rata-rata Skor Pilar: ${pillar.avgScore} / 100</span>
            </div>
            ${modulesHtml}
          </section>
        `;
      })
      .join("");

    bodyEl.innerHTML =
      html ||
      `<div style="text-align:center; padding:32px; color:#64748b; font-size:0.86rem;">Tidak ada indikator yang cocok dengan kata kunci pencarian Anda.</div>`;

    if (resetScroll) {
      bodyEl.scrollTop = 0;
    }
  }

  /* ========================================================================
     5. EVENT BINDINGS & BOOTSTRAP
     ======================================================================== */
  function bindEvents() {
    document.getElementById("hs-layer-search-input")?.addEventListener("input", (e) => {
      renderSidebarLayerTree(e.target.value);
    });

    const workspace = document.getElementById("hs-gis-workspace");
    const sidebar = document.getElementById("hs-gis-sidebar");
    const expandBtn = document.getElementById("hs-btn-expand-sidebar");

    document.getElementById("hs-btn-collapse-sidebar")?.addEventListener("click", () => {
      sidebar?.classList.add("collapsed");
      workspace?.classList.add("sidebar-is-collapsed");
      if (expandBtn) expandBtn.hidden = false;
      setTimeout(() => map?.invalidateSize(), 250);
    });

    expandBtn?.addEventListener("click", () => {
      sidebar?.classList.remove("collapsed");
      workspace?.classList.remove("sidebar-is-collapsed");
      expandBtn.hidden = true;
      setTimeout(() => map?.invalidateSize(), 250);
    });

    // Toggle Ringkas / Penuh Banner Atas Peta
    document.getElementById("hs-btn-toggle-banner")?.addEventListener("click", (e) => {
      const banner = document.getElementById("hs-map-title-banner");
      if (!banner) return;
      const minimized = banner.classList.toggle("is-minimized");
      e.currentTarget.textContent = minimized ? "Tampilkan Info" : "Ringkas";
    });

    // Buka Kembali Hasil Inspeksi Terakhir
    document.getElementById("hs-btn-reopen-report")?.addEventListener("click", () => {
      if (lastSimulationData) openReportModal(lastSimulationData);
    });

    document.getElementById("hs-btn-inspect-center")?.addEventListener("click", () => {
      if (!map) return;
      const c = map.getCenter();
      inspectLocationAt(c.lat, c.lng);
    });

    document.getElementById("hs-btn-print-map")?.addEventListener("click", () => {
      window.print();
    });

    document.getElementById("hs-jump-preset")?.addEventListener("change", (e) => {
      const [latStr, lngStr, zoomStr] = String(e.target.value).split(",");
      const lat = Number(latStr);
      const lng = Number(lngStr);
      const zoom = Number(zoomStr) || 14;
      if (map && Number.isFinite(lat) && Number.isFinite(lng)) {
        map.flyTo([lat, lng], zoom, { duration: 1.1 });
      }
    });

    document.getElementById("hs-coord-jump-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const raw = document.getElementById("hs-coord-input")?.value || "";
      const parts = raw.split(",").map((s) => Number(s.trim()));
      if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
        map?.flyTo([parts[0], parts[1]], 15, { duration: 1.0 });
        inspectLocationAt(parts[0], parts[1]);
      } else {
        alert("Format koordinat tidak valid. Contoh: -6.2255, 106.8085");
      }
    });

    document.getElementById("hs-tool-measure")?.addEventListener("click", (e) => {
      isMeasureMode = !isMeasureMode;
      const btn = e.currentTarget;
      btn.classList.toggle("active", isMeasureMode);
      btn.textContent = isMeasureMode ? "📏 Mengukur..." : "📏 Ukur Jarak";
    });

    document.getElementById("hs-tool-h3")?.addEventListener("click", (e) => {
      isH3Visible = !isH3Visible;
      const btn = e.currentTarget;
      btn.classList.toggle("active", isH3Visible);
      btn.textContent = isH3Visible ? "⬡ Grid H3: ON" : "⬡ Grid H3: OFF";
      if (!isH3Visible && h3Polygon) {
        map?.removeLayer(h3Polygon);
      } else if (isH3Visible && inspectMarker && map) {
        const ll = inspectMarker.getLatLng();
        if (h3Polygon) map.removeLayer(h3Polygon);
        h3Polygon = L.polygon(buildHexagonVertices(ll.lat, ll.lng, 185), {
          color: "#059669",
          weight: 2,
          fillColor: "#10b981",
          fillOpacity: 0.16
        }).addTo(map);
      }
    });

    document.getElementById("hs-tool-clear")?.addEventListener("click", clearMapOverlays);

    document.getElementById("hs-btn-close-report")?.addEventListener("click", closeReportModal);

    document.getElementById("hs-report-backdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "hs-report-backdrop") {
        closeReportModal();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const backdrop = document.getElementById("hs-report-backdrop");
        if (backdrop && !backdrop.hidden) closeReportModal();
      }
    });

    document.getElementById("hs-btn-reroll-sim")?.addEventListener("click", () => {
      lastSimulationData = generateRandomSimulation(
        lastInspectedLatLng.lat,
        lastInspectedLatLng.lng
      );
      openReportModal(lastSimulationData);
    });

    document.getElementById("hs-btn-print-report")?.addEventListener("click", () => {
      window.print();
    });

    document.querySelectorAll("#hs-rep-pillar-tabs .hs-rep-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        activeReportPillar = tab.dataset.rpillar || "all";
        document
          .querySelectorAll("#hs-rep-pillar-tabs .hs-rep-tab")
          .forEach((t) => t.classList.toggle("active", t === tab));
        renderReportBody(true);
      });
    });

    document.getElementById("hs-rep-search-param")?.addEventListener("input", () => {
      renderReportBody(false);
    });

    document.getElementById("hs-btn-order-official-audit")?.addEventListener("click", () => {
      const { lat, lng } = lastInspectedLatLng;
      const h3 = computePseudoH3Index(lat, lng);
      const waMsg =
        `Halo Tim Spasial HuniScope AI (huniscope.id), saya telah mencoba WebGIS Inspeksi Lahan dan ingin mengajukan AUDIT RESMI (Cek Huni / Propdev):\n` +
        `• Koordinat Tapak: ${lat.toFixed(5)}, ${lng.toFixed(5)}\n` +
        `• Sel Heksagon H3: ${h3}\n` +
        `• Layer Fokus: ${activeLayer.name} (${activeLayer.pillarTitle})\n` +
        `Mohon info ketersediaan laporan PDF resmi untuk titik lokasi ini. Terima kasih.`;
      window.open(buildAdminWaLink(waMsg), "_blank", "noopener,noreferrer");
    });
  }

  function bootstrapWebGisPage() {
    renderSidebarLayerTree();
    selectActiveLayer("p5_m2_banjir");
    initInspectorMap();
    bindEvents();
  }

  bootstrapWebGisPage();
})();
