import { useCallback, useEffect, useMemo, useState } from "react";
import {
  UpdateClient,
  type UpdateSettings,
  type UpdateStatusPayload,
} from "@faserf/update-client";

export function useUpdate(baseUrl = "") {
  const client = useMemo(() => new UpdateClient(baseUrl), [baseUrl]);
  const [status, setStatus] = useState<UpdateStatusPayload | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    void client
      .getStatus()
      .then((s) => {
        if (active) setStatus(s);
      })
      .catch(() => undefined);
    const unsub = client.subscribe((s) => {
      if (active) setStatus(s);
    });
    return () => {
      active = false;
      unsub();
    };
  }, [client]);

  const check = useCallback(
    async (force = true) => {
      setLoading(true);
      try {
        const res = await client.check(force);
        setStatus((prev) =>
          prev
            ? { ...prev, result: res, phase: res.status === "available" ? "available" : "idle" }
            : prev,
        );
        return res;
      } finally {
        setLoading(false);
      }
    },
    [client],
  );

  const install = useCallback(() => client.install(), [client]);

  const updateSettings = useCallback(
    async (patch: Partial<UpdateSettings>) => {
      const next = await client.updateSettings(patch);
      setStatus((prev) => (prev ? { ...prev, settings: next } : prev));
      return next;
    },
    [client],
  );

  return { status, loading, check, install, updateSettings };
}
