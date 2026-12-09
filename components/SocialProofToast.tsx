"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";

type CategoryKind = "compat" | "indepth" | "blind";

interface NotificationItem {
  id: string;
  category: CategoryKind;
  headline: string;
  subtext: string;
  cta: string;
  href: string;
}

const NOTIFICATIONS: NotificationItem[] = [
  // 1. Love & Relationships -> Compatibility Page
  {
    id: "compat-signals",
    category: "compat",
    headline: "Still decoding their mixed love signals?",
    subtext: "See if your charts actually match or if you're just forcing it.",
    cta: "Check Compatibility",
    href: "/compatibility-reading",
  },
  {
    id: "compat-2027",
    category: "compat",
    headline: "Don't drag the wrong person into 2027.",
    subtext: "Find out if this connection is real or not!",
    cta: "Test Our Match",
    href: "/compatibility-reading",
  },
  {
    id: "compat-cares-more",
    category: "compat",
    headline: "Tired of being the one who cares more?",
    subtext: "Check if they are... really the ONE!?",
    cta: "Check Compatibility",
    href: "/compatibility-reading",
  },

  // 2. Career, Money & "What's Next?" -> In-Depth Reading
  {
    id: "indepth-2027",
    category: "indepth",
    headline: "What is 2027 actually bringing for you?",
    subtext: "Love, money, and career shifts mapped out from your exact birth chart.",
    cta: "See My 2027",
    href: "/in-depth-birth-chart",
  },
  {
    id: "indepth-payoff",
    category: "indepth",
    headline: "Working twice as hard for half the payoff?",
    subtext: "Your career and money placements tell you why.",
    cta: "Get In-Depth Reading",
    href: "/in-depth-birth-chart",
  },
  {
    id: "indepth-heavy",
    category: "indepth",
    headline: "Everything feels heavy and nothing makes sense lately?",
    subtext: "Zoom out on love, work, money, and what's shifting next.",
    cta: "Read Full Breakdown",
    href: "/in-depth-birth-chart",
  },
  {
    id: "indepth-same-questions",
    category: "indepth",
    headline: "Another year with the same questions?",
    subtext: "Get the full 40+ page breakdown on your timing, career, and love life.",
    cta: "Explore In-Depth",
    href: "/in-depth-birth-chart",
  },

  // 4. Curious / Tarot / Testing the Waters -> Blind Reading Page
  {
    id: "blind-mind",
    category: "blind",
    headline: "Something on your mind you can't put into words?",
    subtext: "Draw a blind tarot card and see what comes up.",
    cta: "Draw Blind Card",
    href: "/blind-tarot-reading",
  },
  {
    id: "blind-2027",
    category: "blind",
    headline: "Need an honest sign for 2027?",
    subtext: "Don't overthink it. Check it from 3 tarot cards you pulled.",
    cta: "Pull My Cards",
    href: "/blind-tarot-reading",
  },
  {
    id: "blind-not-sure",
    category: "blind",
    headline: "Not sure what you even need right now?",
    subtext: "Pick a card without knowing... let's see what it says about you.",
    cta: "Pick 3 Cards",
    href: "/blind-tarot-reading",
  },
];

// ON HOLD until a separate Brutally Honest Reading page is created:
// - "You already know what's holding you back." / "Want to hear your birth chart say it without sugarcoating?" / "Be Blunt With Me"
// - "Overthinking everything and calling it intuition?" / "Your chart calls out your blind spots in plain English." / "Read the Truth"
// - "A new year won't fix old habits." / "See the exact patterns your chart says you keep repeating." / "Roast My Chart"
// - "Why do people always misread you at first?" / "Your placements explain the gap between who you are and what they see." / "Get Blunt Reading"

const INITIAL_DELAY_MS = 8_000;
const VISIBLE_DURATION_MS = 10_000;
const NEXT_POPUP_GAP_MS = 60_000;
const DISMISS_COOLDOWN_MS = 5 * 60_000;
const COOLDOWN_STORAGE_KEY = "bc_notif_cooldown_until";

function getCooldownRemainingMs(): number {
  try {
    const raw = sessionStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (!raw) return 0;
    const until = Number(raw);
    return Number.isFinite(until) ? Math.max(0, until - Date.now()) : 0;
  } catch {
    return 0;
  }
}

function setCooldown(ms: number) {
  try {
    sessionStorage.setItem(COOLDOWN_STORAGE_KEY, String(Date.now() + ms));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function CategoryIcon({ category }: { category: CategoryKind }) {
  if (category === "compat") {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 20.25s-7-4.55-7-9.65A4.1 4.1 0 0 1 9.1 6.5c1.38 0 2.52.7 2.9 1.68.38-.98 1.52-1.68 2.9-1.68A4.1 4.1 0 0 1 19 10.6c0 5.1-7 9.65-7 9.65Z" />
      </svg>
    );
  }
  if (category === "indepth") {
    return (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="8.25" />
        <path d="M12 6.8L13.35 10.65L17.2 12L13.35 13.35L12 17.2L10.65 13.35L6.8 12L10.65 10.65Z" />
      </svg>
    );
  }
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
      <rect x="6.5" y="3.5" width="11" height="17" rx="2" fill="currentColor" />
      <path d="M12 8.25L13.15 10.85L15.75 12L13.15 13.15L12 15.75L10.85 13.15L8.25 12L10.85 10.85Z" fill="#12121e" />
    </svg>
  );
}

export default function SocialProofToast() {
  const pathname = usePathname();
  const [toast, setToast] = useState<NotificationItem | null>(null);
  const [show, setShow] = useState(false);

  const scheduleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shownIds = useRef(new Set<string>());
  const isHovered = useRef(false);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const clearAllTimers = useCallback(() => {
    if (scheduleTimer.current) clearTimeout(scheduleTimer.current);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (transitionTimer.current) clearTimeout(transitionTimer.current);
    scheduleTimer.current = null;
    hideTimer.current = null;
    transitionTimer.current = null;
  }, []);

  const pickNextNotification = useCallback((): NotificationItem | null => {
    const eligible = NOTIFICATIONS.filter((item) => item.href !== pathnameRef.current);
    const pool = eligible.length > 0 ? eligible : NOTIFICATIONS;

    let unseen = pool.filter((item) => !shownIds.current.has(item.id));
    if (unseen.length === 0) {
      shownIds.current.clear();
      unseen = pool;
    }

    const chosen = unseen[Math.floor(Math.random() * unseen.length)] ?? null;
    if (chosen) shownIds.current.add(chosen.id);
    return chosen;
  }, []);

  const scheduleRef = useRef<(delayMs: number) => void>(() => {});

  const scheduleNext = useCallback(
    (delayMs: number) => {
      if (scheduleTimer.current) clearTimeout(scheduleTimer.current);
      scheduleTimer.current = setTimeout(() => {
        const remainingCooldown = getCooldownRemainingMs();
        if (remainingCooldown > 0) {
          scheduleRef.current(remainingCooldown);
          return;
        }

        const next = pickNextNotification();
        if (!next) return;

        setToast(next);
        setShow(true);

        if (hideTimer.current) clearTimeout(hideTimer.current);
        hideTimer.current = setTimeout(() => {
          if (isHovered.current) return;
          setShow(false);
          transitionTimer.current = setTimeout(() => {
            scheduleRef.current(NEXT_POPUP_GAP_MS);
          }, 400);
        }, VISIBLE_DURATION_MS);
      }, delayMs);
    },
    [pickNextNotification]
  );

  useEffect(() => {
    scheduleRef.current = scheduleNext;
  }, [scheduleNext]);

  useEffect(() => {
    const remainingCooldown = getCooldownRemainingMs();
    scheduleNext(Math.max(INITIAL_DELAY_MS, remainingCooldown));
    return () => clearAllTimers();
  }, [clearAllTimers, scheduleNext]);

  function handleDismiss() {
    clearAllTimers();
    setShow(false);
    setCooldown(DISMISS_COOLDOWN_MS);
    scheduleNext(DISMISS_COOLDOWN_MS);
  }

  function handleCtaClick() {
    clearAllTimers();
    setShow(false);
    scheduleNext(NEXT_POPUP_GAP_MS);
  }

  function handleMouseEnter() {
    isHovered.current = true;
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }

  function handleMouseLeave() {
    isHovered.current = false;
    if (!show) return;
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      setShow(false);
      transitionTimer.current = setTimeout(() => {
        scheduleNext(NEXT_POPUP_GAP_MS);
      }, 400);
    }, 3500);
  }

  if (!toast) return null;

  return (
    <>
      <style>{`
        .sp-toast{position:fixed;bottom:24px;left:24px;z-index:150;max-width:340px;background:rgba(18,18,30,0.96);border:1px solid rgba(107,47,212,0.28);border-radius:14px;padding:14px 16px;display:flex;align-items:flex-start;gap:12px;box-shadow:0 12px 40px rgba(0,0,0,0.5);transform:translateY(120%);opacity:0;transition:transform .4s cubic-bezier(.4,0,.2,1),opacity .4s;pointer-events:none;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
        .sp-toast.on{transform:translateY(0);opacity:1;pointer-events:auto}
        .sp-toast-icon{width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,rgba(107,47,212,0.22),rgba(240,184,74,0.12));border:1px solid rgba(240,184,74,0.34);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#F0B84A}
        .sp-toast-body{flex:1;min-width:0;padding-right:14px}
        .sp-toast-name{font-size:.84rem;font-weight:600;color:#e8e4f0;line-height:1.35}
        .sp-toast-prod{font-size:.76rem;color:rgba(232,228,240,0.68);margin-top:4px;line-height:1.4}
        .sp-toast-cta{display:inline-flex;align-items:center;gap:4px;margin-top:9px;padding:5px 11px;border-radius:6px;background:rgba(240,184,74,0.12);border:1px solid rgba(240,184,74,0.38);color:#F0B84A;font-size:.73rem;font-weight:600;text-decoration:none;transition:background .2s,border-color .2s}
        .sp-toast-cta:hover{background:rgba(240,184,74,0.22);border-color:rgba(240,184,74,0.65)}
        .sp-toast-x{position:absolute;top:8px;right:10px;background:none;border:none;color:rgba(232,228,240,0.45);font-size:.85rem;cursor:pointer;padding:2px 4px;line-height:1}
        .sp-toast-x:hover{color:#e8e4f0}
        @media(max-width:480px){.sp-toast{left:12px;right:12px;bottom:16px;max-width:none}}
      `}</style>
      <div
        className={`sp-toast${show ? " on" : ""}`}
        role="status"
        aria-live="polite"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div className="sp-toast-icon" aria-hidden="true">
          <CategoryIcon category={toast.category} />
        </div>
        <div className="sp-toast-body">
          <div className="sp-toast-name">{toast.headline}</div>
          <div className="sp-toast-prod">{toast.subtext}</div>
          <Link href={toast.href} className="sp-toast-cta" onClick={handleCtaClick}>
            {toast.cta} →
          </Link>
        </div>
        <button className="sp-toast-x" onClick={handleDismiss} aria-label="Dismiss" type="button">✕</button>
      </div>
    </>
  );
}
