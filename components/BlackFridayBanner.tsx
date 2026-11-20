"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { track } from "@/lib/posthog";

const SALE_START = new Date("2026-11-27T00:00:00-05:00");
const SALE_END = new Date("2026-12-04T00:00:00-05:00");
const STORAGE_KEY = "bf-banner-dismissed-2026";

export default function BlackFridayBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const now = new Date();
    if (now < SALE_START || now >= SALE_END) return;

    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return;
    } catch {}

    setVisible(true);
  }, []);

  function dismiss() {
    setVisible(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {}
  }

  if (!visible) return null;

  return (
    <>
      <style>{`
        .bf-ban{position:fixed;top:0;left:0;right:0;z-index:200;background:linear-gradient(90deg,#1a0d2e,#2a1040,#1a0d2e);border-bottom:1px solid rgba(240,184,74,0.15);padding:8px 16px;display:flex;align-items:center;justify-content:center;gap:12px;font-size:.82rem;color:rgba(232,228,240,0.85);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
        .bf-ban-txt{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center}
        .bf-ban-txt strong{color:#F0B84A;font-weight:700}
        .bf-ban-link{color:#F0B84A;font-weight:600;text-decoration:underline;text-underline-offset:2px;white-space:nowrap}
        .bf-ban-link:hover{color:#f8d47a}
        .bf-ban-x{background:none;border:none;color:rgba(232,228,240,0.45);font-size:1.1rem;cursor:pointer;padding:4px 8px;line-height:1;flex-shrink:0}
        .bf-ban-x:hover{color:#e8e4f0}
        @media(max-width:480px){.bf-ban{font-size:.75rem;padding:8px 12px;gap:8px}}
      `}</style>
      <div className="bf-ban" role="banner">
        <div className="bf-ban-txt">
          <span>✦</span>
          <span><strong>Black Friday:</strong> Up to 40% off all readings</span>
          <Link
            href="/black-friday"
            className="bf-ban-link"
            onClick={() => track("bf_banner_click")}
          >
            Shop the sale →
          </Link>
        </div>
        <button className="bf-ban-x" onClick={dismiss} aria-label="Dismiss banner" type="button">
          ✕
        </button>
      </div>
    </>
  );
}
