"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { track } from "@/lib/posthog";

const SALE_START = new Date("2026-11-27T00:00:00-05:00");
const SALE_END = new Date("2026-12-04T00:00:00-05:00");
const CYBER_MONDAY_START = new Date("2026-11-30T00:00:00-05:00");

function useSalePhase() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (now < SALE_START) return "pre" as const;
  if (now >= SALE_END) return "ended" as const;
  return "live" as const;
}

function useCountdown(target: Date) {
  const [diff, setDiff] = useState(() => Math.max(0, target.getTime() - Date.now()));

  useEffect(() => {
    const id = setInterval(() => {
      setDiff(Math.max(0, target.getTime() - Date.now()));
    }, 1000);
    return () => clearInterval(id);
  }, [target]);

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, done: diff === 0 };
}

function isCyberMonday() {
  const now = new Date();
  return now >= CYBER_MONDAY_START && now < SALE_END;
}

const PRODUCTS = [
  {
    id: "bundle",
    badge: "BEST VALUE",
    title: "Know Your Stars Bundle",
    description: "Birth chart reading + compatibility reading — the full picture of you and your relationships.",
    originalPrice: "$38.99",
    salePrice: "$23.39",
    discount: "40% OFF",
    href: "/in-depth-birth-chart",
    cta: "Get the Bundle",
    featured: true,
  },
  {
    id: "birth-chart",
    badge: null,
    title: "Birth Chart Reading",
    description: "8 chapters, 40+ pages. Career, love, money, growth, and current transits. Brutally honest.",
    originalPrice: "$24",
    salePrice: "$16.80",
    discount: "30% OFF",
    href: "/in-depth-birth-chart",
    cta: "Get Your Chart",
    featured: false,
  },
  {
    id: "compatibility",
    badge: null,
    title: "Compatibility Reading",
    description: "Synastry from both charts. The pull, the fight, how you love differently.",
    originalPrice: "$14.99",
    salePrice: "$10.49",
    discount: "30% OFF",
    href: "/compatibility-reading",
    cta: "Check Compatibility",
    featured: false,
  },
  {
    id: "love-letter",
    badge: null,
    title: "Future Love Letter",
    description: "A personalized love letter from the person your chart says you're waiting for.",
    originalPrice: "$9.99",
    salePrice: "$6.99",
    discount: "30% OFF",
    href: "/future-love-letter",
    cta: "Get Your Letter",
    featured: false,
  },
];

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="bf-cd-unit">
      <span className="bf-cd-num">{String(value).padStart(2, "0")}</span>
      <span className="bf-cd-lbl">{label}</span>
    </div>
  );
}

export default function BlackFridayClient() {
  const phase = useSalePhase();
  const countdownTarget = phase === "pre" ? SALE_START : SALE_END;
  const { days, hours, minutes, seconds } = useCountdown(countdownTarget);
  const tracked = useRef(false);

  useEffect(() => {
    if (!tracked.current) {
      tracked.current = true;
      track("bf_page_view", { phase });
    }
  }, [phase]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "BluntChart Black Friday Sale 2026",
    description: "Up to 40% off personalized astrology readings. Nov 27 – Dec 3, 2026.",
    url: "https://bluntchart.com/black-friday",
    provider: {
      "@type": "Organization",
      name: "BluntChart",
      url: "https://bluntchart.com",
    },
    itemListElement: PRODUCTS.map((p, i) => ({
      "@type": "Offer",
      position: i + 1,
      name: p.title,
      description: p.description,
      price: p.salePrice.replace("$", ""),
      priceCurrency: "USD",
      availability: phase === "ended" ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
      validFrom: "2026-11-27",
      validThrough: "2026-12-03",
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <style>{`
        .bf-hero{position:relative;min-height:92vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:100px 24px 60px;overflow:hidden}
        .bf-hero::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse 80% 60% at 50% 30%,rgba(107,47,212,0.18) 0%,transparent 60%),radial-gradient(ellipse 60% 40% at 30% 70%,rgba(212,83,126,0.1) 0%,transparent 50%);pointer-events:none}
        .bf-hero-inner{position:relative;z-index:1;max-width:800px;margin:0 auto}
        .bf-badge{display:inline-flex;align-items:center;gap:8px;font-size:.73rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#F0B84A;margin-bottom:24px;padding:5px 14px;border:1px solid rgba(240,184,74,0.24);border-radius:100px;background:rgba(240,184,74,.08);backdrop-filter:blur(6px)}
        .bf-h1{font-family:var(--font-display),Georgia,serif;font-size:clamp(2.4rem,6vw,4.2rem);font-weight:900;line-height:1.08;letter-spacing:-.02em;color:#f4efe8;margin:0 0 18px}
        .bf-h1 em{font-style:italic;background:linear-gradient(135deg,#f0b84a,#d4537e);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
        .bf-sub{font-size:clamp(1rem,2vw,1.2rem);color:rgba(232,228,240,0.75);max-width:580px;margin:0 auto 32px;line-height:1.6}

        .bf-cd{display:flex;justify-content:center;gap:12px;margin:0 auto 36px}
        .bf-cd-unit{display:flex;flex-direction:column;align-items:center;min-width:60px;padding:10px 14px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:10px}
        .bf-cd-num{font-family:var(--font-display),Georgia,serif;font-size:1.8rem;font-weight:900;color:#F0B84A;line-height:1}
        .bf-cd-lbl{font-size:.65rem;text-transform:uppercase;letter-spacing:.12em;color:rgba(232,228,240,0.45);margin-top:4px}

        .bf-cta-row{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}
        .bf-cta{display:inline-flex;align-items:center;gap:8px;padding:14px 32px;border-radius:8px;font-weight:700;font-size:.95rem;text-decoration:none;transition:all .2s}
        .bf-cta-pri{background:linear-gradient(135deg,#f0b84a,#d4a03a);color:#09090f;box-shadow:0 4px 24px rgba(240,184,74,0.3)}
        .bf-cta-pri:hover{transform:translateY(-1px);box-shadow:0 8px 32px rgba(240,184,74,0.4)}
        .bf-cta-sec{border:1px solid rgba(240,184,74,0.25);color:#F0B84A;background:rgba(240,184,74,0.06)}
        .bf-cta-sec:hover{background:rgba(240,184,74,0.12)}

        .bf-urgency{font-size:.82rem;color:rgba(232,228,240,0.5);margin-top:16px}
        .bf-urgency strong{color:#d4537e}

        /* Products grid */
        .bf-products{max-width:1100px;margin:0 auto;padding:60px 24px 80px}
        .bf-products h2{font-family:var(--font-display),Georgia,serif;font-size:clamp(1.6rem,3vw,2.2rem);font-weight:900;text-align:center;color:#f4efe8;margin:0 0 12px}
        .bf-products-sub{text-align:center;color:rgba(232,228,240,0.55);font-size:.92rem;margin:0 0 40px}
        .bf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:20px}
        .bf-card{position:relative;padding:28px 24px;border-radius:14px;border:1px solid rgba(255,255,255,0.06);background:rgba(255,255,255,0.025);transition:all .25s;display:flex;flex-direction:column}
        .bf-card:hover{border-color:rgba(240,184,74,0.18);background:rgba(255,255,255,0.04)}
        .bf-card.featured{border-color:rgba(240,184,74,0.3);background:rgba(240,184,74,0.04);box-shadow:0 0 40px rgba(240,184,74,0.08)}
        .bf-card-badge{position:absolute;top:-10px;left:20px;font-size:.65rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#09090f;background:#F0B84A;padding:3px 10px;border-radius:4px}
        .bf-card h3{font-family:var(--font-display),Georgia,serif;font-size:1.2rem;font-weight:700;color:#f4efe8;margin:0 0 8px}
        .bf-card p{font-size:.88rem;color:rgba(232,228,240,0.6);line-height:1.55;margin:0 0 16px;flex:1}
        .bf-price{display:flex;align-items:baseline;gap:10px;margin-bottom:16px}
        .bf-price-old{font-size:.92rem;color:rgba(232,228,240,0.35);text-decoration:line-through}
        .bf-price-new{font-size:1.4rem;font-weight:900;color:#F0B84A;font-family:var(--font-display),Georgia,serif}
        .bf-price-disc{font-size:.7rem;font-weight:700;letter-spacing:.08em;color:#d4537e;border:1px solid rgba(212,83,126,0.3);padding:2px 8px;border-radius:4px}
        .bf-card-cta{display:block;text-align:center;padding:12px;border-radius:8px;font-weight:700;font-size:.9rem;text-decoration:none;transition:all .2s}
        .bf-card-cta.pri{background:linear-gradient(135deg,#f0b84a,#d4a03a);color:#09090f}
        .bf-card-cta.pri:hover{box-shadow:0 4px 20px rgba(240,184,74,0.3)}
        .bf-card-cta.sec{border:1px solid rgba(255,255,255,0.1);color:#e8e4f0;background:rgba(255,255,255,0.04)}
        .bf-card-cta.sec:hover{border-color:rgba(240,184,74,0.3);color:#F0B84A}

        /* Cyber Monday banner */
        .bf-cm{max-width:800px;margin:0 auto 60px;padding:24px 28px;border-radius:14px;background:linear-gradient(135deg,rgba(107,47,212,0.15),rgba(212,83,126,0.1));border:1px solid rgba(107,47,212,0.2);text-align:center}
        .bf-cm h3{font-family:var(--font-display),Georgia,serif;font-size:1.3rem;font-weight:700;color:#c4a8ff;margin:0 0 8px}
        .bf-cm p{font-size:.9rem;color:rgba(232,228,240,0.65);margin:0;line-height:1.5}

        /* FAQ */
        .bf-faq{max-width:700px;margin:0 auto;padding:0 24px 80px}
        .bf-faq h2{font-family:var(--font-display),Georgia,serif;font-size:1.6rem;font-weight:900;text-align:center;color:#f4efe8;margin:0 0 32px}
        .bf-faq-item{border-bottom:1px solid rgba(255,255,255,0.06);padding:18px 0}
        .bf-faq-q{font-weight:600;color:#e8e4f0;font-size:.95rem;margin:0 0 8px}
        .bf-faq-a{font-size:.88rem;color:rgba(232,228,240,0.6);line-height:1.6;margin:0}

        /* Ended state */
        .bf-ended{text-align:center;padding:120px 24px;max-width:600px;margin:0 auto}
        .bf-ended h1{font-family:var(--font-display),Georgia,serif;font-size:2rem;font-weight:900;color:#f4efe8;margin:0 0 16px}
        .bf-ended p{font-size:1rem;color:rgba(232,228,240,0.6);line-height:1.6;margin:0 0 24px}

        @media(max-width:640px){
          .bf-cd{gap:8px}
          .bf-cd-unit{min-width:50px;padding:8px 10px}
          .bf-cd-num{font-size:1.4rem}
          .bf-grid{grid-template-columns:1fr}
        }
      `}</style>

      {phase === "ended" ? (
        <div className="bf-ended">
          <h1>The sale has ended</h1>
          <p>Our Black Friday sale ran Nov 27 – Dec 3. Check back next year, or grab a reading at regular price — still worth every star.</p>
          <Link
            href="/in-depth-birth-chart"
            className="bf-cta bf-cta-pri"
          >
            Get Your Birth Chart
          </Link>
        </div>
      ) : (
        <>
          {/* HERO */}
          <section className="bf-hero">
            <div className="bf-hero-inner">
              <div className="bf-badge">
                ✦ Black Friday 2026
              </div>
              <h1 className="bf-h1">
                <em>Know Your Stars</em><br />
                Up to 40% Off All Readings
              </h1>
              <p className="bf-sub">
                Birth chart + compatibility reading bundle at our biggest discount ever.
                Personalized from your exact planetary placements — not a template.
              </p>

              {/* Countdown */}
              <div className="bf-cd">
                <CountdownUnit value={days} label="Days" />
                <CountdownUnit value={hours} label="Hours" />
                <CountdownUnit value={minutes} label="Min" />
                <CountdownUnit value={seconds} label="Sec" />
              </div>
              <p className="bf-urgency">
                {phase === "pre" ? (
                  <>Sale starts <strong>November 27</strong></>
                ) : (
                  <>Sale ends <strong>December 3</strong> — don&apos;t miss it</>
                )}
              </p>

              <div className="bf-cta-row" style={{ marginTop: 24 }}>
                <Link
                  href="/in-depth-birth-chart"
                  className="bf-cta bf-cta-pri"
                  onClick={() => track("bf_bundle_click", { product: "bundle" })}
                >
                  Get the Bundle — 40% Off
                </Link>
                <a
                  href="#products"
                  className="bf-cta bf-cta-sec"
                >
                  See All Deals ↓
                </a>
              </div>
            </div>
          </section>

          {/* Cyber Monday callout */}
          {isCyberMonday() && (
            <div className="bf-cm">
              <h3>🌙 Cyber Monday Bonus</h3>
              <p>Free tarot reading with any purchase — Nov 30 through Dec 3</p>
            </div>
          )}

          {/* Products */}
          <section className="bf-products" id="products">
            <h2>Black Friday Deals</h2>
            <p className="bf-products-sub">Every reading is personalized from your birth chart. No templates, no fluff.</p>
            <div className="bf-grid">
              {PRODUCTS.map((p) => (
                <div key={p.id} className={`bf-card${p.featured ? " featured" : ""}`}>
                  {p.badge && <div className="bf-card-badge">{p.badge}</div>}
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <div className="bf-price">
                    <span className="bf-price-old">{p.originalPrice}</span>
                    <span className="bf-price-new">{p.salePrice}</span>
                    <span className="bf-price-disc">{p.discount}</span>
                  </div>
                  <Link
                    href={p.href}
                    className={`bf-card-cta ${p.featured ? "pri" : "sec"}`}
                    onClick={() => {
                      track("bf_bundle_click", { product: p.id });
                      track("bf_checkout_start", { product: p.id, price: p.salePrice });
                    }}
                  >
                    {p.cta}
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section className="bf-faq">
            <h2>Questions</h2>
            {[
              {
                q: "When does the sale start and end?",
                a: "The sale runs from November 27 (Black Friday) through December 3, 2026. All discounts are applied automatically at checkout.",
              },
              {
                q: "What's in the Know Your Stars bundle?",
                a: "You get both a full birth chart reading (8 chapters, 40+ pages) and a compatibility reading (7 chapters) — personalized from your actual birth details.",
              },
              {
                q: "How do I get the free tarot reading?",
                a: "The free tarot reading is available with any purchase from November 30 (Cyber Monday) through December 3. It'll be included with your order automatically.",
              },
              {
                q: "Can I buy this as a gift?",
                a: "Yes — just use the recipient's birth details when placing the order. The reading is emailed, so forward it to them or save it for the right moment.",
              },
              {
                q: "How fast do I get my reading?",
                a: "Most readings are delivered in under 10 minutes. You'll receive an email with a link to your personalized reading.",
              },
            ].map((item, i) => (
              <div key={i} className="bf-faq-item">
                <div className="bf-faq-q">{item.q}</div>
                <div className="bf-faq-a">{item.a}</div>
              </div>
            ))}
          </section>
        </>
      )}
    </>
  );
}
