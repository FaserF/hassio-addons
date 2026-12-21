import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "./api";

type Dict = Record<string, unknown>;

function lookup(dict: Dict, key: string): string | undefined {
  const parts = key.split(".");
  let cur: unknown = dict;
  for (const p of parts) {
    if (!cur || typeof cur !== "object") return undefined;
    cur = (cur as Dict)[p];
  }
  return typeof cur === "string" ? cur : undefined;
}

export function useI18n() {
  const [lang, setLangState] = useState<string>(() => {
    const saved = localStorage.getItem("wa_lang");
    if (saved) return saved;
    const browser = (navigator.language || "en").slice(0, 2).toLowerCase();
    return ["de", "it", "fr"].includes(browser) ? browser : "en";
  });
  const [dict, setDict] = useState<Dict>({});

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ success?: boolean; lang?: string; dictionary?: Dict }>(
      `api/i18n/translations/${encodeURIComponent(lang)}`,
    )
      .then((res) => {
        if (!cancelled) setDict(res?.dictionary || {});
      })
      .catch(() => {
        /* fallback to built-in labels */
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const setLang = useCallback((next: string) => {
    localStorage.setItem("wa_lang", next);
    setLangState(next);
  }, []);

  const t = useCallback(
    (key: string, fallback?: string) => lookup(dict, key) || fallback || key,
    [dict],
  );

  return { lang, setLang, t };
}
