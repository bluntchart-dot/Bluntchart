import type { MetadataRoute } from "next";

const BASE_URL = "https://bluntchart.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date().toISOString();

  return [
    // ── Homepage ──
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },

    // ── Paid products ──
    {
      url: `${BASE_URL}/in-depth-birth-chart`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/compatibility-reading`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/blind-tarot-reading`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },

    // ── Free tool pages ──
    {
      url: `${BASE_URL}/free-birth-chart`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/natal-chart`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/big-three-calculator`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/moon-sign-calculator`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/rising-sign-calculator`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },

    // ── Zodiac hub + only Aries is live ──
    // ── Zodiac Pages ──
{
  url: `${BASE_URL}/zodiac-signs`,
  lastModified: now,
  changeFrequency: "weekly",
  priority: 0.85,
},

{
  url: `${BASE_URL}/zodiac-signs/aries`,
  lastModified: now,
  changeFrequency: "monthly",
  priority: 0.8,
},
{
  url: `${BASE_URL}/zodiac-signs/taurus`,
  lastModified: now,
  changeFrequency: "monthly",
  priority: 0.8,
},
{
  url: `${BASE_URL}/zodiac-signs/gemini`,
  lastModified: now,
  changeFrequency: "monthly",
  priority: 0.8,
},
{
  url: `${BASE_URL}/zodiac-signs/cancer`,
  lastModified: now,
  changeFrequency: "monthly",
  priority: 0.8,
},
{
  url: `${BASE_URL}/zodiac-signs/leo`,
  lastModified: now,
  changeFrequency: "monthly",
  priority: 0.8,
},
{
  url: `${BASE_URL}/zodiac-signs/virgo`,
  lastModified: now,
  changeFrequency: "monthly",
  priority: 0.8,
},
{
  url: `${BASE_URL}/zodiac-signs/libra`,
  lastModified: now,
  changeFrequency: "monthly",
  priority: 0.8,
},
{
  url: `${BASE_URL}/zodiac-signs/scorpio`,
  lastModified: now,
  changeFrequency: "monthly",
  priority: 0.8,
},
{
  url: `${BASE_URL}/zodiac-signs/sagittarius`,
  lastModified: now,
  changeFrequency: "monthly",
  priority: 0.8,
},
{
  url: `${BASE_URL}/zodiac-signs/capricorn`,
  lastModified: now,
  changeFrequency: "monthly",
  priority: 0.8,
},
{
  url: `${BASE_URL}/zodiac-signs/aquarius`,
  lastModified: now,
  changeFrequency: "monthly",
  priority: 0.8,
},
{
  url: `${BASE_URL}/zodiac-signs/pisces`,
  lastModified: now,
  changeFrequency: "monthly",
  priority: 0.8,
},
    // ── Sun Sign Pages ──
    ...["aries","taurus","gemini","cancer","leo","virgo","libra","scorpio","sagittarius","capricorn","aquarius","pisces"].map(sign => ({
      url: `${BASE_URL}/sun-in-${sign}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),

    // ── Learn / Editorial ──
    {
      url: `${BASE_URL}/free-birth-chart-readings`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/is-mercury-retrograde`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/mercury-retrograde-2026`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/mercury-retrograde-in-cancer-2026`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${BASE_URL}/mercury-retrograde-in-scorpio-2026`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${BASE_URL}/venus-retrograde-2026`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/saturn-return-calculator`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    // ── Astrology data hub + statistics reports ──
    {
      url: `${BASE_URL}/astrology-data`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/astrology-data/astrology-statistics`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/astrology-data/birth-chart-statistics`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/astrology-data/zodiac-sign-statistics`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/astrology-data/saturn-return-statistics`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/astrology-data/astrology-app-statistics`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    // ── Patterns cluster (/why-*) ──
    {
      url: `${BASE_URL}/why-you-attract-the-wrong-person`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/why-do-i-push-people-away`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/why-do-i-self-sabotage`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/why-am-i-so-hard-on-myself`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },

    // ── Alternatives cluster ──
    {
      url: `${BASE_URL}/astrology-app-alternatives`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/co-star-alternative`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/the-pattern-alternative`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/chani-alternative`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/sanctuary-alternative`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/nebula-alternative`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },

    // ── Future Love Letter ──
    {
      url: `${BASE_URL}/future-love-letter`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },

    // ── Quizzes / calculators ──
    {
      url: `${BASE_URL}/relationship-red-flags-birth-chart`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/career-strength-birth-chart`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/love-language-birth-chart`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/how-toxic-are-you-quiz`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },

    // ── Reviews ──
    {
      url: `${BASE_URL}/reviews`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/reviews/love-letter`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.65,
    },

    // ── About ──
    {
      url: `${BASE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/founder`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.65,
    },

    // ── Legal ──
    {
      url: `${BASE_URL}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${BASE_URL}/refunds`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}