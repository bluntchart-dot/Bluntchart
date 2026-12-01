"use client";

import { useState, useEffect } from "react";

const SALE_START = new Date("2026-12-01T00:00:00-05:00");
const SALE_END = new Date("2027-01-01T00:00:00-05:00");

export default function YearEndSaleBadge() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const now = new Date();
    setShow(now >= SALE_START && now < SALE_END);
  }, []);

  if (!show) return null;

  return (
    <div
      style={{
        margin: "16px auto",
        maxWidth: 480,
        padding: "12px 18px",
        borderRadius: 10,
        background: "linear-gradient(135deg, rgba(240,184,74,0.12), rgba(212,83,126,0.08))",
        border: "1px solid rgba(240,184,74,0.25)",
        textAlign: "center",
        fontSize: ".85rem",
        color: "rgba(232,228,240,0.8)",
        lineHeight: 1.5,
      }}
    >
      <span style={{ color: "#F0B84A", fontWeight: 700 }}>✦ Year-End Sale:</span>{" "}
      50% off — no code needed. Price already reduced.
    </div>
  );
}
