import { randomUUID } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { formatDbError } from "./errors";
import { dbError, dbLog } from "./log";
import { DB, pendingGumroadId } from "./tables";
import { ensureUser } from "./users";
import type { CheckoutStartPayload, CheckoutStep, ProductType, StoredPreview } from "./types";
import { accessUrl as productAccessUrl, getProduct } from "@/lib/products";
import { primarySource } from "@/lib/attribution";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://bluntchart.com";

type DbResult<T> = { data: T | null; error: { code?: string; message: string } | null };

function isMissingColumnError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "PGRST204" ||
    /could not find the '.+' column/i.test(error.message ?? "") ||
    /column .+ does not exist/i.test(error.message ?? "")
  );
}

/**
 * Insert with the attribution columns from
 * 20261022000000_lead_attribution.sql. If that migration has not been
 * applied yet, retry without them so checkout never breaks over tracking.
 */
async function insertWithTracking<T>(
  run: (row: Record<string, unknown>) => PromiseLike<DbResult<T>>,
  row: Record<string, unknown>,
  tracking: Record<string, unknown>,
  context: string
): Promise<DbResult<T>> {
  const result = await run({ ...row, ...tracking });
  if (!isMissingColumnError(result.error)) return result;
  dbError("checkout", `${context}: attribution columns missing, saved without them`, result.error, {});
  return run(row);
}

export function readingAccessUrl(accessToken: string, productType?: ProductType): string {
  return productAccessUrl(accessToken, productType ?? "reading");
}

function insertLeadRow(
  supabase: SupabaseClient,
  payload: CheckoutStartPayload,
  email: string,
  userId: string,
  step: CheckoutStep
): Promise<DbResult<null>> {
  const productType = payload.product_type ?? "reading";
  return insertWithTracking<null>(
    (row) => supabase.from(DB.abandonedCheckouts).insert([row]),
    {
      email,
      name: payload.name.trim(),
      // null, not "": dob is a date column, and products like the blind
      // tarot reading collect no birth data at all.
      dob: payload.dob || null,
      birth_time: payload.birth_time || null,
      birth_place: payload.birth_place || null,
      timezone: payload.timezone?.trim() || null,
      /* NEW: store coordinates from LocationPicker */
      birth_lat: payload.birth_lat ?? null,
      birth_lng: payload.birth_lng ?? null,
      focus_area: payload.focus_area?.trim() || null,
      product_type: productType,
      step_reached: step,
      utm_source: primarySource(payload.attribution ?? null),
      user_id: userId,
      abandoned_at: new Date().toISOString(),
    },
    {
      lead_source: payload.lead_source?.trim() || productType,
      attribution: payload.attribution ?? null,
    },
    "abandoned_checkouts insert"
  );
}

/**
 * Lead from a free tool (calculators, free chart). Saves the user and an
 * abandoned_checkouts row tagged with lead_source, but no pending payment and
 * no reading cart emails — they never started a checkout.
 *
 * If the email already has a lead row (e.g. a live reading checkout with
 * scheduled emails), it is left untouched.
 */
export async function saveFreeToolLead(
  supabase: SupabaseClient,
  payload: CheckoutStartPayload & { lead_source: string }
): Promise<{ ok: boolean; created: boolean; userId?: string; error?: string }> {
  const email = payload.email.trim().toLowerCase();

  const { user, error: userError } = await ensureUser(supabase, email, payload.name);
  if (userError || !user) {
    return { ok: false, created: false, error: userError ?? "Could not create user" };
  }

  const { data: existing, error: existingError } = await supabase
    .from(DB.abandonedCheckouts)
    .select("id")
    .eq("email", email)
    .limit(1);
  if (existingError) {
    dbError("checkout", "free tool lead lookup failed", existingError, { email });
  }
  if (existing && existing.length > 0) {
    dbLog("checkout", "free tool lead: existing lead kept", { email, source: payload.lead_source });
    return { ok: true, created: false, userId: user.id };
  }

  const { error } = await insertLeadRow(supabase, payload, email, user.id, "form_submitted");
  if (error) {
    dbError("checkout", "free tool lead insert failed", error, { email });
    return { ok: false, created: false, userId: user.id, error: formatDbError(error.message) };
  }

  dbLog("checkout", "free tool lead saved", { email, source: payload.lead_source });
  return { ok: true, created: true, userId: user.id };
}

/**
 * Step 1 of funnel: form submitted → users + payments (pending) + abandoned_checkouts.
 * Does NOT use pending_readings.
 */
export async function startCheckout(
  supabase: SupabaseClient,
  payload: CheckoutStartPayload
): Promise<{
  ok: boolean;
  sessionId?: string;
  paymentId?: string;
  userId?: string;
  error?: string;
}> {
  const email = payload.email.trim().toLowerCase();
  const sessionId = randomUUID();

  dbLog("checkout", "startCheckout", { email, sessionId });

  const { user, error: userError } = await ensureUser(
    supabase,
    email,
    payload.name
  );
  if (userError || !user) {
    return { ok: false, error: userError ?? "Could not create user" };
  }

  const productType = payload.product_type ?? "reading";
  const tracking = {
    utm_source: primarySource(payload.attribution ?? null),
    lead_source: payload.lead_source?.trim() || productType,
    attribution: payload.attribution ?? null,
  };

  // Pending payment row — linked to Gumroad webhook via session_id + email
  const { data: payment, error: paymentError } = await insertWithTracking<{
    id: string;
    session_id: string;
  }>(
    (row) => supabase.from(DB.payments).insert([row]).select("id, session_id").single(),
    {
      session_id: sessionId,
      email,
      user_id: user.id,
      amount: getProduct(productType).priceDollars,
      payment_status: "pending",
      payment_provider: "gumroad",
      gumroad_payment_id: pendingGumroadId(sessionId),
      access_token: randomUUID(),
      product_type: productType,
    },
    tracking,
    "payments insert"
  );

  if (paymentError || !payment) {
    dbError("checkout", "payments insert failed", paymentError, {
      sessionId,
      userId: user.id,
    });
    return {
      ok: false,
      error: formatDbError(
        paymentError?.message ?? "Payment row insert failed"
      ),
    };
  }

  dbLog("checkout", "pending payment created", {
    paymentId: payment.id,
    sessionId,
  });

  // Incomplete lead — replaced on each new attempt for same email
  const { error: deleteAbandonedError } = await supabase
    .from(DB.abandonedCheckouts)
    .delete()
    .eq("email", email);

  if (deleteAbandonedError) {
    dbError("checkout", "abandoned_checkouts delete warning", deleteAbandonedError, {
      email,
    });
  }

  const step: CheckoutStep = payload.step_reached ?? "form_submitted";

  const { error: abandonedError } = await insertLeadRow(supabase, payload, email, user.id, step);

  if (abandonedError) {
    dbError("checkout", "abandoned_checkouts insert failed", abandonedError, {
      email,
      sessionId,
    });
    return {
      ok: false,
      error: formatDbError(
        abandonedError.message ?? "Abandoned checkout insert failed"
      ),
    };
  }

  dbLog("checkout", "abandoned_checkouts saved", { email, step });

  return {
    ok: true,
    sessionId,
    paymentId: payment.id,
    userId: user.id,
  };
}

/**
 * Update funnel step on abandoned_checkouts + optional payment session match by email.
 * When step is "preview_generated", pass `preview` to persist the exact free-preview
 * content so the paid page can reuse it verbatim instead of regenerating it.
 */
export async function updateCheckoutStep(
  supabase: SupabaseClient,
  email: string,
  step: CheckoutStep,
  preview?: StoredPreview | null
): Promise<{ ok: boolean; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  const patch: Record<string, unknown> = {
    step_reached: step,
    abandoned_at: new Date().toISOString(),
  };
  if (preview) {
    patch.preview_json = preview;
  }

  const { error } = await supabase
    .from(DB.abandonedCheckouts)
    .update(patch)
    .eq("email", normalizedEmail);

  if (error) {
    dbError("checkout", "updateCheckoutStep failed", error, {
      email: normalizedEmail,
      step,
    });
    return { ok: false, error: error.message };
  }

  dbLog("checkout", "step updated", { email: normalizedEmail, step });
  return { ok: true };
}

export interface BirthLead {
  name: string;
  email: string;
  dob: string;
  birth_time: string;
  birth_place: string;
  timezone: string | null;
  user_id: string | null;
  /* NEW: coordinates from LocationPicker (null for legacy readings) */
  birth_lat: number | null;
  birth_lng: number | null;
  focus_area: string | null;
  product_type: ProductType;
  /* Exact free-preview content, when the user saw one before paying. */
  preview_json: StoredPreview | null;
  /* Resend ids for the scheduled abandoned-cart nudges, so they can be cancelled on payment. */
  preview_email_id: string | null;
  abandoned_one_email_id: string | null;
  abandoned_two_email_id: string | null;
  abandoned_three_email_id: string | null;
}

function mapAbandonedRowToLead(row: {
  name: string | null;
  email: string;
  dob: string | null;
  birth_time: string | null;
  birth_place: string | null;
  timezone: string | null;
  user_id: string | null;
  birth_lat?: number | null;
  birth_lng?: number | null;
  focus_area?: string | null;
  product_type?: string | null;
  preview_json?: StoredPreview | null;
  preview_email_id?: string | null;
  abandoned_one_email_id?: string | null;
  abandoned_two_email_id?: string | null;
  abandoned_three_email_id?: string | null;
}): BirthLead {
  return {
    name: row.name ?? "",
    email: row.email,
    dob: row.dob ?? "",
    birth_time: row.birth_time ?? "",
    birth_place: row.birth_place ?? "",
    timezone: row.timezone,
    user_id: row.user_id,
    birth_lat: row.birth_lat ?? null,
    birth_lng: row.birth_lng ?? null,
    focus_area: row.focus_area ?? null,
    product_type: (row.product_type as ProductType) ?? "reading",
    preview_json: row.preview_json ?? null,
    preview_email_id: row.preview_email_id ?? null,
    abandoned_one_email_id: row.abandoned_one_email_id ?? null,
    abandoned_two_email_id: row.abandoned_two_email_id ?? null,
    abandoned_three_email_id: row.abandoned_three_email_id ?? null,
  };
}

/**
 * Load birth details for paid fulfillment from abandoned_checkouts (direct Supabase).
 * When session_id is present, resolves the purchaser email via the pending Payments row first.
 */
export async function loadBirthLeadByEmail(
  supabase: SupabaseClient,
  email: string,
  sessionId?: string | null
): Promise<{ lead: BirthLead | null; error: string | null }> {
  const normalizedEmail = email.trim().toLowerCase();
  const sid = sessionId?.trim();
  let lookupEmail = normalizedEmail;

  dbLog("checkout", "loadBirthLeadByEmail", {
    email: normalizedEmail,
    sessionId: sid ?? null,
  });

  if (sid) {
    const { data: payment, error: payError } = await supabase
      .from(DB.payments)
      .select("email")
      .eq("session_id", sid)
      .maybeSingle();

    if (payError) {
      dbError("checkout", "payment lookup by session_id failed", payError, {
        sessionId: sid,
      });
      return { lead: null, error: formatDbError(payError.message) };
    }

    if (payment?.email) {
      lookupEmail = payment.email.trim().toLowerCase();
      dbLog("checkout", "resolved email from session_id", {
        sessionId: sid,
        lookupEmail,
      });
    }
  }

  /* NEW: also select birth_lat, birth_lng, preview_json, scheduled-email ids */
  const { data, error } = await supabase
    .from(DB.abandonedCheckouts)
    .select("name, email, dob, birth_time, birth_place, timezone, user_id, birth_lat, birth_lng, focus_area, product_type, preview_json, preview_email_id, abandoned_one_email_id, abandoned_two_email_id, abandoned_three_email_id")
    .eq("email", lookupEmail)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    dbError("checkout", "loadBirthLeadByEmail failed", error, {
      email: lookupEmail,
      sessionId: sid ?? null,
    });
    return { lead: null, error: formatDbError(error.message) };
  }

  if (!data) {
    dbLog("checkout", "no abandoned_checkouts row for email", {
      email: lookupEmail,
      sessionId: sid ?? null,
    });
    return { lead: null, error: null };
  }

  dbLog("checkout", "lead loaded from abandoned_checkouts", {
    email: lookupEmail,
    sessionId: sid ?? null,
    hasCoords: !!(data.birth_lat && data.birth_lng),
  });

  return {
    lead: mapAbandonedRowToLead(data),
    error: null,
  };
}

/** Loads scheduled-email ids for an email, so a resubmit can cancel the stale sequence. */
export async function loadAbandonedEmailIdsByEmail(
  supabase: SupabaseClient,
  email: string
): Promise<{
  preview_email_id: string | null;
  abandoned_one_email_id: string | null;
  abandoned_two_email_id: string | null;
  abandoned_three_email_id: string | null;
} | null> {
  const normalizedEmail = email.trim().toLowerCase();

  const { data, error } = await supabase
    .from(DB.abandonedCheckouts)
    .select("preview_email_id, abandoned_one_email_id, abandoned_two_email_id, abandoned_three_email_id")
    .eq("email", normalizedEmail)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;

  return {
    preview_email_id: data.preview_email_id ?? null,
    abandoned_one_email_id: data.abandoned_one_email_id ?? null,
    abandoned_two_email_id: data.abandoned_two_email_id ?? null,
    abandoned_three_email_id: data.abandoned_three_email_id ?? null,
  };
}

/** Persists the Resend ids for scheduled abandoned-cart nudges on the lead row. */
export async function saveAbandonedEmailIds(
  supabase: SupabaseClient,
  email: string,
  ids: {
    previewEmailId?: string;
    abandonedOneEmailId?: string;
    abandonedTwoEmailId?: string;
    abandonedThreeEmailId?: string;
  }
): Promise<{ ok: boolean; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  const patch: Record<string, unknown> = {};
  if (ids.previewEmailId) patch.preview_email_id = ids.previewEmailId;
  if (ids.abandonedOneEmailId) patch.abandoned_one_email_id = ids.abandonedOneEmailId;
  if (ids.abandonedTwoEmailId) patch.abandoned_two_email_id = ids.abandonedTwoEmailId;
  if (ids.abandonedThreeEmailId) patch.abandoned_three_email_id = ids.abandonedThreeEmailId;

  if (Object.keys(patch).length === 0) return { ok: true };

  const { error } = await supabase
    .from(DB.abandonedCheckouts)
    .update(patch)
    .eq("email", normalizedEmail);

  if (error) {
    dbError("checkout", "saveAbandonedEmailIds failed", error, { email: normalizedEmail });
    return { ok: false, error: error.message };
  }

  return { ok: true };
}

/** Find latest pending payment for this checkout session or email. */
export async function findPendingPayment(
  supabase: SupabaseClient,
  opts: { sessionId?: string; email: string }
): Promise<{ id: string; session_id: string | null } | null> {
  const email = opts.email.trim().toLowerCase();

  if (opts.sessionId) {
    const { data, error } = await supabase
      .from(DB.payments)
      .select("id, session_id, payment_status")
      .eq("session_id", opts.sessionId)
      .maybeSingle();

    if (!error && data) {
      return { id: data.id, session_id: data.session_id };
    }
  }

  const { data: rows, error } = await supabase
    .from(DB.payments)
    .select("id, session_id, payment_status, created_at")
    .eq("email", email)
    .eq("payment_status", "pending")
    .order("created_at", { ascending: false })
    .limit(1);

  if (error || !rows?.length) {
    return null;
  }

  return { id: rows[0].id, session_id: rows[0].session_id };
}

export { SITE_URL };