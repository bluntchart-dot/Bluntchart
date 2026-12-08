"use client";

import { useState, useEffect, useRef } from "react";
import { track } from "@/lib/posthog";

const SALE_START = new Date("2026-12-01T00:00:00-05:00");
const SALE_END = new Date("2027-01-01T00:00:00-05:00");
const STORAGE_KEY = "ye-banner-dismissed-2026";
const TIMER_KEY = "ye-countdown-anchor";
const COUNTDOWN_HOURS = 48;

const MESSAGES = [
  "Year-End Sale: 50% off all readings — ends soon",
  "No code needed. Prices already slashed.",
  "Last chance this year — half price on everything.",
];

function getRollingDeadline(): Date {
  if (typeof window === "undefined") return new Date(Date.now() + COUNTDOWN_HOURS * 3600_000);
  try {
    const stored = localStorage.getItem(TIMER_KEY);
    if (stored) {
      const deadline = new Date(stored);
      if (deadline.getTime() > Date.now()) return deadline;
    }
  } catch {}
  const deadline = new Date(Date.now() + COUNTDOWN_HOURS * 3600_000);
  try { localStorage.setItem(TIMER_KEY, deadline.toISOString()); } catch {}
  return deadline;
}

function useCountdown() {
  const [deadline, setDeadline] = useState<Date | null>(null);
  const [diff, setDiff] = useState(COUNTDOWN_HOURS * 3600);

  useEffect(() => {
    const d = getRollingDeadline();
    setDeadline(d);
    setDiff(Math.max(0, Math.floor((d.getTime() - Date.now()) / 1000)));
  }, []);

  useEffect(() => {
    if (!deadline) return;
    const id = setInterval(() => {
      const remaining = Math.max(0, Math.floor((deadline.getTime() - Date.now()) / 1000));
      if (remaining <= 0) {
        const newDeadline = new Date(Date.now() + COUNTDOWN_HOURS * 3600_000);
        try { localStorage.setItem(TIMER_KEY, newDeadline.toISOString()); } catch {}
        setDeadline(newDeadline);
        setDiff(COUNTDOWN_HOURS * 3600);
      } else {
        setDiff(remaining);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [deadline]);

  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;
  return { hours, minutes, seconds };
}

export default function YearEndSaleBanner() {
  const [visible, setVisible] = useState(false);
  const [msgIdx, setMsgIdx] = useState(0);
  const [fade, setFade] = useState(true);
  const { hours, minutes, seconds } = useCountdown();
  const rotRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const now = new Date();
    if (now < SALE_START || now >= SALE_END) return;
    try { if (sessionStorage.getItem(STORAGE_KEY)) return; } catch {}
    setVisible(true);
    track("ye_banner_view");
  }, []);

  useEffect(() => {
    if (visible) {
      document.documentElement.style.setProperty("--top-banner-h", "42px");
    } else {
      document.documentElement.style.removeProperty("--top-banner-h");
    }
    return () => {
      document.documentElement.style.removeProperty("--top-banner-h");
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    rotRef.current = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setMsgIdx(prev => (prev + 1) % MESSAGES.length);
        setFade(true);
      }, 300);
    }, 3500);
    return () => { if (rotRef.current) clearInterval(rotRef.current); };
  }, [visible]);

  function dismiss() {
    setVisible(false);
    try { sessionStorage.setItem(STORAGE_KEY, "1"); } catch {}
  }

  if (!visible) return null;

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <>
      <style>{`
        .ye-ban{position:fixed;top:0;left:0;right:0;z-index:200;background:linear-gradient(90deg,#1a0a08,#2e1218,#1a0a08);border-bottom:1px solid rgba(240,184,74,0.2);padding:0;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);overflow:hidden;height:42px}
        .ye-ban-inner{display:flex;align-items:center;justify-content:center;gap:16px;width:100%;padding:0 48px 0 16px;height:100%}
        .ye-ban-msg{font-size:.82rem;color:rgba(232,228,240,0.9);font-weight:500;transition:opacity .3s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .ye-ban-msg strong{color:#F0B84A;font-weight:700}
        .ye-ban-timer{display:flex;align-items:center;gap:2px;font-family:var(--font-body);font-size:.78rem;font-weight:700;color:#F0B84A;letter-spacing:.04em;flex-shrink:0}
        .ye-ban-timer span.sep{opacity:.4;margin:0 1px}
        .ye-ban-cta{font-size:.75rem;font-weight:700;color:#F0B84A;text-decoration:underline;text-underline-offset:2px;cursor:pointer;background:none;border:none;font-family:inherit;white-space:nowrap;flex-shrink:0}
        .ye-ban-cta:hover{color:#f8d47a}
        .ye-ban-x{position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:none;color:rgba(232,228,240,0.4);font-size:1.1rem;cursor:pointer;padding:4px 8px;line-height:1}
        .ye-ban-x:hover{color:#e8e4f0}
        .ye-ban-dot{width:4px;height:4px;border-radius:50%;background:rgba(240,184,74,0.3);flex-shrink:0}
        @media(max-width:640px){.ye-ban-inner{gap:8px;padding:0 36px 0 10px}.ye-ban-msg{font-size:.72rem}.ye-ban-timer{font-size:.7rem}.ye-ban-cta{display:none}}
      `}</style>
      <div className="ye-ban" role="banner">
        <div className="ye-ban-inner">
          <span className="ye-ban-msg" style={{ opacity: fade ? 1 : 0 }}>
            <strong>✦</strong> {MESSAGES[msgIdx]}
          </span>
          <span className="ye-ban-dot" />
          <span className="ye-ban-timer">
            {pad(hours)}<span className="sep">:</span>{pad(minutes)}<span className="sep">:</span>{pad(seconds)}
          </span>
          <span className="ye-ban-dot" />
          <a href="#try-it" className="ye-ban-cta" onClick={() => track("ye_banner_click")}>
            Claim 50% Off →
          </a>
        </div>
        <button className="ye-ban-x" onClick={dismiss} aria-label="Dismiss banner" type="button">
          ✕
        </button>
      </div>
    </>
  );
}
