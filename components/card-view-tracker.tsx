"use client";

import { useEffect } from "react";

export function CardViewTracker({ cardId }: { cardId: string }) {
  useEffect(() => {
    const key = `tos_card_view_${cardId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    fetch("/api/track/card", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardId }),
    }).catch(() => undefined);
  }, [cardId]);
  return null;
}
