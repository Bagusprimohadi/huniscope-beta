/* ==========================================================================
   HUNISCOPE AI — ISOLATED LOGIN GATEWAY LOGIC
   Connects to: shared/js/auth-guard.js & Google Apps Script Spreadsheet
   ========================================================================== */

(() => {
  const TARGET_HOME_URL = "../../pages/beranda/index.html";

  const formEl = document.getElementById("hs-login-form");
  const namaInput = document.getElementById("hs-input-nama");
  const kontakInput = document.getElementById("hs-input-kontak");
  const errorBox = document.getElementById("hs-form-error");
  const submitBtn = document.getElementById("hs-submit-login-btn");

  const activeSessionBox = document.getElementById("hs-active-session-box");
  const currentUserInfo = document.getElementById("hs-current-user-info");

  const demoPembeliBtn = document.getElementById("hs-demo-pembeli-btn");
  const demoPengembangBtn = document.getElementById("hs-demo-pengembang-btn");

  function showError(message) {
    if (!errorBox) return;
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function clearError() {
    if (!errorBox) return;
    errorBox.textContent = "";
    errorBox.hidden = true;
  }

  function isValidContact(value) {
    const trimmed = value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const digitsOnly = trimmed.replace(/[^0-9]/g, "");
    const phonePattern = /^[+0-9\s\-()]{9,20}$/;

    return emailPattern.test(trimmed) || (phonePattern.test(trimmed) && digitsOnly.length >= 9);
  }

  function completeLoginAndRedirect(userData) {
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Menyiapkan Ruang Kerja...";
    }

    if (window.HuniAuth && typeof window.HuniAuth.setUser === "function") {
      window.HuniAuth.setUser(userData);
    }

    setTimeout(() => {
      window.location.href = TARGET_HOME_URL;
    }, 250);
  }

  // 1. Tampilkan info sesi jika pengguna datang dari tombol "Ganti Akun"
  const existingUser = window.HuniAuth?.getUser ? window.HuniAuth.getUser() : null;
  if (existingUser && activeSessionBox && currentUserInfo) {
    const roleText =
      existingUser.role === "pengembang" ? "Penjual / Pengembang" : "Pembeli / Penyewa";
    currentUserInfo.textContent = `${existingUser.nama} (${roleText})`;
    activeSessionBox.hidden = false;

    if (namaInput) namaInput.value = existingUser.nama || "";
    if (kontakInput && existingUser.kontak !== "-") {
      kontakInput.value = existingUser.kontak || "";
    }

    const matchingRadio = document.querySelector(
      `input[name="hs-role"][value="${existingUser.role}"]`
    );
    if (matchingRadio) {
      matchingRadio.checked = true;
    }
  }

  // 2. Bersihkan pesan error saat pengguna mulai mengetik ulang
  [namaInput, kontakInput].forEach((inputEl) => {
    if (inputEl) {
      inputEl.addEventListener("input", clearError);
    }
  });

  // 3. Handler Submit Formulir Login / Registrasi Beta
  if (formEl) {
    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      clearError();

      const selectedRole =
        document.querySelector('input[name="hs-role"]:checked')?.value || "pembeli";
      const nama = namaInput?.value.trim() || "";
      const kontak = kontakInput?.value.trim() || "";

      if (nama.length < 2) {
        showError("Mohon masukkan nama lengkap atau nama perusahaan minimal 2 karakter.");
        namaInput?.focus();
        return;
      }

      if (!isValidContact(kontak)) {
        showError("Mohon masukkan nomor WhatsApp aktif (min. 9 digit) atau alamat email yang valid.");
        kontakInput?.focus();
        return;
      }

      completeLoginAndRedirect({
        nama,
        kontak,
        role: selectedRole
      });
    });
  }

  // 4. Handler Tombol Akses Cepat Demo (Pembeli & Pengembang)
  if (demoPembeliBtn) {
    demoPembeliBtn.addEventListener("click", () => {
      clearError();
      completeLoginAndRedirect({
        nama: "Andi Pratama (Demo Pembeli)",
        kontak: "081234567890",
        role: "pembeli"
      });
    });
  }

  if (demoPengembangBtn) {
    demoPengembangBtn.addEventListener("click", () => {
      clearError();
      completeLoginAndRedirect({
        nama: "PT Celebes Hunian (Demo Pengembang)",
        kontak: "081198765432",
        role: "pengembang"
      });
    });
  }
})();
