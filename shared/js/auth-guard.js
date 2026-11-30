/* ==========================================================================
   HUNISCOPE AI — MANDATORY AUTHENTICATION & ROLE GUARD (ISOLATED MODULE)
   Roles: 'pembeli' (Pembeli / Penyewa) | 'pengembang' (Penjual / Pengembang)
   ========================================================================== */

(() => {
  const SESSION_KEY = "huniscope_beta_session_v1";
  const LOGIN_PAGE_REL_PATH = "../../pages/login/index.html";
  const VALID_ROLES = ["pembeli", "pengembang"];

  function isOnLoginPage() {
    const normalizedHref = window.location.href.replace(/\\/g, "/");
    return normalizedHref.includes("/pages/login/");
  }

  function getUser() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !VALID_ROLES.includes(parsed.role)) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return parsed;
    } catch (err) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
  }

  function sendToSpreadsheet(payload) {
    const scriptUrl = window.HUNISCOPE_CONFIG?.APPS_SCRIPT_URL;
    if (!scriptUrl || typeof scriptUrl !== "string" || !scriptUrl.startsWith("http")) {
      return;
    }

    try {
      fetch(scriptUrl, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).catch(() => {});
    } catch (e) {
      // Abaikan jika offline agar UX tetap berjalan lancar
    }
  }

  function setUser(userData) {
    const safeRole = VALID_ROLES.includes(userData?.role) ? userData.role : "pembeli";
    const sessionObj = {
      nama: String(userData?.nama || "Pengguna HuniScope").trim(),
      kontak: String(userData?.kontak || "-").trim(),
      role: safeRole,
      loginAt: new Date().toISOString()
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));

    sendToSpreadsheet({
      nama: sessionObj.nama,
      kontak: sessionObj.kontak,
      role: safeRole === "pengembang" ? "Penjual / Pengembang" : "Pembeli / Penyewa",
      aktivitas: "Login / Akses Web Beta",
      keterangan: window.location.pathname
    });

    return sessionObj;
  }

  function logActivity(aktivitas, keterangan = "-") {
    const user = getUser();
    if (!user) return;

    sendToSpreadsheet({
      nama: user.nama,
      kontak: user.kontak,
      role: user.role === "pengembang" ? "Penjual / Pengembang" : "Pembeli / Penyewa",
      aktivitas,
      keterangan
    });
  }

  function isDeveloper() {
    const user = getUser();
    return user?.role === "pengembang";
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.replace(LOGIN_PAGE_REL_PATH);
  }

  function requireAuth() {
    const user = getUser();
    if (!user && !isOnLoginPage()) {
      window.location.replace(LOGIN_PAGE_REL_PATH);
      return null;
    }
    return user;
  }

  window.HuniAuth = {
    getUser,
    setUser,
    isDeveloper,
    logActivity,
    logout,
    requireAuth
  };

  // Eksekusi pengecekan sesi seketika saat file dimuat
  requireAuth();
})();
