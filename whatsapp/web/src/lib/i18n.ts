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
  const [lang, setLangState] = useState<string>(
    () => localStorage.getItem("wa_lang") || (navigator.language.startsWith("de") ? "de" : "en"),
  );
  const [dict, setDict] = useState<Dict>({});

  useEffect(() => {
    let cancelled = false;
    apiFetch<Dict>(`api/i18n/translations/${encodeURIComponent(lang)}`)
      .then((d) => {
        if (!cancelled) setDict(d || {});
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
