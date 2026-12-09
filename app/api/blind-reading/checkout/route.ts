import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase-admin";
import { ATTRIBUTION_COOKIE, parseAttribution } from "@/lib/attribution";
import { startCheckout } from "@/lib/db/checkout-flow";
import { DB } from "@/lib/db/tables";
import { dbError, dbLog } from "@/lib/db/log";
import { formatDbError } from "@/lib/db/errors";
import { buildCheckoutUrl } from "@/lib/products";
import { parseBlindPreview } from "@/lib/blind-reading";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * POST /api/blind-reading/checkout
 * Body: { name, email, cards: [{id},{id}], intention? }
 *
 * Called only when the visitor presses the pay button. Creates the pending
 * payment + lead (product_type "blind-reading"), saves the two flipped cards
 * in abandoned_checkouts.preview_json, and returns the Gumroad checkout URL.
 * The Gumroad webhook reads the cards back and builds the reading around them.
 */
export async function POST(req: NextRequest) {
  const scope = "blind-checkout";
  try {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 80) : "";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase().slice(0, 200) : "";
    const preview = parseBlindPreview({ cards: body?.cards, intention: body?.intention });

    if (!name) return NextResponse.json({ success: false, error: "Please add your first name." }, { status: 400 });
    if (!EMAIL_RE.test(email)) return NextResponse.json({ success: false, error: "That email doesn't look right." }, { status: 400 });
    if (!preview) return NextResponse.json({ success: false, error: "Flip your two free cards first." }, { status: 400 });

    const supabase = createSupabaseAdmin();
    const attribution = parseAttribution(req.cookies.get(ATTRIBUTION_COOKIE)?.value);

    const result = await startCheckout(supabase, {
      name,
      email,
      dob: "",
      birth_time: "",
      birth_place: "",
      product_type: "blind-reading",
      step_reached: "form_submitted",
      lead_source: "blind-tarot-reading",
      attribution,
    });

    if (!result.ok || !result.sessionId) {
      dbError(scope, "startCheckout failed", result.error ?? "unknown", { email });
      return NextResponse.json(
        { success: false, error: formatDbError(result.error ?? "Could not start checkout") },
        { status: 500 }
      );
    }

    const { error: previewError } = await supabase
      .from(DB.abandonedCheckouts)
      .update({ preview_json: preview, focus_area: preview.intention })
      .eq("email", email);

    if (previewError) {
      dbError(scope, "saving cards failed", previewError, { email });
      return NextResponse.json({ success: false, error: "Could not save your cards. Please try again." }, { status: 500 });
    }

    dbLog(scope, "checkout started", {
      email,
      sessionId: result.sessionId,
      cards: preview.cards.map((c) => c.id).join(","),
    });

    return NextResponse.json({
      success: true,
      sessionId: result.sessionId,
      checkoutUrl: buildCheckoutUrl("blind-reading", { email, sessionId: result.sessionId }),
    });
  } catch (err) {
    dbError(scope, "unexpected error", err);
    return NextResponse.json({ success: false, error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
