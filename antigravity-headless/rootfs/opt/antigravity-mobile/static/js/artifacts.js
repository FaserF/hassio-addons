/* ==========================================================================
   Antigravity Mobile — Conversation Artifacts Viewer (/artifact)
   ========================================================================== */

(() => {
  "use strict";

  function formatByteSize(bytes) {
    const n = Number(bytes || 0);
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  }

  function createArtifactsController({
    getSessionId,
    sendWS,
    openInfoModal,
    showToast,
    markdown,
  }) {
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
        const row = document.createElement("button");
        row.type = "button";
        row.className = "artifact-row";
        row.addEventListener("click", () => openDetail(a.name, sid));

        const top = document.createElement("div");
        top.className = "artifact-row-top";

        const badge = document.createElement("span");
        badge.className = `artifact-kind artifact-kind-${a.kind || "text"}`;
        badge.textContent = a.kind === "image" ? "IMG" : a.kind === "markdown" ? "MD" : "TXT";
        top.appendChild(badge);

        const title = document.createElement("span");
        title.className = "artifact-name";
        title.textContent = a.name;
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

        wrap.appendChild(row);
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

      if (art.kind !== "image" && typeof art.content === "string") {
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
        note.textContent = "Large artifact truncated to 256 KB for mobile preview.";
        wrap.appendChild(note);
      }

      if (art.kind === "image") {
        const img = document.createElement("img");
        img.className = "artifact-image";
        img.alt = art.name || "Artifact image";
        img.src =
          `./api/artifact-file?session=${encodeURIComponent(art.sessionId || "")}` +
          `&name=${encodeURIComponent(art.name || "")}`;
        wrap.appendChild(img);
      } else if (art.kind === "markdown") {
        const mdBox = document.createElement("div");
        mdBox.className = "msg-assistant artifact-md-view";
        mdBox.innerHTML = markdown.renderMarkdown(art.content || "");
        markdown.wireCopyButtons(mdBox, { showToast, onOpenArtifact: openDetail });
        wrap.appendChild(mdBox);
      } else {
        const pre = document.createElement("pre");
        pre.className = "info-pre";
        pre.textContent = art.content || "";
        wrap.appendChild(pre);
      }

      openInfoModal(art.name || "Artifact", wrap, { refreshCmd: null });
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
