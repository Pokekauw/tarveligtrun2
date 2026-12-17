// Small shared formatting helpers for the HUD and the menu screens.

export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

const CARDINALS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;

export function cardinal(deg: number): string {
  const d = ((deg % 360) + 360) % 360;
  return CARDINALS[Math.round(d / 45) % 8];
}

export function bearingText(deg: number): string {
  const d = ((deg % 360) + 360) % 360;
  return `${String(Math.round(d) % 360).padStart(3, "0")}°`;
}
