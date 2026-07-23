"use client";

import { useEffect, useState } from "react";

export function useCountdown(expiresAt: string | null, enabled: boolean) {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!enabled || !expiresAt) return;

    const update = () => {
      setRemaining(new Date(expiresAt).getTime() - Date.now());
    };

    update();
    const timer = window.setInterval(update, 1_000);
    return () => window.clearInterval(timer);
  }, [enabled, expiresAt]);

  return {
    expired: enabled && remaining <= 0,
    formatted: formatCountdown(remaining),
  };
}

function formatCountdown(milliseconds: number) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1_000));
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}
