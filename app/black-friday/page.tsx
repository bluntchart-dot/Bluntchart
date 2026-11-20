import type { Metadata } from "next";
import BlackFridayClient from "./BlackFridayClient";

const URL = "https://bluntchart.com/black-friday";

export const metadata: Metadata = {
  title: "Black Friday Sale — Up to 40% Off Birth Chart Readings | BluntChart",
  description:
    "Black Friday at BluntChart: Get the Know Your Stars bundle (birth chart + compatibility reading) at 40% off. Sale runs Nov 27 – Dec 3, 2026.",
  keywords: [
    "black friday astrology sale",
    "birth chart reading sale",
    "astrology black friday deal",
    "natal chart reading discount",
    "bluntchart black friday",
    "astrology gift",
  ],
  openGraph: {
    title: "Black Friday Sale — Up to 40% Off | BluntChart",
    description:
      "Know Your Stars bundle: birth chart + compatibility reading at 40% off. Plus free tarot reading with any purchase Nov 30 – Dec 3.",
    url: URL,
    siteName: "BluntChart",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "BluntChart Black Friday Sale",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Black Friday Sale — Up to 40% Off | BluntChart",
    description:
      "Know Your Stars bundle at 40% off. Free tarot reading with any purchase Nov 30 – Dec 3.",
    images: ["/og-image.png"],
  },
  alternates: { canonical: URL },
};

export default function BlackFridayPage() {
  return <BlackFridayClient />;
}
