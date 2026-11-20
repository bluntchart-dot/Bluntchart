"use client";

import { useState, useEffect } from "react";

const CYBER_MONDAY_START = new Date("2026-11-30T00:00:00-05:00");
const CYBER_MONDAY_END = new Date("2026-12-04T00:00:00-05:00");

export default function CyberMondayBadge() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const now = new Date();
    setShow(now >= CYBER_MONDAY_START && now < CYBER_MONDAY_END);
  }, []);

  if (!show) return null;

  return (
    <div
      style={{
        margin: "16px auto",
        maxWidth: 480,
        padding: "12px 18px",
        borderRadius: 10,
        background: "linear-gradient(135deg, rgba(107,47,212,0.12), rgba(212,83,126,0.08))",
        border: "1px solid rgba(107,47,212,0.2)",
        textAlign: "center",
        fontSize: ".85rem",
        color: "rgba(232,228,240,0.8)",
        lineHeight: 1.5,
      }}
    >
      <span style={{ color: "#c4a8ff", fontWeight: 700 }}>🌙 Cyber Monday Bonus:</span>{" "}
      Free tarot reading included with your purchase
    </div>
  );
}
