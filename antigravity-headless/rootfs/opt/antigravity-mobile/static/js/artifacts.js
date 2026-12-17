/* ==========================================================================
   Antigravity Mobile — Conversation Artifacts Viewer (/artifact)
   ========================================================================== */

(() => {
  "use strict";

  const DOWNLOAD_ICON =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
  const MAX_SHARE_BYTES = 20 * 1024 * 1024;
  // Strictly passive, non-scriptable MIME types for same-origin blob: downloads
  // (never assign text/html, image/svg+xml, application/xhtml+xml, or text/javascript).
  const PASSIVE_DOWNLOAD_MIMES = {
    pdf: "application/pdf",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    gif: "image/gif",
    zip: "application/zip",
    csv: "text/csv",
    json: "application/json",
    txt: "text/plain",
    md: "text/plain",
    markdown: "text/plain",
    log: "text/plain",
    yaml: "text/plain",
    yml: "text/plain",
  };

  function safeDownloadMime(filename) {
    const clean = String(filename || "");
    const dot = clean.lastIndexOf(".");
    if (dot < 0) return "application/octet-stream";
    const ext = clean.slice(dot + 1).toLowerCase();
    return PASSIVE_DOWNLOAD_MIMES[ext] || "application/octet-stream";
  }

  function formatByteSize(bytes) {
    const n = Number(bytes || 0);
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  }

  function artifactUrl(sessionId, name, { download = false } = {}) {
    return (
      `./api/artifact-file?session=${encodeURIComponent(sessionId || "")}` +
      `&name=${encodeURIComponent(name || "")}` +
      (download ? "&download=1" : "")
    );
  }

  function artifactFilename(name, displayName) {
    if (displayName) return displayName;
    const parts = String(name || "artifact").split("/");
    return parts[parts.length - 1] || "artifact";
  }

  function kindLabel(kind) {
    if (kind === "image") return "IMG";
    if (kind === "markdown") return "MD";
    if (kind === "file") return "FILE";
    return "TXT";
  }

  function createArtifactsController({
    getSessionId,
    sendWS,
    openInfoModal,
    showToast,
    markdown,
  }) {
    async function triggerBlobDownload(url, filename, triggerEl) {
      if (triggerEl && triggerEl.dataset.downloading === "1") return;
      if (triggerEl) {
        triggerEl.dataset.downloading = "1";
        triggerEl.setAttribute("aria-busy", "true");
      }
      try {
        // Fetch inside the authenticated WebView (carries mTLS client certs and
        // HA Ingress session cookies) so mobile Companion Apps save via blob:
        // instead of handing an unauthenticated HTTPS URL to system DownloadManager.
        const resp = await fetch(url, { credentials: "same-origin" });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const buf = await resp.arrayBuffer();
        const blob = new Blob([buf], { type: safeDownloadMime(filename) });
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = filename || "artifact";
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
      } catch (err) {
        const msg = err && err.message ? err.message : "Network error";
        showToast(`Download failed (${msg})`);
      } finally {
        if (triggerEl) {
          delete triggerEl.dataset.downloading;
          triggerEl.removeAttribute("aria-busy");
        }
      }
    }

    function wireDownloadLink(linkEl, url, filename) {
      linkEl.addEventListener("click", (ev) => {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
        ev.preventDefault();
        triggerBlobDownload(url, filename, linkEl);
      });
    }

    function openList(sessionId) {
      openInfoModal(
        "Conversation Artifacts",
        `<p class="modal-muted">Loading artifacts…</p>`,
        { refreshCmd: "artifact" }
      );
      sendWS({ type: "list_artifacts", sessionId: sessionId || getSessionId() || "" });
    }

    function openDetail(name, sessionId) {
      openInfoModal(
        name,
        `<p class="modal-muted">Loading ${markdown.escapeHtml(name)}…</p>`,
        { refreshCmd: null }
      );
      sendWS({ type: "get_artifact", name, sessionId: sessionId || getSessionId() || "" });
    }

    function renderList(msg) {
      const items = Array.isArray(msg.artifacts) ? msg.artifacts : [];
      const sid = msg.sessionId || getSessionId() || "";
      const wrap = document.createElement("div");
      wrap.className = "artifacts-list";

      if (!items.length) {
        const empty = document.createElement("p");
        empty.className = "modal-muted";
        empty.textContent = "No artifacts have been produced in this conversation yet.";
        wrap.appendChild(empty);
        openInfoModal("Conversation Artifacts", wrap, { refreshCmd: "artifact" });
        return;
      }

      items.forEach((a) => {
        const rowWrap = document.createElement("div");
        rowWrap.className = "artifact-row-wrap";

        const row = document.createElement("button");
        row.type = "button";
        row.className = "artifact-row";
        row.addEventListener("click", () => openDetail(a.name, sid));

        const top = document.createElement("div");
        top.className = "artifact-row-top";

        const badge = document.createElement("span");
        badge.className = `artifact-kind artifact-kind-${a.kind || "text"}`;
        badge.textContent = kindLabel(a.kind);
        top.appendChild(badge);

        if (a.scope === "scratch") {
          const sc = document.createElement("span");
          sc.className = "artifact-scope-pill";
          sc.textContent = "scratch";
          top.appendChild(sc);
        }

        const title = document.createElement("span");
        title.className = "artifact-name";
        title.textContent = artifactFilename(a.name, a.displayName);
        top.appendChild(title);

        if (a.requestFeedback) {
          const fb = document.createElement("span");
          fb.className = "artifact-feedback-pill";
          fb.textContent = "Needs feedback";
          top.appendChild(fb);
        }

        row.appendChild(top);

        if (a.summary) {
          const sum = document.createElement("div");
          sum.className = "artifact-summary";
          sum.textContent = a.summary;
          row.appendChild(sum);
        }

        const meta = document.createElement("div");
        meta.className = "artifact-meta";
        const parts = [formatByteSize(a.size)];
        if (a.mtime) {
          try {
            parts.push(new Date(a.mtime * 1000).toLocaleString());
          } catch (_) {}
        }
        meta.textContent = parts.join(" · ");
        row.appendChild(meta);

        rowWrap.appendChild(row);

        if (a.downloadable !== false) {
          const fileName = artifactFilename(a.name, a.displayName);
          const dlUrl = artifactUrl(sid, a.name, { download: true });
          const dl = document.createElement("a");
          dl.className = "artifact-dl-btn";
          dl.href = dlUrl;
          dl.setAttribute("download", fileName);
          dl.title = `Download ${fileName}`;
          dl.setAttribute("aria-label", `Download ${fileName}`);
          dl.innerHTML = DOWNLOAD_ICON;
          wireDownloadLink(dl, dlUrl, fileName);
          rowWrap.appendChild(dl);
        }

        wrap.appendChild(rowWrap);
      });

      openInfoModal(`Artifacts (${items.length})`, wrap, { refreshCmd: "artifact" });
    }

    function renderContent(art) {
      const wrap = document.createElement("div");
      wrap.className = "artifact-viewer";

      const bar = document.createElement("div");
      bar.className = "artifact-toolbar";

      const backBtn = document.createElement("button");
      backBtn.type = "button";
      backBtn.className = "secondary-btn compact";
      backBtn.textContent = "← All artifacts";
      backBtn.addEventListener("click", () => openList(art.sessionId));
      bar.appendChild(backBtn);

      const actions = document.createElement("div");
      actions.className = "artifact-toolbar-actions";
      const fileLabel = artifactFilename(art.name, art.displayName);
      const downloadHref = artifactUrl(art.sessionId, art.name, { download: true });

      if (art.downloadable !== false) {
        const dlBtn = document.createElement("a");
        dlBtn.className = "secondary-btn compact artifact-dl-action";
        dlBtn.href = downloadHref;
        dlBtn.setAttribute("download", fileLabel);
        dlBtn.textContent = "Download";
        wireDownloadLink(dlBtn, downloadHref, fileLabel);
        actions.appendChild(dlBtn);

        if (
          typeof navigator.share === "function" &&
          typeof navigator.canShare === "function" &&
          Number(art.size || 0) <= MAX_SHARE_BYTES
        ) {
          const shareBtn = document.createElement("button");
          shareBtn.type = "button";
          shareBtn.className = "secondary-btn compact";
          shareBtn.textContent = "Share";
          shareBtn.addEventListener("click", async () => {
            shareBtn.disabled = true;
            try {
              const resp = await fetch(downloadHref, { credentials: "same-origin" });
              if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
              const buf = await resp.arrayBuffer();
              const file = new File([buf], fileLabel, {
                type: safeDownloadMime(fileLabel),
              });
              if (navigator.canShare({ files: [file] })) {
                await navigator.share({ files: [file], title: fileLabel });
              } else {
                triggerBlobDownload(downloadHref, fileLabel, dlBtn);
              }
            } catch (err) {
              if (!err || err.name !== "AbortError") {
                showToast("Share unavailable — use Download");
              }
            } finally {
              shareBtn.disabled = false;
            }
          });
          actions.appendChild(shareBtn);
        }
      }

      if (art.kind !== "image" && art.kind !== "file" && typeof art.content === "string") {
        const copyRaw = document.createElement("button");
        copyRaw.type = "button";
        copyRaw.className = "secondary-btn compact";
        copyRaw.textContent = "Copy raw";
        copyRaw.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(art.content);
            showToast("Copied artifact text");
          } catch {
            showToast("Copy unavailable");
          }
        });
        actions.appendChild(copyRaw);
      }

      if (art.path) {
        const copyPath = document.createElement("button");
        copyPath.type = "button";
        copyPath.className = "secondary-btn compact";
        copyPath.textContent = "Copy path";
        copyPath.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(art.path);
            showToast("Copied " + art.path);
          } catch {
            showToast(art.path);
          }
        });
        actions.appendChild(copyPath);
      }

      bar.appendChild(actions);
      wrap.appendChild(bar);

      if (art.summary) {
        const sum = document.createElement("div");
        sum.className = "artifact-detail-summary";
        sum.textContent = art.summary;
        wrap.appendChild(sum);
      }

      if (art.truncated) {
        const note = document.createElement("div");
        note.className = "artifact-truncated-note";
        note.textContent = "Large artifact truncated to 256 KB for mobile preview — use Download for the full file.";
        wrap.appendChild(note);
      }

      if (art.kind === "image") {
        const img = document.createElement("img");
        img.className = "artifact-image";
        img.alt = fileLabel || "Artifact image";
        img.src = artifactUrl(art.sessionId, art.name);
        wrap.appendChild(img);
      } else if (art.kind === "markdown") {
        const mdBox = document.createElement("div");
        mdBox.className = "msg-assistant artifact-md-view";
        mdBox.innerHTML = markdown.renderMarkdown(art.content || "");
        markdown.wireCopyButtons(mdBox, { showToast, onOpenArtifact: openDetail });
        wrap.appendChild(mdBox);
      } else if (art.kind === "file") {
        const card = document.createElement("div");
        card.className = "artifact-file-card";
        const heading = document.createElement("div");
        heading.className = "artifact-file-card-name";
        heading.textContent = fileLabel;
        const metaLine = document.createElement("div");
        metaLine.className = "artifact-meta";
        metaLine.textContent = `${formatByteSize(art.size)} · Binary file (download to open locally)`;
        card.append(heading, metaLine);
        if (art.downloadable !== false) {
          const primaryDl = document.createElement("a");
          primaryDl.className = "primary-btn artifact-dl-action";
          primaryDl.href = downloadHref;
          primaryDl.setAttribute("download", fileLabel);
          primaryDl.textContent = `Download ${fileLabel}`;
          wireDownloadLink(primaryDl, downloadHref, fileLabel);
          card.appendChild(primaryDl);
        } else {
          const tooBig = document.createElement("div");
          tooBig.className = "artifact-truncated-note";
          tooBig.textContent = "File exceeds the 50 MB web download limit.";
          card.appendChild(tooBig);
        }
        wrap.appendChild(card);
      } else {
        const pre = document.createElement("pre");
        pre.className = "info-pre";
        pre.textContent = art.content || "";
        wrap.appendChild(pre);
      }

      openInfoModal(fileLabel || "Artifact", wrap, { refreshCmd: null });
    }

    return {
      openList,
      openDetail,
      renderList,
      renderContent,
    };
  }

  window.AgArtifacts = {
    createArtifactsController,
  };
})();
