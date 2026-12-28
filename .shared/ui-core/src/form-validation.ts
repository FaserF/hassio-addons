/**
 * Shared accessible form validation (:user-invalid + aria-invalid sync)
 * and idempotent submit/action race guard for FaserF UI kits.
 */

export interface SubmitGuard {
  readonly busy: boolean;
  run<T>(task: () => Promise<T>, button?: HTMLButtonElement | null): Promise<T | undefined>;
}

/**
 * Prevents double-submit / rapid-click race conditions on async actions.
 * Sets `disabled` and `aria-busy="true"` on the optional trigger button while running.
 */
export function createSubmitGuard(): SubmitGuard {
  let inFlight = false;
  return {
    get busy(): boolean {
      return inFlight;
    },
    async run<T>(task: () => Promise<T>, button?: HTMLButtonElement | null): Promise<T | undefined> {
      if (inFlight) return undefined;
      inFlight = true;
      const prevDisabled = button?.disabled ?? false;
      if (button) {
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
      }
      try {
        return await task();
      } finally {
        inFlight = false;
        if (button) {
          button.disabled = prevDisabled;
          button.removeAttribute("aria-busy");
        }
      }
    },
  };
}

function linkErrorId(el: HTMLElement, shown: boolean): void {
  const errorId = el.dataset.error;
  if (!errorId) return;
  const ids = (el.getAttribute("aria-describedby") || "")
    .split(/\s+/)
    .filter((id) => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
  else el.removeAttribute("aria-describedby");
}

function spokenText(node: HTMLElement): string {
  const clone = node.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
  return (clone.textContent || "").replace(/\s+/g, " ").trim();
}

/**
 * Synchronizes programmatic `aria-invalid` and conditional `aria-describedby` (`data-error`)
 * with native CSS `:user-invalid` (or `.user-invalid-fallback` on older engines),
 * announcing newly revealed errors via a single polite live region.
 */
export function attachFormValidation(root: ParentNode = document): () => void {
  const supportsUserInvalid =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("selector(:user-invalid)");

  const dirty = new WeakMap<Element, { interacted: boolean; blurred: boolean }>();
  const flagged = new WeakSet<Element>();
  const announced = new WeakSet<Element>();
  const submitInvalid = new WeakSet<Element>();

  let announcer: HTMLElement | null = null;
  let announceTimer: ReturnType<typeof setTimeout> | undefined;
  let lastAnnouncedEl: Element | null = null;

  const ensureAnnouncer = (): HTMLElement | null => {
    if (typeof document === "undefined" || !document.body) return null;
    if (!announcer) {
      const existing = document.querySelector<HTMLElement>("[data-faserf-form-announcer]");
      if (existing) {
        announcer = existing;
      } else {
        announcer = document.createElement("div");
        announcer.setAttribute("aria-live", "polite");
        announcer.setAttribute("data-faserf-form-announcer", "");
        announcer.className = "faserf-visually-hidden";
        document.body.append(announcer);
      }
    }
    return announcer;
  };

  const announceError = (el: HTMLElement): void => {
    const errId = el.dataset.error;
    if (!errId || typeof document === "undefined") return;
    const errEl = document.getElementById(errId);
    const live = ensureAnnouncer();
    if (!errEl || !live) return;
    const labelEl = (el as HTMLInputElement).labels?.[0];
    const prefix = labelEl ? `${spokenText(labelEl)}: ` : "";
    if (announceTimer) clearTimeout(announceTimer);
    live.textContent = "";
    lastAnnouncedEl = el;
    announceTimer = setTimeout(() => {
      live.textContent = `${prefix}${spokenText(errEl)}`;
    }, 400);
  };

  const isControl = (el: EventTarget | null): el is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement =>
    Boolean(el && (el as HTMLElement).matches?.("input, select, textarea"));

  const syncAria = (el: Element, announce = false): void => {
    if (!isControl(el)) return;
    let invalid = false;
    if (supportsUserInvalid) {
      try {
        invalid = el.matches(":user-invalid");
      } catch {
        invalid = false;
      }
      if (!invalid && submitInvalid.has(el)) {
        invalid = !el.validity.valid;
      }
    } else {
      const st = dirty.get(el);
      invalid = Boolean(st?.interacted && st?.blurred && !el.validity.valid);
      el.classList.toggle("user-invalid-fallback", invalid);
      el.classList.toggle("user-valid-fallback", Boolean(st?.interacted && st?.blurred && el.validity.valid));
    }

    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute("aria-invalid", "true");
      linkErrorId(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
      el.setAttribute("aria-invalid", "false");
      linkErrorId(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (lastAnnouncedEl === el && announcer) {
        if (announceTimer) clearTimeout(announceTimer);
        announcer.textContent = "";
      }
    }
  };

  root.querySelectorAll("input, select, textarea").forEach((el) => syncAria(el));

  const onBlur = (e: Event) => {
    if (isControl(e.target)) {
      const st = dirty.get(e.target) ?? { interacted: false, blurred: false };
      st.blurred = true;
      dirty.set(e.target, st);
      syncAria(e.target, true);
    }
  };
  const onInput = (e: Event) => {
    if (isControl(e.target)) {
      const st = dirty.get(e.target) ?? { interacted: false, blurred: false };
      st.interacted = true;
      dirty.set(e.target, st);
      if (submitInvalid.has(e.target) && e.target.validity.valid) {
        submitInvalid.delete(e.target);
      }
      if (e.target.hasAttribute("aria-invalid")) syncAria(e.target);
    }
  };
  const onChange = (e: Event) => {
    if (isControl(e.target)) {
      const st = dirty.get(e.target) ?? { interacted: false, blurred: false };
      st.interacted = true;
      st.blurred = true;
      dirty.set(e.target, st);
      syncAria(e.target, true);
    }
  };
  const onInvalid = (e: Event) => {
    if (isControl(e.target)) {
      dirty.set(e.target, { interacted: true, blurred: true });
      submitInvalid.add(e.target);
      announced.add(e.target);
      syncAria(e.target);
    }
  };
  const onReset = (e: Event) => {
    const form = e.target as HTMLFormElement | null;
    if (!form?.elements) return;
    setTimeout(() => {
      for (const el of Array.from(form.elements)) {
        dirty.delete(el);
        submitInvalid.delete(el);
        syncAria(el);
      }
    });
  };

  root.addEventListener("blur", onBlur, true);
  root.addEventListener("input", onInput);
  root.addEventListener("change", onChange, true);
  root.addEventListener("invalid", onInvalid, true);
  root.addEventListener("reset", onReset, true);

  return () => {
    if (announceTimer) clearTimeout(announceTimer);
    root.removeEventListener("blur", onBlur, true);
    root.removeEventListener("input", onInput);
    root.removeEventListener("change", onChange, true);
    root.removeEventListener("invalid", onInvalid, true);
    root.removeEventListener("reset", onReset, true);
  };
}
