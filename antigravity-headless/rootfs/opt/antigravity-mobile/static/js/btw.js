/* Side Question (/btw) floating card controller for Antigravity Mobile */
(function () {
  "use strict";

  function summarizeTools(tools, deniedTools) {
    const counts = new Map();
    (tools || []).forEach((t) => {
      const name = String(t.name || t.title || "tool").trim();
      counts.set(name, (counts.get(name) || 0) + 1);
    });
    const total = (tools || []).length;
    const parts = [];
    if (total > 0) {
      const breakdown = Array.from(counts.entries())
        .slice(0, 4)
        .map(([n, c]) => (c > 1 ? `${c} ${n}` : n))
        .join(", ");
      parts.push(`Called ${total} ${total === 1 ? "tool" : "tools"}${breakdown ? ` (${breakdown})` : ""}`);
    }
    const denied = Array.isArray(deniedTools) ? deniedTools.length : 0;
    if (denied > 0) {
      parts.push(`${denied} skipped (needs approval)`);
    }
    return parts.join(" · ");
  }

  function createBtwController(deps) {
    const {
      cardEl,
      state,
      sendWS,
      renderMarkdown,
      wireCopyButtons,
      wireArtifactLinks,
      showToast,
    } = deps;

    let items = [];
    let activeIndex = -1;
    let visible = false;
    let pendingQuestion = null;

    function currentItem() {
      if (activeIndex >= 0 && activeIndex < items.length) return items[activeIndex];
      return items.length ? items[items.length - 1] : null;
    }

    function hasRunning() {
      return Boolean(pendingQuestion) || items.some((b) => b.status === "running");
    }

    function copyText(text) {
      const value = String(text || "");
      if (!value) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(
          () => showToast("Copied /btw answer"),
          () => fallbackCopy(value)
        );
      } else {
        fallbackCopy(value);
      }
    }

    function fallbackCopy(value) {
      try {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showToast("Copied /btw answer");
      } catch {
        showToast("Could not copy to clipboard");
      }
    }

    function renderAnswerInto(el, item) {
      el.innerHTML = "";
      if (item.answer) {
        const md = document.createElement("div");
        md.className = "md-body btw-md";
        md.innerHTML = renderMarkdown(item.answer);
        wireCopyButtons(md);
        if (typeof wireArtifactLinks === "function") wireArtifactLinks(md);
        el.appendChild(md);
      } else if (item.status === "running") {
        const p = document.createElement("div");
        p.className = "btw-placeholder";
        p.textContent = "Answering from this conversation…";
        el.appendChild(p);
      } else if (item.status === "cancelled") {
        const p = document.createElement("div");
        p.className = "btw-placeholder";
        p.textContent = "Side question cancelled.";
        el.appendChild(p);
      } else if (item.status !== "error") {
        const p = document.createElement("div");
        p.className = "btw-placeholder";
        p.textContent = "(no response)";
        el.appendChild(p);
      }

      if (item.status === "error" && item.error) {
        const err = document.createElement("div");
        err.className = "btw-error";
        err.textContent = item.error;
        el.appendChild(err);
      }
    }

    function render() {
      if (!cardEl) return;
      if (!visible) {
        cardEl.classList.add("hidden");
        cardEl.innerHTML = "";
        return;
      }

      const item = pendingQuestion
        ? {
            btwId: "__pending__",
            question: pendingQuestion,
            answer: "",
            tools: [],
            deniedTools: [],
            status: "running",
            error: "",
            promoted: false,
          }
        : currentItem();

      if (!item) {
        visible = false;
        cardEl.classList.add("hidden");
        cardEl.innerHTML = "";
        return;
      }

      cardEl.classList.remove("hidden");
      cardEl.innerHTML = "";

      // Header
      const header = document.createElement("div");
      header.className = "btw-header";

      const left = document.createElement("div");
      left.className = "btw-header-left";

      const badge = document.createElement("span");
      badge.className = "btw-badge";
      badge.textContent = "/btw";
      left.appendChild(badge);

      const statusEl = document.createElement("span");
      statusEl.className = "btw-status" + (item.status === "running" ? " running" : "");
      if (item.status === "running") {
        statusEl.textContent = "Answering…";
      } else if (item.status === "cancelled") {
        statusEl.textContent = "Cancelled";
      } else if (item.status === "error") {
        statusEl.textContent = "Error";
      } else if (items.length > 1 && !pendingQuestion) {
        statusEl.textContent = `${activeIndex + 1} / ${items.length}`;
      } else {
        statusEl.textContent = "Side question";
      }
      left.appendChild(statusEl);

      const actions = document.createElement("div");
      actions.className = "btw-header-actions";

      if (items.length > 1 && !pendingQuestion) {
        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "btw-icon-btn";
        prevBtn.textContent = "‹";
        prevBtn.title = "Previous /btw";
        prevBtn.setAttribute("aria-label", "Previous side question");
        prevBtn.disabled = activeIndex <= 0;
        prevBtn.addEventListener("click", () => {
          if (activeIndex > 0) {
            activeIndex -= 1;
            render();
          }
        });

        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "btw-icon-btn";
        nextBtn.textContent = "›";
        nextBtn.title = "Next /btw";
        nextBtn.setAttribute("aria-label", "Next side question");
        nextBtn.disabled = activeIndex >= items.length - 1;
        nextBtn.addEventListener("click", () => {
          if (activeIndex < items.length - 1) {
            activeIndex += 1;
            render();
          }
        });
        actions.append(prevBtn, nextBtn);
      }

      if (item.status === "running" && !pendingQuestion) {
        const stopBtn = document.createElement("button");
        stopBtn.type = "button";
        stopBtn.className = "btw-action-btn danger";
        stopBtn.textContent = "Stop";
        stopBtn.addEventListener("click", () => {
          sendWS({ type: "btw_cancel", btwId: item.btwId });
        });
        actions.appendChild(stopBtn);
      }

      if (item.answer) {
        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "btw-action-btn";
        copyBtn.textContent = "Copy";
        copyBtn.addEventListener("click", () => copyText(item.answer));
        actions.appendChild(copyBtn);
      }

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "btw-icon-btn";
      closeBtn.textContent = "✕";
      closeBtn.title = "Dismiss";
      closeBtn.setAttribute("aria-label", "Dismiss side question");
      closeBtn.addEventListener("click", () => {
        visible = false;
        render();
      });
      actions.appendChild(closeBtn);

      header.append(left, actions);
      cardEl.appendChild(header);

      // Question line
      const qEl = document.createElement("div");
      qEl.className = "btw-question";
      qEl.textContent = item.question || "";
      cardEl.appendChild(qEl);

      // Tool summary / live steps
      const tools = Array.isArray(item.tools) ? item.tools : [];
      const deniedTools = Array.isArray(item.deniedTools) ? item.deniedTools : [];
      if (tools.length || deniedTools.length) {
        const summaryText = summarizeTools(tools, deniedTools);
        const det = document.createElement("details");
        det.className = "btw-tools";
        if (item.status === "running") det.open = true;

        const sum = document.createElement("summary");
        sum.textContent = summaryText || "Tools";
        det.appendChild(sum);

        const list = document.createElement("div");
        list.className = "btw-tool-list";
        tools.forEach((t) => {
          const row = document.createElement("div");
          row.className = "btw-tool-row";
          const icon = document.createElement("span");
          const st = String(t.status || "").toLowerCase();
          if (st === "denied" || st === "failed" || st === "error") {
            icon.className = "btw-tool-icon err";
            icon.textContent = "✕";
          } else if (st === "completed" || st === "done") {
            icon.className = "btw-tool-icon ok";
            icon.textContent = "✓";
          } else {
            icon.className = "btw-tool-icon run";
            icon.textContent = "⋯";
          }
          const lbl = document.createElement("span");
          lbl.className = "btw-tool-name";
          lbl.textContent = t.title || t.name || "tool";
          row.append(icon, lbl);
          if (st === "denied") {
            const tag = document.createElement("span");
            tag.className = "btw-tool-denied";
            tag.textContent = "skipped";
            row.appendChild(tag);
          }
          list.appendChild(row);
        });
        det.appendChild(list);
        cardEl.appendChild(det);
      }

      // Scrollable answer body
      const bodyEl = document.createElement("div");
      bodyEl.className = "btw-body";
      bodyEl.dataset.btwId = item.btwId;
      renderAnswerInto(bodyEl, item);
      cardEl.appendChild(bodyEl);

      // Footer
      if (item.status !== "running") {
        const footer = document.createElement("div");
        footer.className = "btw-footer";
        const hint = document.createElement("span");
        hint.className = "btw-hint";
        hint.textContent = "Read-only fork · not added to main chat";
        footer.appendChild(hint);

        if (!item.promoted && item.forkSessionId && (item.status === "done" || item.answer)) {
          const promoteBtn = document.createElement("button");
          promoteBtn.type = "button";
          promoteBtn.className = "btw-promote-btn";
          promoteBtn.textContent = "Continue as Chat →";
          promoteBtn.addEventListener("click", () => {
            promoteBtn.disabled = true;
            promoteBtn.textContent = "Opening…";
            sendWS({ type: "btw_promote", btwId: item.btwId });
          });
          footer.appendChild(promoteBtn);
        }
        cardEl.appendChild(footer);
      }
    }

    function syncFromState(btwItems) {
      items = Array.isArray(btwItems) ? btwItems.map((b) => Object.assign({}, b)) : [];
      pendingQuestion = null;
      activeIndex = items.length ? items.length - 1 : -1;
      const latest = currentItem();
      visible = Boolean(latest && latest.status === "running");
      render();
    }

    function ask(question) {
      const clean = String(question || "").trim();
      if (!clean) return false;
      if (hasRunning()) {
        visible = true;
        render();
        showToast("A /btw side question is already running.");
        return false;
      }
      pendingQuestion = clean;
      visible = true;
      render();
      const ok = sendWS({ type: "btw_ask", question: clean });
      if (!ok) {
        pendingQuestion = null;
        if (!items.length) visible = false;
        render();
        return false;
      }
      return true;
    }

    function reopenOrPrompt() {
      if (items.length || pendingQuestion) {
        if (!pendingQuestion) activeIndex = items.length - 1;
        visible = true;
        render();
        return true;
      }
      showToast("Usage: /btw <question>");
      return false;
    }

    function handleStart(msg) {
      if (msg.parentSessionId && state.sessionId && msg.parentSessionId !== state.sessionId) return;
      if (!msg.item) return;
      pendingQuestion = null;
      const idx = items.findIndex((b) => b.btwId === msg.item.btwId);
      if (idx >= 0) {
        items[idx] = Object.assign({}, msg.item);
        activeIndex = idx;
      } else {
        items.push(Object.assign({}, msg.item));
        activeIndex = items.length - 1;
      }
      visible = true;
      render();
    }

    function handleChunk(msg) {
      if (msg.parentSessionId && state.sessionId && msg.parentSessionId !== state.sessionId) return;
      const item = items.find((b) => b.btwId === msg.btwId);
      if (!item || !msg.text) return;
      item.answer = (item.answer || "") + msg.text;

      // Fast-path: update just the answer container when visible & selected so <details> stays intact
      if (visible && cardEl && currentItem() && currentItem().btwId === item.btwId) {
        const bodyEl = cardEl.querySelector(".btw-body");
        if (bodyEl && bodyEl.dataset.btwId === item.btwId) {
          const nearBottom = bodyEl.scrollHeight - bodyEl.scrollTop - bodyEl.clientHeight < 40;
          renderAnswerInto(bodyEl, item);
          if (nearBottom) bodyEl.scrollTop = bodyEl.scrollHeight;
          return;
        }
        render();
      }
    }

    function handleTool(msg) {
      if (msg.parentSessionId && state.sessionId && msg.parentSessionId !== state.sessionId) return;
      const item = items.find((b) => b.btwId === msg.btwId);
      if (!item) return;
      if (Array.isArray(msg.tools)) item.tools = msg.tools;
      if (Array.isArray(msg.deniedTools)) item.deniedTools = msg.deniedTools;
      if (visible && currentItem() && currentItem().btwId === item.btwId) {
        render();
      }
    }

    function handleEnd(msg) {
      if (msg.parentSessionId && state.sessionId && msg.parentSessionId !== state.sessionId) return;
      if (!msg.item) return;
      pendingQuestion = null;
      const idx = items.findIndex((b) => b.btwId === msg.item.btwId);
      if (idx >= 0) {
        items[idx] = Object.assign({}, msg.item);
        activeIndex = idx;
      } else {
        items.push(Object.assign({}, msg.item));
        activeIndex = items.length - 1;
      }
      visible = true;
      render();
    }

    function handlePromoted(msg) {
      const item = items.find((b) => b.btwId === msg.btwId);
      if (item) item.promoted = true;
      visible = false;
      render();
      showToast("Continued as new conversation");
    }

    function handleError() {
      if (!pendingQuestion) return;
      pendingQuestion = null;
      if (!items.length) visible = false;
      render();
    }

    function handleEscape() {
      if (!visible) return false;
      const item = currentItem();
      if (item && item.status === "running" && !pendingQuestion) {
        sendWS({ type: "btw_cancel", btwId: item.btwId });
        return true;
      }
      visible = false;
      render();
      return true;
    }

    return {
      syncFromState,
      ask,
      reopenOrPrompt,
      handleStart,
      handleChunk,
      handleTool,
      handleEnd,
      handlePromoted,
      handleError,
      handleEscape,
      isVisible: () => visible,
    };
  }

  window.AgBtw = { createBtwController };
})();
