/* ==========================================================================
   HUNISCOPE AI — EDUKASI PROPERTI & RISET LINGKUNGAN ENGINE
   Auto-loads articles from ./data/manifest.json (Supports .json & .md)
   ========================================================================== */

(() => {
  const MANIFEST_URL = "./data/manifest.json";
  const ADMIN_WA = window.HUNISCOPE_CONFIG?.ADMIN_WA || "628119944511";

  let allArticles = [];
  let activeCategory = "all";
  let activePillar = "all";
  let activeSort = "newest";
  let searchQuery = "";
  let currentArticle = null;

  /* ========================================================================
     1. UTILITIES
     ======================================================================== */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  function formatDateId(dateStr) {
    if (!dateStr) return "Terbaru";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function estimateReadTime(text) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 190));
    return `${mins} menit baca`;
  }

  function getPillarIcon(pillarText = "") {
    const p = pillarText.toLowerCase();
    if (p.includes("pilar 1") || p.includes("aman")) return "🛡️";
    if (p.includes("pilar 2") || p.includes("sehat")) return "🌿";
    if (p.includes("pilar 3") || p.includes("konektivitas")) return "🚉";
    if (p.includes("pilar 4") || p.includes("investasi")) return "📈";
    if (p.includes("pilar 5") || p.includes("bencana")) return "🌋";
    return "🛰️";
  }

  function buildAdminWaLink(message) {
    if (window.HUNISCOPE_CONFIG?.buildWaUrl) {
      return window.HUNISCOPE_CONFIG.buildWaUrl(message);
    }
    return `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`;
  }

  function renderCoverMedia(article, extraBadgeHtml = "") {
    const icon = getPillarIcon(article.pillar);
    const fallbackHtml = `
      <div class="hs-cover-fallback">
        <span class="hs-cover-fallback-icon">${icon}</span>
        <div>
          <div class="hs-cover-fallback-label">${escapeHtml(article.pillar || "HuniScope Research")}</div>
        </div>
      </div>
    `;

    if (!article.coverImage) {
      return `${fallbackHtml}${extraBadgeHtml}`;
    }

    return `
      <img
        src="${escapeHtml(article.coverImage)}"
        alt="${escapeHtml(article.title)}"
        loading="lazy"
        onerror="this.replaceWith(this.nextElementSibling.content.cloneNode(true))"
      />
      <template>${fallbackHtml}</template>
      ${extraBadgeHtml}
    `;
  }

  /* ========================================================================
     2. PARSER MARKDOWN (.md + YAML FRONTMATTER) & JSON (.json)
     ======================================================================== */
  function parseFrontmatter(rawMd) {
    const normalized = rawMd.replace(/\r\n/g, "\n");
    const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!match) {
      return { meta: {}, body: normalized };
    }

    const meta = {};
    match[1].split("\n").forEach((line) => {
      const idx = line.indexOf(":");
      if (idx === -1) return;
      const key = line.slice(0, idx).trim();
      let val = line.slice(idx + 1).trim();

      // Parse array inline seperti ["Tag 1", "Tag 2"]
      if (val.startsWith("[") && val.endsWith("]")) {
        try {
          meta[key] = JSON.parse(val);
          return;
        } catch {
          meta[key] = val
            .slice(1, -1)
            .split(",")
            .map((s) => s.trim().replace(/^["']|["']$/g, ""))
            .filter(Boolean);
          return;
        }
      }

      val = val.replace(/^["']|["']$/g, "");
      if (key === "featured") {
        meta[key] = val.toLowerCase() === "true";
      } else {
        meta[key] = val;
      }
    });

    return { meta, body: match[2].trim() };
  }

  function renderInlineMarkdown(text) {
    let html = escapeHtml(text);
    // Links: [label](https://...)
    html = html.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+|\.\.?\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );
    // Inline code
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
    // Bold
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    // Italic
    html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    return html;
  }

  function markdownToHtml(mdBody) {
    const lines = mdBody.replace(/\r\n/g, "\n").split("\n");
    const out = [];
    const headings = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i].trim();

      if (!line) {
        i++;
        continue;
      }

      // Horizontal rule
      if (/^(-{3,}|\*{3,})$/.test(line)) {
        out.push("<hr />");
        i++;
        continue;
      }

      // Headings (## atau ###)
      const hMatch = line.match(/^(#{2,3})\s+(.*)$/);
      if (hMatch) {
        const level = hMatch[1].length;
        const text = hMatch[2].trim();
        const id = `sec-${slugify(text) || headings.length + 1}`;
        headings.push({ id, text, level });
        out.push(`<h${level} id="${id}">${renderInlineMarkdown(text)}</h${level}>`);
        i++;
        continue;
      }

      // Blockquote
      if (line.startsWith(">")) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
          i++;
        }
        out.push(`<blockquote>${renderInlineMarkdown(quoteLines.join(" "))}</blockquote>`);
        continue;
      }

      // Markdown Table
      if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
        const parseRow = (rowStr) =>
          rowStr
            .trim()
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((cell) => cell.trim());

        const headers = parseRow(line);
        i += 2; // skip header & separator
        const rows = [];
        while (i < lines.length && lines[i].trim().includes("|")) {
          rows.push(parseRow(lines[i]));
          i++;
        }

        const thead = `<thead><tr>${headers.map((h) => `<th>${renderInlineMarkdown(h)}</th>`).join("")}</tr></thead>`;
        const tbody = `<tbody>${rows
          .map((r) => `<tr>${r.map((c) => `<td>${renderInlineMarkdown(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody>`;
        out.push(`<div class="hs-article-table-wrap"><table>${thead}${tbody}</table></div>`);
        continue;
      }

      // Unordered List
      if (/^[-*•]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
          i++;
        }
        out.push(`<ul>${items.map((it) => `<li>${renderInlineMarkdown(it)}</li>`).join("")}</ul>`);
        continue;
      }

      // Ordered List
      if (/^\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
          i++;
        }
        out.push(`<ol>${items.map((it) => `<li>${renderInlineMarkdown(it)}</li>`).join("")}</ol>`);
        continue;
      }

      // Paragraph
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !/^(#{2,3}\s+|>\s?|[-*•]\s+|\d+\.\s+|-{3,}$)/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i++;
      }
      out.push(`<p>${renderInlineMarkdown(paraLines.join(" "))}</p>`);
    }

    return { html: out.join("\n"), headings };
  }

  function jsonSectionsToHtml(data) {
    const out = [];
    const headings = [];

    if (Array.isArray(data.sections)) {
      data.sections.forEach((sec, idx) => {
        if (sec.heading) {
          const id = `sec-${slugify(sec.heading) || idx + 1}`;
          headings.push({ id, text: sec.heading, level: 2 });
          out.push(`<h2 id="${id}">${escapeHtml(sec.heading)}</h2>`);
        }

        if (Array.isArray(sec.paragraphs)) {
          sec.paragraphs.forEach((p) => {
            out.push(`<p>${renderInlineMarkdown(p)}</p>`);
          });
        }

        if (Array.isArray(sec.bullets) && sec.bullets.length) {
          out.push(
            `<ul>${sec.bullets.map((b) => `<li>${renderInlineMarkdown(b)}</li>`).join("")}</ul>`
          );
        }

        if (sec.quote) {
          out.push(`<blockquote>${renderInlineMarkdown(sec.quote)}</blockquote>`);
        }

        if (sec.callout) {
          out.push(`<div class="hs-callout-box">${renderInlineMarkdown(sec.callout)}</div>`);
        }
      });
    } else if (typeof data.body === "string") {
      return markdownToHtml(data.body);
    }

    return { html: out.join("\n"), headings };
  }

  async function loadSingleArticle(entry) {
    const fileUrl = typeof entry === "string" ? entry : entry.file;
    const isFeaturedOverride = typeof entry === "object" && Boolean(entry.featured);
    const res = await fetch(fileUrl, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`Gagal memuat ${fileUrl} (HTTP ${res.status})`);
    }

    const lower = fileUrl.toLowerCase();
    const fallbackSlug = slugify(fileUrl.split("/").pop().replace(/\.(json|md)$/i, ""));

    if (lower.endsWith(".md")) {
      const raw = await res.text();
      const { meta, body } = parseFrontmatter(raw);
      const parsed = markdownToHtml(body);
      const tags = Array.isArray(meta.tags)
        ? meta.tags
        : typeof meta.tags === "string"
        ? meta.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : [];

      return {
        slug: meta.slug || fallbackSlug,
        title: meta.title || "Artikel Edukasi HuniScope",
        category: meta.category || "Riset Lingkungan",
        pillar: meta.pillar || "Pilar Umum",
        date: meta.date || "",
        readTime: meta.readTime || estimateReadTime(body),
        author: meta.author || "Tim Riset HuniScope AI",
        coverImage: meta.coverImage || "",
        summary: meta.summary || body.replace(/[#>*`]/g, "").slice(0, 175) + "...",
        tags,
        featured: isFeaturedOverride || Boolean(meta.featured),
        sourceFormat: "MD",
        bodyHtml: parsed.html,
        headings: parsed.headings
      };
    }

    const json = await res.json();
    const parsed = jsonSectionsToHtml(json);
    const plainText = (json.sections || [])
      .map((s) => `${s.heading || ""} ${(s.paragraphs || []).join(" ")} ${(s.bullets || []).join(" ")}`)
      .join(" ");

    return {
      slug: json.slug || fallbackSlug,
      title: json.title || "Artikel Edukasi HuniScope",
      category: json.category || "Riset Lingkungan",
      pillar: json.pillar || "Pilar Umum",
      date: json.date || "",
      readTime: json.readTime || estimateReadTime(plainText),
      author: json.author || "Tim Riset HuniScope AI",
      coverImage: json.coverImage || "",
      summary: json.summary || plainText.slice(0, 175) + "...",
      tags: Array.isArray(json.tags) ? json.tags : [],
      featured: isFeaturedOverride || Boolean(json.featured),
      sourceFormat: "JSON",
      bodyHtml: parsed.html,
      headings: parsed.headings
    };
  }

  /* ========================================================================
     3. RENDER KATALOG & FILTER
     ======================================================================== */
  function buildCategoryTabs() {
    const container = document.getElementById("hs-edu-cat-tabs");
    if (!container) return;

    const categories = Array.from(new Set(allArticles.map((a) => a.category).filter(Boolean)));
    container.innerHTML = [
      `<button type="button" class="hs-edu-cat-btn ${activeCategory === "all" ? "active" : ""}" data-category="all">Semua Topik (${allArticles.length})</button>`,
      ...categories.map((cat) => {
        const count = allArticles.filter((a) => a.category === cat).length;
        return `<button type="button" class="hs-edu-cat-btn ${activeCategory === cat ? "active" : ""}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)} (${count})</button>`;
      })
    ].join("");

    container.querySelectorAll(".hs-edu-cat-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.category || "all";
        container
          .querySelectorAll(".hs-edu-cat-btn")
          .forEach((b) => b.classList.toggle("active", b === btn));
        renderCatalog();
      });
    });
  }

  function updateHeroStats() {
    const statsEl = document.getElementById("hs-edu-hero-stats");
    if (!statsEl) return;
    const catCount = new Set(allArticles.map((a) => a.category)).size;
    statsEl.innerHTML = `
      <span class="hs-stat-pill">📚 ${allArticles.length} Artikel Terbit</span>
      <span class="hs-stat-pill">🧭 ${catCount} Kategori Riset</span>
    `;
  }

  function getFilteredArticles() {
    const q = searchQuery.trim().toLowerCase();

    const filtered = allArticles.filter((a) => {
      if (activeCategory !== "all" && a.category !== activeCategory) return false;
      if (activePillar !== "all" && !a.pillar.toLowerCase().includes(activePillar.toLowerCase())) {
        return false;
      }
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.pillar.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    filtered.sort((a, b) => {
      if (activeSort === "title") return a.title.localeCompare(b.title, "id");
      const ta = new Date(a.date || 0).getTime();
      const tb = new Date(b.date || 0).getTime();
      return activeSort === "oldest" ? ta - tb : tb - ta;
    });

    return filtered;
  }

  function createArticleCardElement(article) {
    const card = document.createElement("article");
    card.className = "hs-edu-card";
    card.tabIndex = 0;

    const tagsHtml = article.tags
      .slice(0, 3)
      .map((t) => `<span class="hs-tag-chip">#${escapeHtml(t)}</span>`)
      .join("");

    card.innerHTML = `
      <div class="hs-card-media">
        ${renderCoverMedia(article)}
      </div>
      <div class="hs-card-body">
        <div class="hs-meta-badges">
          <span class="hs-badge-cat">${escapeHtml(article.category)}</span>
          <span class="hs-badge-pillar">${escapeHtml(article.pillar)}</span>
          <span class="hs-badge-format">${escapeHtml(article.sourceFormat)}</span>
        </div>
        <h3 class="hs-card-title">${escapeHtml(article.title)}</h3>
        <p class="hs-card-summary">${escapeHtml(article.summary)}</p>
        ${tagsHtml ? `<div class="hs-card-tags">${tagsHtml}</div>` : ""}
        <div class="hs-card-meta-row">
          <span>${escapeHtml(formatDateId(article.date))} &bull; ${escapeHtml(article.readTime)}</span>
          <span class="hs-read-more-link">Baca &rarr;</span>
        </div>
      </div>
    `;

    card.addEventListener("click", () => openArticleReader(article.slug, true));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openArticleReader(article.slug, true);
      }
    });

    return card;
  }

  function renderCatalog() {
    const featuredSlot = document.getElementById("hs-edu-featured-slot");
    const gridEl = document.getElementById("hs-edu-grid");
    const gridHead = document.getElementById("hs-edu-grid-head");
    const countEl = document.getElementById("hs-edu-result-count");
    const statusBox = document.getElementById("hs-edu-status-box");

    if (!featuredSlot || !gridEl) return;

    const list = getFilteredArticles();
    featuredSlot.innerHTML = "";
    gridEl.innerHTML = "";

    if (!list.length) {
      if (gridHead) gridHead.hidden = true;
      if (statusBox) {
        statusBox.hidden = false;
        statusBox.className = "hs-edu-status-box";
        statusBox.innerHTML = `Tidak ada artikel yang cocok dengan filter atau pencarian <strong>"${escapeHtml(searchQuery)}"</strong>.`;
      }
      return;
    }

    if (statusBox) statusBox.hidden = true;

    const showFeatured = !searchQuery.trim() && activeCategory === "all" && activePillar === "all";
    let restArticles = list;

    if (showFeatured && list.length > 0) {
      const featured = list.find((a) => a.featured) || list[0];
      restArticles = list.filter((a) => a.slug !== featured.slug);

      const featEl = document.createElement("article");
      featEl.className = "hs-featured-card";
      featEl.tabIndex = 0;
      featEl.innerHTML = `
        <div class="hs-featured-media">
          ${renderCoverMedia(featured, '<span class="hs-featured-badge">⭐ SOROTAN UTAMA</span>')}
        </div>
        <div class="hs-featured-content">
          <div class="hs-meta-badges">
            <span class="hs-badge-cat">${escapeHtml(featured.category)}</span>
            <span class="hs-badge-pillar">${escapeHtml(featured.pillar)}</span>
            <span class="hs-badge-format">${escapeHtml(featured.sourceFormat)}</span>
          </div>
          <h2>${escapeHtml(featured.title)}</h2>
          <p class="hs-featured-summary">${escapeHtml(featured.summary)}</p>
          <div class="hs-card-meta-row">
            <span>✍️ ${escapeHtml(featured.author)} &bull; ${escapeHtml(formatDateId(featured.date))} &bull; ${escapeHtml(featured.readTime)}</span>
            <span class="hs-read-more-link">Baca Riset Lengkap &rarr;</span>
          </div>
        </div>
      `;
      featEl.addEventListener("click", () => openArticleReader(featured.slug, true));
      featEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openArticleReader(featured.slug, true);
        }
      });
      featuredSlot.appendChild(featEl);
    }

    if (restArticles.length > 0) {
      if (gridHead) gridHead.hidden = false;
      if (countEl) countEl.textContent = `Menampilkan ${restArticles.length} artikel`;
      restArticles.forEach((article) => {
        gridEl.appendChild(createArticleCardElement(article));
      });
    } else if (gridHead) {
      gridHead.hidden = true;
    }
  }

  /* ========================================================================
     4. READER VIEW & NAVIGASI URL (?slug=...)
     ======================================================================== */
  function openArticleReader(slug, pushHistory = false) {
    const article = allArticles.find((a) => a.slug === slug);
    if (!article) {
      showCatalogView(false);
      return;
    }

    currentArticle = article;

    if (pushHistory) {
      const url = new URL(window.location.href);
      url.searchParams.set("slug", article.slug);
      window.history.pushState({ slug: article.slug }, "", url);
    }

    document.title = `${article.title} — Edukasi HuniScope AI`;

    const catalogView = document.getElementById("hs-edu-catalog-view");
    const readerView = document.getElementById("hs-edu-reader-view");
    const progressTrack = document.getElementById("hs-read-progress-track");
    const articleEl = document.getElementById("hs-reader-article");
    const tocCard = document.getElementById("hs-reader-toc-card");
    const tocEl = document.getElementById("hs-reader-toc");

    if (catalogView) catalogView.hidden = true;
    if (readerView) readerView.hidden = false;
    if (progressTrack) progressTrack.hidden = false;

    const tagsHtml = article.tags
      .map((t) => `<span class="hs-tag-chip">#${escapeHtml(t)}</span>`)
      .join("");

    if (articleEl) {
      articleEl.innerHTML = `
        <div class="hs-article-hero-cover">
          ${renderCoverMedia(article)}
        </div>
        <header class="hs-article-header">
          <div class="hs-meta-badges">
            <span class="hs-badge-cat">${escapeHtml(article.category)}</span>
            <span class="hs-badge-pillar">${escapeHtml(article.pillar)}</span>
            <span class="hs-badge-format">Sumber: ${escapeHtml(article.sourceFormat)}</span>
          </div>
          <h1>${escapeHtml(article.title)}</h1>
          <p class="hs-article-lead">${escapeHtml(article.summary)}</p>
          <div class="hs-article-byline">
            <span>✍️ ${escapeHtml(article.author)}</span>
            <span>📅 ${escapeHtml(formatDateId(article.date))}</span>
            <span>⏱️ ${escapeHtml(article.readTime)}</span>
          </div>
        </header>
        <div class="hs-article-prose">
          ${article.bodyHtml}
        </div>
        ${
          tagsHtml
            ? `<footer class="hs-article-footer-tags"><strong>Tag Topik:</strong> ${tagsHtml}</footer>`
            : ""
        }
      `;
    }

    // Daftar Isi Otomatis
    if (tocCard && tocEl) {
      if (article.headings.length > 0) {
        tocCard.hidden = false;
        tocEl.innerHTML = article.headings
          .map(
            (h) =>
              `<a href="#${escapeHtml(h.id)}" style="padding-left:${h.level === 3 ? "18px" : "8px"}">${escapeHtml(h.text)}</a>`
          )
          .join("");
      } else {
        tocCard.hidden = true;
      }
    }

    // Artikel Terkait
    const relatedSec = document.getElementById("hs-related-section");
    const relatedGrid = document.getElementById("hs-related-grid");
    const related = allArticles.filter((a) => a.slug !== article.slug).slice(0, 3);
    if (relatedSec && relatedGrid) {
      relatedGrid.innerHTML = "";
      if (related.length > 0) {
        relatedSec.hidden = false;
        related.forEach((rel) => relatedGrid.appendChild(createArticleCardElement(rel)));
      } else {
        relatedSec.hidden = true;
      }
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    updateReadingProgress();
  }

  function showCatalogView(pushHistory = false) {
    currentArticle = null;

    if (pushHistory) {
      const url = new URL(window.location.href);
      url.searchParams.delete("slug");
      window.history.pushState({}, "", url);
    }

    document.title = "Edukasi Properti & Riset Lingkungan — HuniScope AI (huniscope.id)";

    const catalogView = document.getElementById("hs-edu-catalog-view");
    const readerView = document.getElementById("hs-edu-reader-view");
    const progressTrack = document.getElementById("hs-read-progress-track");

    if (catalogView) catalogView.hidden = false;
    if (readerView) readerView.hidden = true;
    if (progressTrack) progressTrack.hidden = true;

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateReadingProgress() {
    const bar = document.getElementById("hs-read-progress-bar");
    if (!bar || !currentArticle) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    bar.style.width = `${pct}%`;
  }

  /* ========================================================================
     5. EVENT BINDINGS & BOOTSTRAP
     ======================================================================== */
  function bindEvents() {
    document.getElementById("hs-edu-search-input")?.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderCatalog();
    });

    document.getElementById("hs-edu-pillar-filter")?.addEventListener("change", (e) => {
      activePillar = e.target.value;
      renderCatalog();
    });

    document.getElementById("hs-edu-sort-select")?.addEventListener("change", (e) => {
      activeSort = e.target.value;
      renderCatalog();
    });

    document.getElementById("hs-btn-back-catalog")?.addEventListener("click", () => {
      showCatalogView(true);
    });

    document.getElementById("hs-btn-print-article")?.addEventListener("click", () => {
      window.print();
    });

    document.getElementById("hs-btn-copy-link")?.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      try {
        await navigator.clipboard.writeText(window.location.href);
        const orig = btn.textContent;
        btn.textContent = "✅ Tautan Disalin";
        setTimeout(() => (btn.textContent = orig), 1800);
      } catch {
        prompt("Salin tautan artikel ini:", window.location.href);
      }
    });

    document.getElementById("hs-btn-edu-wa")?.addEventListener("click", () => {
      const topic = currentArticle ? currentArticle.title : "Edukasi Properti HuniScope";
      const msg = `Halo Tim HuniScope AI, saya baru membaca artikel "${topic}" dan ingin berkonsultasi mengenai inspeksi lahan / riset properti.`;
      window.open(buildAdminWaLink(msg), "_blank", "noopener,noreferrer");
    });

    window.addEventListener("scroll", updateReadingProgress, { passive: true });

    window.addEventListener("popstate", () => {
      const slug = new URLSearchParams(window.location.search).get("slug");
      if (slug) {
        openArticleReader(slug, false);
      } else {
        showCatalogView(false);
      }
    });
  }

  async function bootstrapEdukasiPage() {
    bindEvents();

    const statusBox = document.getElementById("hs-edu-status-box");
    if (statusBox) {
      statusBox.hidden = false;
      statusBox.textContent = "⏳ Memuat katalog artikel riset HuniScope AI...";
    }

    try {
      const res = await fetch(MANIFEST_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const manifest = await res.json();
      const entries = Array.isArray(manifest.articles) ? manifest.articles : [];

      const loaded = await Promise.allSettled(entries.map(loadSingleArticle));
      allArticles = loaded
        .filter((r) => r.status === "fulfilled")
        .map((r) => r.value);

      if (!allArticles.length) {
        throw new Error("Belum ada artikel valid yang terdaftar di manifest.json.");
      }

      updateHeroStats();
      buildCategoryTabs();
      renderCatalog();

      // Cek apakah user membuka langsung tautan artikel (?slug=...)
      const initialSlug = new URLSearchParams(window.location.search).get("slug");
      if (initialSlug) {
        openArticleReader(initialSlug, false);
      }
    } catch (err) {
      console.error("[HuniScope Edukasi]", err);
      if (statusBox) {
        statusBox.hidden = false;
        statusBox.className = "hs-edu-status-box is-error";
        statusBox.innerHTML = `
          <strong>Gagal memuat arsip artikel dari <code>${MANIFEST_URL}</code>.</strong><br/>
          Pastikan situs dijalankan melalui server HTTP/HTTPS (misal: Live Server, GitHub Pages, Cloudflare Pages, atau hosting) bukan dibuka langsung via <code>file://</code>.
        `;
      }
    }
  }

  bootstrapEdukasiPage();
})();
