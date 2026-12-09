import type { Metadata } from "next";
import Image from "next/image";
import BlindReadingHero from "./BlindReadingHero";
import CtaLink from "./CtaLink";
import {
  CURIOSITY_QUESTIONS, FAQ, HERO_IMAGE, LIST_PRICE, PAGE_URL, PRICE, SALE_LABEL, SAMPLE_READING_URL,
} from "./content";
import s from "./blind.module.css";

const TITLE = "Blind Tarot Reading: Flip 2 Free Cards, Unlock the 3rd | BluntChart";
const DESCRIPTION = `A blind tarot reading needs no question. Flip two free cards from a real Rider-Waite deck, then unlock your third card and a full Past, Present, Future reading for $${PRICE}.`;
const OG_ALT = "Blindfolded tarot reader at a candlelit table: a blind tarot reading from BluntChart";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "blind tarot reading",
    "blind reading",
    "blind psychic reading",
    "no question tarot reading",
    "general tarot reading",
    "what do I need to know right now tarot",
    "pick a card reading",
    "past present future tarot reading",
    "tarot reading for me now",
    "what does the future hold for me tarot",
    "tarot reading online",
    "3 card tarot reading",
  ],
  openGraph: {
    title: "Don't tell her anything. Just flip the cards. | Blind Tarot Reading",
    description: "Two cards are free. The third one knows what's coming. A blind tarot reading with no question, no birth details and no sugarcoating.",
    url: PAGE_URL,
    siteName: "BluntChart",
    type: "website",
    images: [{ url: HERO_IMAGE, width: 1536, height: 1024, alt: OG_ALT }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blind Tarot Reading: two cards free, the third knows what's coming",
    description: "No question. No backstory. Flip two free cards and unlock the third.",
    images: [HERO_IMAGE],
  },
  alternates: { canonical: PAGE_URL },
};

const productJsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Blind Tarot Reading",
  description:
    "A personalized blind tarot reading: no question or birth details needed. A three-card Past, Present, Future spread from the Rider-Waite-Smith deck, with each card read in depth, the story the cards tell together and one blunt piece of advice. Delivered as a private reading link and PDF.",
  image: `https://bluntchart.com${HERO_IMAGE}`,
  brand: { "@type": "Brand", name: "BluntChart" },
  category: "Tarot Reading",
  offers: {
    "@type": "Offer",
    price: PRICE,
    priceValidUntil: "2026-12-31",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    url: PAGE_URL,
    shippingDetails: {
      "@type": "OfferShippingDetails",
      shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "USD" },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 1, unitCode: "d" },
        transitTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 0, unitCode: "d" },
      },
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "US" },
    },
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      applicableCountry: "US",
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: 30,
      returnMethod: "https://schema.org/ReturnByMail",
      returnFees: "https://schema.org/FreeReturn",
      returnPolicyUrl: "https://bluntchart.com/refunds",
    },
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://bluntchart.com" },
    { "@type": "ListItem", position: 2, name: "Blind Tarot Reading", item: PAGE_URL },
  ],
};

const webPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: TITLE,
  url: PAGE_URL,
  description: DESCRIPTION,
  dateModified: "2026-12-03",
  publisher: { "@type": "Organization", name: "BluntChart", url: "https://bluntchart.com" },
  speakable: { "@type": "SpeakableSpecification", cssSelector: ["#what-is-a-blind-tarot-reading .bt-answer"] },
};

const FEARED_CARDS = [
  { id: "major-13", name: "Death", truth: "Not a literal death. An ending that's already happening, or needs to: a habit, a phase, a version of you." },
  { id: "major-16", name: "The Tower", truth: "A sudden shake-up of something that only looked stable. Painful, then clarifying." },
  { id: "major-15", name: "The Devil", truth: "Not evil. A pattern, person or habit you keep returning to, and the chain is looser than it feels." },
  { id: "swords-3", name: "Three of Swords", truth: "Heartbreak or a hurtful truth. It names the wound so you can stop pretending it isn't there." },
];

export default function BlindTarotReadingPage() {
  return (
    <main className={s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }} />

      <BlindReadingHero />

      {/* ── Definition: the snippet answer engines lift ── */}
      <section className={s.section} id="what-is-a-blind-tarot-reading" aria-labelledby="what-h">
        <h2 id="what-h" className={s.h2}>What is a blind tarot reading?</h2>
        <p className={`${s.answer} bt-answer`}>
          A <strong>blind tarot reading</strong>{" "}is a tarot reading where you ask no question and share no background.
          The cards are pulled for you with zero input, then read as a Past, Present and Future story.
          Because you can&apos;t steer it, it tends to surface what you <em>need</em> to hear, not what you asked to hear.
        </p>
        <p className={s.byline}>
          Written by the <a href="/founder">BluntChart team</a> · Updated December 2026
        </p>
      </section>

      {/* ── Curiosity questions (search-led) ── */}
      <section className={s.section} aria-labelledby="q-h">
        <h2 id="q-h" className={s.h2}>The questions people bring to a blind reading (without saying them)</h2>
        <p className={s.lede}>You don&apos;t type your question. You just hold it. These are the ones we see most:</p>
        <div className={s.qGrid}>
          {CURIOSITY_QUESTIONS.map((item) => (
            <div key={item.q} className={s.qCard}>
              <h3 className={s.qTitle}>{item.q}</h3>
              <p className={s.qText}>{item.a}</p>
              <a href="#cards" className={s.qLink}>Hold this one in mind and flip →</a>
            </div>
          ))}
        </div>
      </section>

      {/* ── What you get: sample preview ── */}
      <section className={s.section} aria-labelledby="inside-h">
        <h2 id="inside-h" className={s.h2}>What&apos;s inside your full reading</h2>
        <div className={s.insideGrid}>
          <div className={s.doc} aria-label="Excerpt from a sample blind tarot reading">
            <p className={s.docKicker}>Sample · Blind Reading for Maya</p>
            <div className={s.docCards}>
              <figure><Image src="/tarot/major-16.png" alt="The Tower" width={70} height={122} /><figcaption>Past</figcaption></figure>
              <figure><Image src="/tarot/cups-queen.png" alt="Queen of Cups, reversed" width={70} height={122} className={s.reversed} /><figcaption>Present</figcaption></figure>
              <figure><Image src="/tarot/wands-1.png" alt="Ace of Wands" width={70} height={122} /><figcaption>Future</figcaption></figure>
            </div>
            <h3 className={s.docH}>The Tower · Past</h3>
            <p className={s.docP}>
              Something already fell apart. You know exactly what I&apos;m talking about: that thing from the last year or so
              that felt like the floor disappeared beneath you. The Tower doesn&apos;t show up in the past position to remind you of pain.
              It shows up to say: that destruction was necessary.
            </p>
            <p className={`${s.docP} ${s.docBlur}`} aria-hidden="true">
              Here&apos;s what the cards won&apos;t sugarcoat: you&apos;re still flinching. The collapse is behind you but your body
              hasn&apos;t gotten the memo. You&apos;re still bracing for impact in situations that aren&apos;t dangerous anymore.
            </p>
            <CtaLink href={SAMPLE_READING_URL} location="sample_doc" className={s.docLink} newTab>
              Read the whole sample reading →
            </CtaLink>
          </div>
          <ul className={s.getList}>
            <li><strong>Three cards, pulled blind for you by name.</strong> Past, Present and the card that says what&apos;s coming. Reversals included.</li>
            <li><strong>Each card read in depth</strong>, about your life, not a textbook definition.</li>
            <li><strong>The story they tell together.</strong> How the past card is still shaping the present, and where it&apos;s heading.</li>
            <li><strong>One blunt piece of advice.</strong> The thing to actually do next.</li>
            <li><strong>Yours to keep:</strong> a private reading link plus a PDF, sent to your email.</li>
            <li><strong>No question, no birth details.</strong> Just your first name and email.</li>
          </ul>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className={s.section} aria-labelledby="how-h">
        <h2 id="how-h" className={s.h2}>How it works</h2>
        <ol className={s.steps}>
          <li><span className={s.stepN}>1</span><h3>Flip your two free cards</h3><p>Right here, no sign-up. See how a blind reading lands.</p></li>
          <li><span className={s.stepN}>2</span><h3>Unlock the third</h3><p>Secure checkout for ${PRICE} (50% off, usually ${LIST_PRICE}). Just your first name and email.</p></li>
          <li><span className={s.stepN}>3</span><h3>Read it all</h3><p>Your full reading is ready in minutes: a private link by email, plus a PDF to keep.</p></li>
        </ol>
      </section>

      {/* ── Comparison table (GEO/AEO friendly) ── */}
      <section className={s.section} aria-labelledby="vs-h">
        <h2 id="vs-h" className={s.h2}>Blind reading vs. question reading vs. pick-a-card</h2>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr><th scope="col"></th><th scope="col">Blind reading</th><th scope="col">Question reading</th><th scope="col">Pick-a-card video</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">You ask a question</th><td>No</td><td>Yes</td><td>No</td></tr>
              <tr><th scope="row">Written for you by name</th><td>Yes</td><td>Yes</td><td>No, same message for everyone</td></tr>
              <tr><th scope="row">Can you steer the answer?</th><td>No, that&apos;s the point</td><td>Often, through how you phrase it</td><td>No</td></tr>
              <tr><th scope="row">Best for</th><td>&quot;What do I need to know right now?&quot;</td><td>One specific decision</td><td>Entertainment</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Feared cards ── */}
      <section className={s.section} aria-labelledby="fear-h">
        <h2 id="fear-h" className={s.h2}>Pulled a scary card? Here&apos;s what it actually means</h2>
        <div className={s.fearGrid}>
          {FEARED_CARDS.map((c) => (
            <div key={c.id} className={s.fearCard}>
              <Image src={`/tarot/${c.id}.png`} alt={`${c.name} tarot card`} width={64} height={111} />
              <div>
                <h3 className={s.fearName}>{c.name}</h3>
                <p className={s.fearText}>{c.truth}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className={s.section} aria-labelledby="faq-h">
        <h2 id="faq-h" className={s.h2}>Blind tarot reading FAQ</h2>
        <div className={s.faq}>
          {FAQ.map((f) => (
            <details key={f.q} className={s.faqItem}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className={s.final} aria-labelledby="final-h">
        <div className={s.finalCard} aria-hidden="true">
          <span className={s.finalLock}>🔒</span>
        </div>
        <h2 id="final-h" className={s.finalH}>The third card is still face-down.</h2>
        <p className={s.finalP}>It&apos;s the one that tells you what&apos;s coming. Turn it over.</p>
        <p className={s.priceRow}>
          <span className={s.saleTag}>{SALE_LABEL}</span>
          <span className={s.priceOld}>${LIST_PRICE}</span>
          <span className={s.priceNow}>${PRICE}</span>
        </p>
        <CtaLink href="#unlock" location="final" className={s.ctaBig} checkout>
          Reveal my third card · ${PRICE}
        </CtaLink>
        <p className={s.micro}>Secure checkout via Gumroad · 50% off already applied · ready in minutes</p>
        <a href="#cards" className={s.sampleLink}>Haven&apos;t flipped your free cards yet? ↑</a>
      </section>
    </main>
  );
}
