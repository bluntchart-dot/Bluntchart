import { NextRequest, NextResponse } from "next/server";
import { requireCronSecret } from "@/lib/blog/admin-auth";
import { createSupabaseAdmin } from "@/lib/supabase-admin";
import { DB } from "@/lib/db/tables";
import { dbLog, dbError } from "@/lib/db/log";
import { routeToGeneration } from "@/lib/pipeline/router";
import { isTarotProduct } from "@/lib/premium/products/registry";
import { sendEmail } from "@/lib/send-email";
import { moonPhaseDeliveryMail, fullReadingDeliveryMail, loveLetterDeliveryMail } from "@/lib/email-templates";
import { sendMessage } from "@/lib/etsy/client";
import { generateLoveLetter } from "@/lib/future-love-letter/generate-letter";
import { geocodeCity } from "@/lib/geocode-city";
import { accessUrl } from "@/lib/products";
import type { ReadingProduct } from "@/lib/premium/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

async function deliverReading(row: {
  buyer_email: string;
  buyer_user_id: number;
  delivery_url: string;
  birth_data: { name?: string } | null;
  raw_personalization?: Record<string, string>;
}): Promise<{ emailSent: boolean; messageSent: boolean }> {
  const firstName =
    row.birth_data?.name?.split(/\s+/)[0] ??
    (row.raw_personalization as Record<string, string> | undefined)?.name?.split(/\s+/)[0] ??
    "there";
  const deliveryUrl = row.delivery_url;

  let emailSent = false;
  if (row.buyer_email) {
    const { subject, html, text } = fullReadingDeliveryMail({
      firstName,
      readingUrl: deliveryUrl,
      cardUrl: deliveryUrl,
    });
    const result = await sendEmail({ to: row.buyer_email, subject, html, text });
    emailSent = result.ok;
    if (!result.ok) {
      dbError("etsy-fulfill", "reading delivery email failed", result.error ?? "unknown");
    }
  }

  let messageSent = false;
  if (row.buyer_user_id) {
    const msg = `Hi ${firstName}! Your reading is ready 🔮\n\nOpen it here:\n${deliveryUrl}\n\nThis link is yours forever — bookmark it or save this message.\n\nxx BluntChart`;
    messageSent = await sendMessage(row.buyer_user_id, msg);
    if (!messageSent) {
      dbError("etsy-fulfill", "reading Etsy message failed", "sendMessage returned false");
    }
  }

  return { emailSent, messageSent };
}

/**
 * Picks up one queued etsy_order per tick, runs it through the
 * reading pipeline, and stores the result. One-at-a-time to stay
 * within the 60s Vercel function limit.
 */
export async function GET(req: NextRequest) {
  const startedAt = Date.now();

  try {
    const authError = requireCronSecret(req);
    if (authError) return authError;

    const supabase = createSupabaseAdmin();

    const { data: queued } = await supabase
      .from(DB.etsyOrders)
      .select("*")
      .eq("status", "queued")
      .order("created_at", { ascending: true })
      .limit(1);

    if (!queued || queued.length === 0) {
      return NextResponse.json({
        ok: true,
        elapsed_ms: Date.now() - startedAt,
        message: "No queued orders",
      });
    }

    const row = queued[0];
    const product = row.product as ReadingProduct;
    const birthData = row.birth_data as {
      name: string;
      dob: string;
      birth_time: string;
      birth_place: string;
      focus_area?: string;
      birth_time_approximate?: boolean;
    } | null;

    const isTarot = isTarotProduct(product);

    if (!isTarot && !birthData) {
      await supabase
        .from(DB.etsyOrders)
        .update({
          status: "error",
          generation_error: "No birth data on queued order",
          updated_at: new Date().toISOString(),
        })
        .eq("id", row.id);

      return NextResponse.json({
        ok: false,
        elapsed_ms: Date.now() - startedAt,
        error: "No birth data on queued order",
        orderId: row.id,
      });
    }

    // Mark as generating to prevent double-processing
    const { data: claimed } = await supabase
      .from(DB.etsyOrders)
      .update({
        status: "generating",
        generation_attempts: (row.generation_attempts ?? 0) + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id)
      .eq("status", "queued")
      .select("id");

    if (!claimed || claimed.length === 0) {
      return NextResponse.json({
        ok: true,
        elapsed_ms: Date.now() - startedAt,
        message: "Order already claimed by another worker",
      });
    }

    // ── Moon product: no AI generation, just build token + send email ──
    if (product.startsWith("moon-")) {
      const moonProduct = product.replace("moon-", "");
      const moonData = row.birth_data as { name1: string; dob1: string; name2: string; dob2: string } | null;

      if (!moonData?.name1 || !moonData?.dob1 || !moonData?.name2 || !moonData?.dob2) {
        await supabase.from(DB.etsyOrders).update({
          status: "error",
          generation_error: "Missing moon birth data (names/DOBs)",
          updated_at: new Date().toISOString(),
        }).eq("id", row.id);

        return NextResponse.json({ ok: false, elapsed_ms: Date.now() - startedAt, orderId: row.id, error: "Missing moon data" });
      }

      const token = Buffer.from(JSON.stringify({
        n1: moonData.name1.trim(),
        d1: moonData.dob1,
        n2: moonData.name2.trim(),
        d2: moonData.dob2,
        product: moonProduct,
      })).toString("base64");

      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bluntchart.com";
      const deliveryUrl = `${siteUrl}/moon-phase/delivery?t=${encodeURIComponent(token)}`;

      const { subject, html, text } = moonPhaseDeliveryMail({
        name1: moonData.name1.trim(),
        name2: moonData.name2.trim(),
        deliveryUrl,
      });

      let emailSent = false;
      if (row.buyer_email) {
        const emailResult = await sendEmail({ to: row.buyer_email, subject, html, text });
        emailSent = emailResult.ok;
        if (!emailResult.ok) {
          dbError("etsy-fulfill", "moon delivery email failed (will try Etsy message)", emailResult.error ?? "unknown", { orderId: row.id });
        }
      }

      let messageSent = false;
      if (row.buyer_user_id) {
        const etsyMsg = `Your Moon Phase Card for ${moonData.name1.trim()} & ${moonData.name2.trim()} is ready! 🌙\n\nDownload all formats here:\n${deliveryUrl}\n\nThe link works forever — it regenerates your artwork on-the-fly.\n\nxx BluntChart`;
        messageSent = await sendMessage(row.buyer_user_id, etsyMsg);
        if (!messageSent) {
          dbError("etsy-fulfill", "moon Etsy message failed", "sendMessage returned false", { orderId: row.id });
        }
      }

      if (!emailSent && !messageSent) {
        await supabase.from(DB.etsyOrders).update({
          status: "error",
          delivery_url: deliveryUrl,
          generation_error: "Both email and Etsy message delivery failed",
          updated_at: new Date().toISOString(),
        }).eq("id", row.id);

        return NextResponse.json({ ok: false, elapsed_ms: Date.now() - startedAt, orderId: row.id, error: "All delivery channels failed", deliveryUrl });
      }

      await supabase.from(DB.etsyOrders).update({
        status: "complete",
        delivery_url: deliveryUrl,
        updated_at: new Date().toISOString(),
      }).eq("id", row.id);

      dbLog("etsy-fulfill", "moon delivery complete", { orderId: row.id, product, deliveryUrl, emailSent, messageSent });

      return NextResponse.json({
        ok: true,
        elapsed_ms: Date.now() - startedAt,
        orderId: row.id,
        product,
        status: "complete",
        deliveryUrl,
      });
    }

    // ── Love letter: Gemini generation, geocode required ──
    if (product === ("future-love-letter" as string)) {
      if (!birthData?.name || !birthData?.dob || !birthData?.birth_time || !birthData?.birth_place) {
        await supabase.from(DB.etsyOrders).update({
          status: "error",
          generation_error: "Missing birth data for love letter",
          updated_at: new Date().toISOString(),
        }).eq("id", row.id);

        return NextResponse.json({ ok: false, elapsed_ms: Date.now() - startedAt, orderId: row.id, error: "Missing birth data for love letter" });
      }

      const geo = await geocodeCity(birthData.birth_place);
      if (!geo) {
        await supabase.from(DB.etsyOrders).update({
          status: "error",
          generation_error: `Geocode failed for: ${birthData.birth_place}`,
          updated_at: new Date().toISOString(),
        }).eq("id", row.id);

        return NextResponse.json({ ok: false, elapsed_ms: Date.now() - startedAt, orderId: row.id, error: "Geocode failed" });
      }

      dbLog("etsy-fulfill", "love letter generation started", { orderId: row.id, name: birthData.name });

      const letterResult = await generateLoveLetter({
        name: birthData.name,
        date: birthData.dob,
        time: birthData.birth_time,
        lat: geo.lat,
        lng: geo.lng,
        placeName: birthData.birth_place,
        timezone: geo.timezone,
      });

      if (!letterResult.ok || !letterResult.letter) {
        dbError("etsy-fulfill", "love letter generation failed", letterResult.error ?? "", { orderId: row.id });
        await supabase.from(DB.etsyOrders).update({
          status: "error",
          generation_error: letterResult.error ?? "Love letter generation failed",
          updated_at: new Date().toISOString(),
        }).eq("id", row.id);

        return NextResponse.json({ ok: false, elapsed_ms: Date.now() - startedAt, orderId: row.id, error: letterResult.error ?? "Love letter generation failed" });
      }

      const readingJson = {
        letter: letterResult.letter,
        shareableQuotes: letterResult.shareableQuotes ?? [],
        meta: { name: birthData.name, dob: birthData.dob, birth_place: birthData.birth_place },
      };

      const { data: readingRow, error: readingError } = await supabase
        .from(DB.readings)
        .insert([{
          birth_time: birthData.birth_time,
          birth_place: birthData.birth_place,
          reading_json: readingJson,
          reading_status: "complete",
          product_type: "future-love-letter",
          order_source: "etsy",
          access_token: row.access_token,
        }])
        .select("id")
        .single();

      if (readingError) {
        dbError("etsy-fulfill", "love letter reading insert failed", readingError);
        await supabase.from(DB.etsyOrders).update({
          status: "error",
          generation_error: "Love letter reading insert failed",
          updated_at: new Date().toISOString(),
        }).eq("id", row.id);

        return NextResponse.json({ ok: false, elapsed_ms: Date.now() - startedAt, orderId: row.id, error: "Love letter reading insert failed" });
      }

      const deliveryUrl = accessUrl(row.access_token, "future-love-letter");

      await supabase.from(DB.etsyOrders).update({
        status: "complete",
        reading_json: readingJson,
        reading_id: readingRow?.id ?? null,
        delivery_url: deliveryUrl,
        updated_at: new Date().toISOString(),
      }).eq("id", row.id);

      let emailSent = false;
      if (row.buyer_email) {
        const tpl = loveLetterDeliveryMail({ firstName: birthData.name.split(/\s+/)[0], readingUrl: deliveryUrl });
        const result = await sendEmail({ to: row.buyer_email, subject: tpl.subject, html: tpl.html, text: tpl.text });
        emailSent = result.ok;
        if (!result.ok) {
          dbError("etsy-fulfill", "love letter delivery email failed", result.error ?? "unknown", { orderId: row.id });
        }
      }

      let messageSent = false;
      if (row.buyer_user_id) {
        const msg = `Hi ${birthData.name.split(/\s+/)[0]}! Your love letter from the cosmos is ready 💌\n\nRead it here:\n${deliveryUrl}\n\nThis link is yours forever — bookmark it or save this message.\n\nxx BluntChart`;
        messageSent = await sendMessage(row.buyer_user_id, msg);
        if (!messageSent) {
          dbError("etsy-fulfill", "love letter Etsy message failed", "sendMessage returned false", { orderId: row.id });
        }
      }

      if (!emailSent && !messageSent) {
        dbError("etsy-fulfill", "love letter all delivery channels failed", "", { orderId: row.id, deliveryUrl });
      }

      dbLog("etsy-fulfill", "love letter complete", { orderId: row.id, deliveryUrl, emailSent, messageSent });

      return NextResponse.json({
        ok: true,
        elapsed_ms: Date.now() - startedAt,
        orderId: row.id,
        product,
        status: "complete",
        deliveryUrl,
        emailSent,
        messageSent,
      });
    }

    dbLog("etsy-fulfill", "starting generation", {
      orderId: row.id,
      product,
      name: birthData?.name ?? "(tarot)",
    });

    const result = await routeToGeneration({
      product,
      ...(isTarot
        ? {
            tarot: {
              seed: String(row.etsy_receipt_id ?? row.id),
              question: row.question ?? undefined,
              customerName: birthData?.name ?? (row.raw_personalization as Record<string, string>)?.name,
            },
          }
        : {
            birth: {
              name: birthData!.name,
              dob: birthData!.dob,
              birth_time: birthData!.birth_time,
              birth_place: birthData!.birth_place,
              focus_area: birthData!.focus_area,
              birth_time_approximate: birthData!.birth_time_approximate,
            },
          }),
    });

    if (result.tier === "quick" || result.tier === "tarot" || result.tier === "compat") {
      if (result.ok && result.reading) {
        const readingJson = result.tier === "tarot" && result.cards
          ? { ...result.reading, _drawnCards: result.cards }
          : result.reading;

        // Save the reading to the readings table
        const { data: readingRow, error: readingError } = await supabase
          .from(DB.readings)
          .insert([
            {
              birth_time: birthData?.birth_time ?? null,
              birth_place: birthData?.birth_place ?? null,
              reading_json: readingJson,
              reading_status: "complete",
              product_type: product,
              order_source: "etsy",
              access_token: row.access_token,
            },
          ])
          .select("id")
          .single();

        if (readingError) {
          dbError("etsy-fulfill", "reading insert failed", readingError);
          await supabase
            .from(DB.etsyOrders)
            .update({
              status: "error",
              generation_error: "Reading insert failed",
              updated_at: new Date().toISOString(),
            })
            .eq("id", row.id);

          return NextResponse.json({
            ok: false,
            elapsed_ms: Date.now() - startedAt,
            orderId: row.id,
            error: "Reading insert failed",
          });
        }

        // Update the etsy_order with the reading result
        await supabase
          .from(DB.etsyOrders)
          .update({
            status: "complete",
            reading_json: readingJson,
            reading_id: readingRow?.id ?? null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", row.id);

        const delivery = await deliverReading(row as any);

        dbLog("etsy-fulfill", "reading complete", {
          orderId: row.id,
          product,
          attempts: result.attempts,
          emailSent: delivery.emailSent,
          messageSent: delivery.messageSent,
        });

        return NextResponse.json({
          ok: true,
          elapsed_ms: Date.now() - startedAt,
          orderId: row.id,
          product,
          status: "complete",
          attempts: result.attempts,
          deliveryUrl: row.delivery_url,
          emailSent: delivery.emailSent,
          messageSent: delivery.messageSent,
        });
      }

      // Generation failed
      dbError("etsy-fulfill", "generation failed", result.error ?? "unknown", {
        orderId: row.id,
        product,
      });

      await supabase
        .from(DB.etsyOrders)
        .update({
          status: "error",
          generation_error: result.error ?? "Generation failed",
          updated_at: new Date().toISOString(),
        })
        .eq("id", row.id);

      return NextResponse.json({
        ok: false,
        elapsed_ms: Date.now() - startedAt,
        orderId: row.id,
        product,
        error: result.error ?? "Generation failed",
      });
    }

    if (result.tier === "premium") {
      if (result.ok && result.reading) {
        const dbProductType = product === "birth-chart" ? "birth-chart-book" : product;

        const { data: readingRow, error: readingError } = await supabase
          .from(DB.readings)
          .insert([
            {
              birth_time: birthData?.birth_time ?? null,
              birth_place: birthData?.birth_place ?? null,
              reading_json: result.reading as unknown as Record<string, unknown>,
              reading_status: "complete",
              product_type: dbProductType,
              order_source: "etsy",
              access_token: row.access_token,
            },
          ])
          .select("id")
          .single();

        if (readingError) {
          dbError("etsy-fulfill", "premium reading insert failed", readingError);
          await supabase
            .from(DB.etsyOrders)
            .update({
              status: "error",
              generation_error: "Premium reading insert failed",
              updated_at: new Date().toISOString(),
            })
            .eq("id", row.id);

          return NextResponse.json({
            ok: false,
            elapsed_ms: Date.now() - startedAt,
            orderId: row.id,
            error: "Premium reading insert failed",
          });
        }

        await supabase
          .from(DB.etsyOrders)
          .update({
            status: "complete",
            reading_json: result.reading as unknown as Record<string, unknown>,
            reading_id: readingRow?.id ?? null,
            updated_at: new Date().toISOString(),
          })
          .eq("id", row.id);

        const premiumDelivery = await deliverReading(row as any);

        dbLog("etsy-fulfill", "premium reading complete", {
          orderId: row.id,
          product,
          dbProductType,
          emailSent: premiumDelivery.emailSent,
          messageSent: premiumDelivery.messageSent,
        });

        return NextResponse.json({
          ok: true,
          elapsed_ms: Date.now() - startedAt,
          orderId: row.id,
          product,
          status: "complete",
          deliveryUrl: row.delivery_url,
          emailSent: premiumDelivery.emailSent,
          messageSent: premiumDelivery.messageSent,
        });
      }

      dbError("etsy-fulfill", "premium generation failed", result.error, {
        orderId: row.id,
        product,
      });

      await supabase
        .from(DB.etsyOrders)
        .update({
          status: "error",
          generation_error: result.error,
          updated_at: new Date().toISOString(),
        })
        .eq("id", row.id);

      return NextResponse.json({
        ok: false,
        elapsed_ms: Date.now() - startedAt,
        orderId: row.id,
        product,
        error: result.error,
      });
    }

    // Unsupported tier
    await supabase
      .from(DB.etsyOrders)
      .update({
        status: "error",
        generation_error: `Unsupported pipeline tier: ${result.tier}`,
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id);

    return NextResponse.json({
      ok: false,
      elapsed_ms: Date.now() - startedAt,
      orderId: row.id,
      error: `Unsupported pipeline tier: ${result.tier}`,
    });
  } catch (err) {
    console.error(
      "[cron/etsy-fulfill] unhandled:",
      err instanceof Error ? err.stack ?? err.message : err
    );
    return NextResponse.json(
      {
        ok: false,
        elapsed_ms: Date.now() - startedAt,
        error: (err instanceof Error ? err.message : String(err)).slice(
          0,
          500
        ),
      },
      { status: 500 }
    );
  }
}
