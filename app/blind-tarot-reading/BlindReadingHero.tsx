"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/posthog";
import { getCardImagePath } from "@/lib/tarot/card-images";
import { goToUnlock, setCurrentSpread, startCheckout } from "./checkout";
import {
  CARDS, CLIFFHANGER, HERO_IMAGE, INTENTIONS, INTENTION_PHRASE, LIST_PRICE, POSITIONS, PRICE, REACTION, SALE_LABEL,
  SAMPLE_READING_URL, type CardCopy, type Mood,
} from "./content";
import { playFlip, playLocked, playReveal, playVoice } from "./sound";
import s from "./blind.module.css";

function drawTwo(): [CardCopy, CardCopy] {
  const a = Math.floor(Math.random() * CARDS.length);
  let b = Math.floor(Math.random() * (CARDS.length - 1));
  if (b >= a) b++;
  return [CARDS[a], CARDS[b]];
}

function SunMark() {
  return (
    <svg viewBox="0 0 100 100" className={s.sun} aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.4" fill="none">
        <circle cx="50" cy="50" r="13" />
        <circle cx="50" cy="50" r="5" fill="currentColor" />
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i * Math.PI) / 12;
          const r1 = 18;
          const r2 = i % 2 ? 30 : 40;
          // rounded so server and client produce identical attributes
          const p = (n: number) => Math.round(n * 100) / 100;
          return (
            <line key={i}
              x1={p(50 + r1 * Math.cos(a))} y1={p(50 + r1 * Math.sin(a))}
              x2={p(50 + r2 * Math.cos(a))} y2={p(50 + r2 * Math.sin(a))} />
          );
        })}
      </g>
    </svg>
  );
}

export default function BlindReadingHero() {
  const [draw, setDraw] = useState<[CardCopy, CardCopy] | null>(null);
  const [flipped, setFlipped] = useState<[boolean, boolean]>([false, false]);
  const [intention, setIntention] = useState<string | null>(null);
  const [reaction, setReaction] = useState<{ text: string; mood: Mood; key: number } | null>(null);
  const [revealed, setRevealed] = useState<[boolean, boolean]>([false, false]);
  const [soundOn, setSoundOn] = useState(true);
  const [nudge, setNudge] = useState<string | null>(null);
  const [shake, setShake] = useState<Mood | null>(null);
  const [unlockInView, setUnlockInView] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const unlockRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  /* draw on the client only (SSR markup stays card-backs). Nothing is persisted
     here: the spread is only saved when the visitor presses a pay button. */
  useEffect(() => {
    const id = requestAnimationFrame(() => setDraw(drawTwo()));
    return () => cancelAnimationFrame(id);
  }, []);

  /* keep the in-memory spread current for startCheckout() */
  useEffect(() => {
    if (!draw) return;
    const cards = ([0, 1] as const)
      .filter((i) => flipped[i])
      .map((i) => ({ id: draw[i].id, name: draw[i].name, position: POSITIONS[i].key as "past" | "present" }));
    setCurrentSpread({ cards, intention });
  }, [draw, flipped, intention]);

  const bothFlipped = flipped[0] && flipped[1];

  useEffect(() => {
    const el = unlockRef.current;
    if (!el || !bothFlipped) return;
    const io = new IntersectionObserver(([e]) => setUnlockInView(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [bothFlipped]);

  const flip = useCallback((i: 0 | 1) => {
    if (!draw || flipped[i] || busy.current) return;
    busy.current = true;
    const card = draw[i];
    if (soundOn) playFlip();
    setNudge(null);
    setFlipped((f) => (i === 0 ? [true, f[1]] : [f[0], true]));
    track("blind_card_flipped", { position: POSITIONS[i].key, card: card.id, mood: card.mood, intention });

    window.setTimeout(() => {
      if (soundOn) {
        playReveal(card.mood);
        playVoice(card.mood);
      }
      setReaction({ text: REACTION[card.mood], mood: card.mood, key: Date.now() });
      setShake(card.mood);
      setRevealed((r) => (i === 0 ? [true, r[1]] : [r[0], true]));
      busy.current = false;
      window.setTimeout(() => setShake(null), 700);
      // second free card just landed: let them read it, then bring the unlock panel up
      if (flipped[i === 0 ? 1 : 0]) {
        window.setTimeout(() => {
          unlockRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 2200);
      }
    }, 620);
  }, [draw, flipped, soundOn, intention]);

  useEffect(() => {
    if (!reaction) return;
    const t = window.setTimeout(() => setReaction(null), 2600);
    return () => window.clearTimeout(t);
  }, [reaction]);

  function tapSealed() {
    if (soundOn) playLocked();
    track("blind_sealed_tapped", { both_flipped: bothFlipped });
    if (!bothFlipped) {
      setNudge("Not yet! This one stays sealed. Flip your two free cards first.");
      return;
    }
    unlockRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function toggleSound() {
    setSoundOn((on) => !on);
  }

  function pickIntention(v: string) {
    setIntention((cur) => (cur === v ? null : v));
    track("blind_intention_set", { intention: v });
  }

  async function pay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (paying) return;
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    if (!name) return setPayError("What should I call you? Just your first name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setPayError("That email doesn't look right.");
    setPayError(null);
    setPaying(true);
    const res = await startCheckout({ name, email, location: "unlock_panel" });
    // on success the browser is already leaving for Gumroad: keep the button busy
    if (!res.ok) {
      setPaying(false);
      setPayError(res.error);
    }
  }

  function stickyPay(e: React.MouseEvent) {
    e.preventDefault();
    track("cta_clicked", { product: "blind-reading", location: "sticky_bar" });
    goToUnlock();
  }

  const flippedCount = Number(flipped[0]) + Number(flipped[1]);
  const anyFlipped = flippedCount > 0;

  return (
    <>
      <section className={s.hero} id="try-it" aria-labelledby="bt-h1">
        <div className={s.heroCopy}>
          <h1 id="bt-h1" className={s.h1}>
            <span className={s.eyebrow}>Blind tarot reading · no question needed</span>
            Don&apos;t tell me anything…
            <em>I will tell you everything!</em>
          </h1>
          <p className={s.sub}>
            No question. No backstory. Two cards are free.{" "}
            <strong>The third one knows what&apos;s coming.</strong>
          </p>
        </div>

        <div className={`${s.stage} ${shake ? s[`shake_${shake}`] : ""}`} id="cards">
          <div className={s.imageWrap}>
            <Image
              src={HERO_IMAGE}
              alt="Blindfolded tarot reader with a red velvet blindfold at a candlelit table, hands resting beside a Rider-Waite tarot spread"
              fill
              preload
              sizes="(max-width: 1040px) 100vw, 1000px"
              className={s.heroImg}
            />
            <div className={s.imageFade} aria-hidden="true" />
            {reaction && (
              <div key={reaction.key} className={`${s.bubble} ${s[`bubble_${reaction.mood}`]}`} aria-hidden="true">
                {reaction.text}
              </div>
            )}
            <button
              type="button"
              className={s.soundBtn}
              onClick={toggleSound}
              aria-pressed={soundOn}
              aria-label={soundOn ? "Turn card sounds off" : "Turn card sounds on"}
            >
              {soundOn ? "🔊 Sound on" : "🔇 Sound off"}
            </button>
          </div>

          <div className={s.spread} role="group" aria-label="Your three tarot cards">
            {[0, 1].map((n) => {
              const i = n as 0 | 1;
              const card = draw?.[i];
              const isFlipped = flipped[i];
              return (
                <div key={i} className={s.slot}>
                  <button
                    type="button"
                    className={`${s.card} ${isFlipped ? s.flipped : s.idle} ${card && revealed[i] ? s[`glow_${card.mood}`] : ""}`}
                    style={{ animationDelay: `${i * 0.12}s` }}
                    onClick={() => flip(i)}
                    disabled={!draw || isFlipped}
                    aria-label={isFlipped && card ? `${POSITIONS[i].label}: ${card.name}` : `Flip free card ${i + 1}: ${POSITIONS[i].label}`}
                  >
                    <span className={s.inner}>
                      <span className={`${s.face} ${s.back}`}>
                        <SunMark />
                        <span className={s.backHint}>Tap</span>
                      </span>
                      <span className={`${s.face} ${s.front}`} aria-hidden={!isFlipped}>
                        {card && (
                          <Image src={getCardImagePath(card.id)} alt={card.name} fill sizes="160px" className={s.cardImg} />
                        )}
                      </span>
                    </span>
                  </button>
                  <span className={s.slotLabel}>{isFlipped && card ? card.name : POSITIONS[i].label}</span>
                  <span className={s.freeTag}>Free</span>
                  {i === 0 && !anyFlipped && (
                    <span className={s.flipPrompt} aria-hidden="true">
                      <span className={s.flipPromptText}>
                        Flip the card…<br />
                        <span>Let&apos;s see what&apos;s written in your destiny!</span>
                      </span>
                      <svg className={s.flipArrow} viewBox="0 0 90 60" fill="none">
                        <path d="M4 10 C 30 4, 60 14, 78 44" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M66 40 L 79 46 L 82 32" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  )}
                </div>
              );
            })}

            <div className={s.slot}>
              <button
                type="button"
                className={`${s.card} ${s.sealed} ${bothFlipped ? s.sealedReady : ""}`}
                style={{ animationDelay: "0.24s" }}
                onClick={tapSealed}
                aria-label="Third card, what's coming: sealed. Unlock it with the full reading."
              >
                <span className={s.inner}>
                  <span className={`${s.face} ${s.back}`}>
                    <SunMark />
                    <span className={s.seal} aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5Zm-3 8V7a3 3 0 1 1 6 0v3H9Z" /></svg>
                    </span>
                  </span>
                </span>
              </button>
              <span className={s.slotLabel}>{POSITIONS[2].label}</span>
              <span className={`${s.freeTag} ${s.lockTag}`}>Sealed</span>
            </div>
          </div>

          <div className={s.stageFoot}>
            {!anyFlipped ? (
              <>
                <p className={s.flipPromptMobile}>
                  <span aria-hidden="true">☝</span> Flip the first card… <em>let&apos;s see what&apos;s written in your destiny!</em>
                </p>
                <p className={s.instruction}>
                  Think of one thing. <strong>Don&apos;t say it.</strong> Then tap a card.
                </p>
                <div className={s.chips} role="group" aria-label="Optional: what's on your mind">
                  {INTENTIONS.map((v) => (
                    <button
                      key={v} type="button"
                      className={`${s.chip} ${intention === v ? s.chipOn : ""}`}
                      aria-pressed={intention === v}
                      onClick={() => pickIntention(v)}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <p className={s.instruction}>
                {flippedCount === 1 ? <>One more free card. <strong>Flip it.</strong></> : <>Two down. <strong>One sealed.</strong></>}
                {intention && <span className={s.holding}> · Holding: {intention}</span>}
              </p>
            )}
            {nudge && <p className={s.nudge} role="status">{nudge}</p>}
          </div>
        </div>
      </section>

      {/* Revealed card messages */}
      <section className={s.reveals} aria-live="polite" aria-label="Your revealed cards">
        {draw && [0, 1].map((n) => {
          const i = n as 0 | 1;
          if (!revealed[i]) return null;
          const card = draw[i];
          const pos = POSITIONS[i].key as "past" | "present";
          return (
            <article key={card.id} className={`${s.revealCard} ${s[`reveal_${card.mood}`]}`}>
              <div className={s.revealThumb}>
                <Image src={getCardImagePath(card.id)} alt={card.name} width={84} height={146} />
              </div>
              <div>
                <p className={s.revealPos}>Card {i + 1} · {POSITIONS[i].label}</p>
                <h2 className={s.revealName}>{card.name}</h2>
                <p className={s.revealLine}>{card.line}</p>
                <p className={s.cliff}>{CLIFFHANGER[pos][card.mood]}</p>
              </div>
            </article>
          );
        })}

        {draw && bothFlipped && (
          <div ref={unlockRef} className={s.unlock} id="unlock">
            <div className={s.progress} aria-label="2 of 3 cards revealed">
              <span className={s.progressBar}><span style={{ width: "66.6%" }} /></span>
              <span className={s.progressText}>2 of 3 revealed</span>
            </div>
            <h2 className={s.unlockH}>Okay… your third card is still face-down.</h2>
            <p className={s.unlockP}>
              So: <strong>{draw[0].name}</strong> behind you, <strong>{draw[1].name}</strong> right now
              {intention ? <>, with {INTENTION_PHRASE[intention] ?? intention.toLowerCase()} on your mind</> : null}.{" "}
              The card that tells you <em>where all this is going</em>? That one only gets turned over in your full reading,
              pulled just for you and read properly.
            </p>
            <ul className={s.unlockList}>
              <li>All 3 cards, read properly: what&apos;s behind you, what&apos;s now, what&apos;s coming</li>
              <li>How the three connect, plus one honest piece of advice</li>
              <li>A private link + PDF, yours to keep</li>
            </ul>
            <p className={s.priceRow}>
              <span className={s.saleTag}>{SALE_LABEL}</span>
              <span className={s.priceOld}>${LIST_PRICE}</span>
              <span className={s.priceNow}>${PRICE}</span>
            </p>
            <form className={s.payForm} onSubmit={pay} noValidate>
              <label className={s.field}>
                <span>First name</span>
                <input id="bt-name" name="name" type="text" autoComplete="given-name" maxLength={80} placeholder="What should I call you?" required />
              </label>
              <label className={s.field}>
                <span>Email</span>
                <input name="email" type="email" autoComplete="email" inputMode="email" maxLength={200} placeholder="Where should your reading go?" required />
              </label>
              <button type="submit" className={s.ctaBig} disabled={paying} aria-busy={paying}>
                {paying ? "Saving your cards…" : <>Reveal my third card · ${PRICE}</>}
              </button>
              {payError && <p className={s.payNote} role="alert">{payError}</p>}
            </form>
            <p className={s.micro}>Secure checkout via Gumroad · 50% off already applied · ready in minutes</p>
            <a href={SAMPLE_READING_URL} className={s.sampleLink} target="_blank" rel="noopener" onClick={() => track("cta_clicked", { product: "blind-reading", location: "sample_link_unlock" })}>
              Not sure? Read a full sample reading first →
            </a>
          </div>
        )}
      </section>

      {/* Sticky bar: only after both free cards are turned and the panel is off screen */}
      <div className={`${s.sticky} ${bothFlipped && !unlockInView ? s.stickyOn : ""}`} aria-hidden={!(bothFlipped && !unlockInView)}>
        <span className={s.stickyText}><span className={s.stickyLock}>🔒</span> Card 3 is waiting</span>
        <a href="#unlock" className={s.stickyBtn} onClick={stickyPay} tabIndex={bothFlipped && !unlockInView ? 0 : -1}>
          Reveal it · <s className={s.stickyOld}>${LIST_PRICE}</s> ${PRICE}
        </a>
      </div>
    </>
  );
}
