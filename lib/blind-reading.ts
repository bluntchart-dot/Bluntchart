/**
 * lib/blind-reading.ts
 *
 * The two free cards a visitor flips on /blind-tarot-reading. They are saved
 * (abandoned_checkouts.preview_json) only when the visitor starts checkout,
 * and the paid reading is built around them: Past + Present are these cards,
 * the Future card is drawn at fulfillment.
 */
import { FULL_DECK } from "@/lib/tarot/deck";

export type BlindPosition = "Past" | "Present";

export interface BlindTarotPreview {
  kind: "blind-tarot";
  cards: { id: string; position: BlindPosition }[];
  /** Optional unspoken focus chip. Analytics only: never sent to the reading prompt. */
  intention: string | null;
  saved_at: string;
}

export const BLIND_INTENTIONS = [
  "Love",
  "Someone specific",
  "Work & money",
  "Me, honestly",
  "Can't name it",
] as const;

const DECK_IDS = new Set(FULL_DECK.map((c) => c.id));

/** Validates untrusted input (request body or stored JSON). Returns null if anything is off. */
export function parseBlindPreview(value: unknown): BlindTarotPreview | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (!Array.isArray(v.cards) || v.cards.length !== 2) return null;

  const cards: BlindTarotPreview["cards"] = [];
  const positions: BlindPosition[] = ["Past", "Present"];
  for (let i = 0; i < 2; i++) {
    const c = v.cards[i] as Record<string, unknown> | null;
    const id = typeof c?.id === "string" ? c.id : "";
    if (!DECK_IDS.has(id)) return null;
    cards.push({ id, position: positions[i] });
  }
  if (cards[0].id === cards[1].id) return null;

  const intention =
    typeof v.intention === "string" && (BLIND_INTENTIONS as readonly string[]).includes(v.intention)
      ? v.intention
      : null;

  return {
    kind: "blind-tarot",
    cards,
    intention,
    saved_at: typeof v.saved_at === "string" ? v.saved_at : new Date().toISOString(),
  };
}
