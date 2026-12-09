/**
 * Save-on-pay for the blind tarot reading.
 *
 * The two free cards live only in memory while the visitor plays. Nothing is
 * stored until they press the pay button: then the spread + name + email go to
 * /api/blind-reading/checkout (Supabase), and the browser is sent to Gumroad.
 * The Gumroad webhook builds the paid reading around these same two cards.
 */
import { track } from "@/lib/posthog";
import { persistCheckoutSession } from "@/lib/checkout-session";

export interface PendingSpread {
  cards: { id: string; name: string; position: "past" | "present" }[];
  intention: string | null;
}

let current: PendingSpread | null = null;

/** Called by the hero whenever the visitor's flipped cards change. In memory only. */
export function setCurrentSpread(spread: PendingSpread | null) {
  current = spread;
}

export function hasFullSpread(): boolean {
  return (current?.cards.length ?? 0) === 2;
}

/**
 * Saves the spread and redirects to Gumroad. Resolves with an error message
 * if anything fails (the browser stays on the page).
 */
export async function startCheckout(input: {
  name: string;
  email: string;
  location: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const spread = current;
  track("cta_clicked", {
    product: "blind-reading",
    location: input.location,
    cards_flipped: spread?.cards.length ?? 0,
    intention: spread?.intention ?? null,
  });

  if (!spread || spread.cards.length !== 2) {
    return { ok: false, error: "Flip your two free cards first." };
  }

  try {
    const res = await fetch("/api/blind-reading/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: input.name,
        email: input.email,
        cards: spread.cards.map((c) => ({ id: c.id })),
        intention: spread.intention,
      }),
    });
    const data = (await res.json().catch(() => null)) as
      | { success: boolean; sessionId?: string; checkoutUrl?: string; error?: string }
      | null;

    if (!res.ok || !data?.success || !data.checkoutUrl || !data.sessionId) {
      return { ok: false, error: data?.error ?? "Something went wrong. Please try again." };
    }

    persistCheckoutSession(data.sessionId, input.email.trim().toLowerCase());
    track("checkout_started", { product: "blind-reading", location: input.location });
    window.location.href = data.checkoutUrl;
    return { ok: true };
  } catch {
    return { ok: false, error: "Connection hiccup. Please try again." };
  }
}

/** Sends secondary pay buttons to the right place: the unlock form, or the cards. */
export function goToUnlock() {
  const form = document.getElementById("unlock");
  if (form && hasFullSpread()) {
    form.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => document.getElementById("bt-name")?.focus({ preventScroll: true }), 500);
    return;
  }
  document.getElementById("cards")?.scrollIntoView({ behavior: "smooth", block: "center" });
}
