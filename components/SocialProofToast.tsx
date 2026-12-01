"use client";

import { useState, useEffect, useRef } from "react";

const NAMES = [
  "Sarah", "Jennifer", "Emily", "Rachel", "Olivia", "Mia", "Chloe",
  "Sophie", "Zara", "Dani", "Priya", "Aisha", "Luna", "Bella",
  "Maya", "Nora", "Lily", "Grace", "Ava", "Emma", "Hannah",
];

const LOCATIONS = [
  "California", "New York", "Texas", "London", "Toronto",
  "Sydney", "Melbourne", "Chicago", "Portland", "Seattle",
  "Denver", "Miami", "Austin", "Brooklyn", "San Francisco",
  "Dublin", "Manchester", "Vancouver", "Berlin", "Amsterdam",
];

const PRODUCTS: { label: string; emoji: string }[] = [
  { label: "Birth Chart Reading", emoji: "✦" },
  { label: "In-Depth Birth Chart Book", emoji: "📖" },
  { label: "Future Love Letter", emoji: "💌" },
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomDelay(): number {
  return 15_000 + Math.random() * 10_000;
}

function timeAgo(): string {
  const mins = Math.floor(Math.random() * 12) + 1;
  return mins === 1 ? "1 minute ago" : `${mins} minutes ago`;
}

export default function SocialProofToast() {
  const [toast, setToast] = useState<{
    name: string;
    location: string;
    product: string;
    emoji: string;
    ago: string;
  } | null>(null);
  const [show, setShow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const usedCombos = useRef(new Set<string>());

  function scheduleNext() {
    timer.current = setTimeout(() => {
      let name: string, location: string, product: typeof PRODUCTS[number];
      let key: string;
      let attempts = 0;
      do {
        name = pick(NAMES);
        location = pick(LOCATIONS);
        product = pick(PRODUCTS);
        key = `${name}-${product.label}`;
        attempts++;
      } while (usedCombos.current.has(key) && attempts < 20);
      usedCombos.current.add(key);
      if (usedCombos.current.size > 30) usedCombos.current.clear();

      setToast({ name, location, product: product.label, emoji: product.emoji, ago: timeAgo() });
      setShow(true);

      dismissTimer.current = setTimeout(() => {
        setShow(false);
        setTimeout(() => scheduleNext(), 500);
      }, 4500);
    }, randomDelay());
  }

  useEffect(() => {
    const initialDelay = setTimeout(() => scheduleNext(), 8000);
    return () => {
      clearTimeout(initialDelay);
      if (timer.current) clearTimeout(timer.current);
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleDismiss() {
    setShow(false);
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
  }

  if (!toast) return null;

  return (
    <>
      <style>{`
        .sp-toast{position:fixed;bottom:24px;left:24px;z-index:150;max-width:320px;background:rgba(18,18,30,0.96);border:1px solid rgba(107,47,212,0.2);border-radius:14px;padding:14px 16px;display:flex;align-items:flex-start;gap:12px;box-shadow:0 12px 40px rgba(0,0,0,0.5);transform:translateY(120%);opacity:0;transition:transform .4s cubic-bezier(.4,0,.2,1),opacity .4s;pointer-events:none;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}
        .sp-toast.on{transform:translateY(0);opacity:1;pointer-events:auto}
        .sp-toast-icon{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#6b2fd4,#d4537e);display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;color:#fff;font-weight:700}
        .sp-toast-body{flex:1;min-width:0}
        .sp-toast-name{font-size:.82rem;font-weight:600;color:#e8e4f0;line-height:1.3}
        .sp-toast-name span{color:#F0B84A}
        .sp-toast-prod{font-size:.75rem;color:rgba(232,228,240,0.5);margin-top:2px;line-height:1.3}
        .sp-toast-ago{font-size:.68rem;color:rgba(232,228,240,0.3);margin-top:3px}
        .sp-toast-x{position:absolute;top:6px;right:8px;background:none;border:none;color:rgba(232,228,240,0.3);font-size:.8rem;cursor:pointer;padding:2px 4px;line-height:1}
        .sp-toast-x:hover{color:#e8e4f0}
        .sp-toast-verified{display:inline-flex;align-items:center;gap:3px;font-size:.65rem;color:#5dcaa5;font-weight:600;margin-top:4px;letter-spacing:.03em}
        @media(max-width:480px){.sp-toast{left:12px;right:12px;bottom:16px;max-width:none}}
      `}</style>
      <div className={`sp-toast${show ? " on" : ""}`} role="status" aria-live="polite">
        <div className="sp-toast-icon">{toast.name[0]}</div>
        <div className="sp-toast-body">
          <div className="sp-toast-name">
            {toast.name} from <span>{toast.location}</span>
          </div>
          <div className="sp-toast-prod">{toast.emoji} {toast.product}</div>
          <div className="sp-toast-ago">{toast.ago}</div>
          <div className="sp-toast-verified">✓ Verified purchase</div>
        </div>
        <button className="sp-toast-x" onClick={handleDismiss} aria-label="Dismiss" type="button">✕</button>
      </div>
    </>
  );
}
