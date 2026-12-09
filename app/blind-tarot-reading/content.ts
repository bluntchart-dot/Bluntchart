/**
 * Content for /blind-tarot-reading.
 *
 * Kept separate from the components so copy, price and FAQ have one source
 * of truth (page metadata, JSON-LD and the visible page all read from here).
 */
import { getProduct } from "@/lib/products";

export const PAGE_URL = "https://bluntchart.com/blind-tarot-reading";
export const HERO_IMAGE = "/blind-tarot-reading-hero.png";

/** Year-End sale price (YEAREND50 is applied automatically at Gumroad checkout). */
export const PRICE = getProduct("blind-reading").priceDollars;
/** Gumroad list price before the 50% Year-End discount. */
export const LIST_PRICE = "7";
export const SALE_LABEL = "50% off · Year-End Sale";

export const SAMPLE_READING_URL = "/my-reading?token=mock-blind";

/* ── Card copy ─────────────────────────────────────────────────────
   Every card in the deck gets a mood (drives the sound + the reader's
   reaction) and one blunt line. Free cards are always shown upright. */

export type Mood = "light" | "heavy" | "mixed";

export interface CardCopy {
  readonly id: string;
  readonly name: string;
  readonly mood: Mood;
  readonly line: string;
}

const C = (id: string, name: string, mood: Mood, line: string): CardCopy => ({ id, name, mood, line });

export const CARDS: readonly CardCopy[] = [
  // Major Arcana
  C("major-0", "The Fool", "light", "Ooh, you're about to jump into something with zero plan, huh? Half of you is scared. The other half already said yes."),
  C("major-1", "The Magician", "light", "Okay, you literally have everything you need for that thing you keep putting off. The only missing piece is you saying \"let's go.\""),
  C("major-2", "The High Priestess", "mixed", "You already know the answer, don't you? You've known for a while. You're just waiting for someone to say it's okay to trust your gut. It is."),
  C("major-3", "The Empress", "light", "Something you've been quietly looking after is finally starting to bloom. You've been way more patient than anyone gave you credit for."),
  C("major-4", "The Emperor", "mixed", "Someone's holding on a little too tight here. Could be them, could be you. Control feels safe, but babe, it's not the same thing."),
  C("major-5", "The Hierophant", "mixed", "You're following a rule you never actually signed up for. Quick question: whose voice is that in your head?"),
  C("major-6", "The Lovers", "light", "Ooh. There's a choice in front of you, and it's really about what you value. And yes, there's a person tangled up in it."),
  C("major-7", "The Chariot", "light", "You're being pulled two ways and somehow still moving forward. Imagine how fast you'd go if you just picked one."),
  C("major-8", "Strength", "light", "You've handled something really hard way more gently than anyone noticed. That softness? That's the strong part."),
  C("major-9", "The Hermit", "mixed", "You've been pulling away from people lately, right? Not because you're sad. You just needed some quiet to hear yourself think."),
  C("major-10", "Wheel of Fortune", "light", "Something's shifting. You can feel the timing changing, and no, you're not imagining it."),
  C("major-11", "Justice", "mixed", "Something's being weighed up right now. What you did, what was done to you. The truth is about to come out, fair and square."),
  C("major-12", "The Hanged Man", "heavy", "You're stuck in a pause you didn't ask for, and it's driving you a little crazy. But it's showing you something you'd totally miss if you were rushing."),
  C("major-13", "Death", "heavy", "Don't panic, it's not literal. Something's ending, or needs to. And you're grieving it like it's real, which honestly makes sense."),
  C("major-14", "Temperance", "light", "You're finally finding your middle ground after a long run of all-or-nothing. Go slow with it. It's working."),
  C("major-15", "The Devil", "heavy", "There's something you keep going back to that you know isn't great for you. A habit, a person, a pattern. Real talk: that chain is looser than it feels."),
  C("major-16", "The Tower", "heavy", "Oof. Something fell apart, or it's about to. I know it's scary. But whatever it knocked down was never as solid as it looked."),
  C("major-17", "The Star", "light", "After the stretch you've had? You're allowed to hope again. This card is basically one big exhale."),
  C("major-18", "The Moon", "heavy", "Something here isn't what it seems, and your gut's been trying to tell you. You're not being paranoid. You're picking up on it."),
  C("major-19", "The Sun", "light", "Okay, this is the good one! Something in your life is about to feel easy and warm again. You've earned this."),
  C("major-20", "Judgement", "mixed", "This one's a wake-up call. It's asking you to get honest about who you've become, and what you're done pretending about."),
  C("major-21", "The World", "light", "A chapter's closing and you actually did it. Let yourself feel proud for a sec before you jump into the next thing."),

  // Wands: drive, ambition, desire
  C("wands-1", "Ace of Wands", "light", "Ooh, a spark. A new idea, a new want, a new pull. It's real, and it's yours if you go for it."),
  C("wands-2", "Two of Wands", "mixed", "You can see a bigger life from where you're standing. You're just still holding on to the smaller one, aren't you?"),
  C("wands-3", "Three of Wands", "light", "Something you started a while back is about to come back around to you. Keep an eye out."),
  C("wands-4", "Four of Wands", "light", "There's something to celebrate coming up, closer than you think. That feeling of finally landing somewhere? That."),
  C("wands-5", "Five of Wands", "heavy", "Ugh, so much noise around you. Too many opinions, too many egos. No wonder you're tired of fighting for your space."),
  C("wands-6", "Six of Wands", "light", "Someone's about to notice what you did and say it out loud. Let yourself enjoy that one."),
  C("wands-7", "Seven of Wands", "mixed", "You're standing your ground on something. A choice, a boundary, your spot. And honestly? You're right to."),
  C("wands-8", "Eight of Wands", "light", "Things are about to move fast. Texts, news, plans. Keep your phone close."),
  C("wands-9", "Nine of Wands", "heavy", "You're exhausted but still on guard, aren't you? Scared there's always going to be one more thing."),
  C("wands-10", "Ten of Wands", "heavy", "You're carrying way more than your share right now. And some of it was never yours to carry."),
  C("wands-page", "Page of Wands", "light", "Something exciting is on its way. A message, an invite, an idea. Say yes before you overthink it."),
  C("wands-knight", "Knight of Wands", "mixed", "There's someone fun and a little impulsive around you, or about to be. Exciting? Yes. Reliable? Ehh."),
  C("wands-queen", "Queen of Wands", "light", "You're kind of magnetic right now. People notice you way more than you think."),
  C("wands-king", "King of Wands", "light", "You're being asked to lead. Not someday. Like, now."),

  // Cups: the heart
  C("cups-1", "Ace of Cups", "light", "Your heart's opening up again. New feelings, new connection, and you're a little scared of how good it could get."),
  C("cups-2", "Two of Cups", "light", "Ooh, a real connection. Mutual, not one-sided. This one actually sees you back."),
  C("cups-3", "Three of Cups", "light", "This is your people card. Friends, celebrations, being with the ones who actually show up for you."),
  C("cups-4", "Four of Cups", "mixed", "You're kind of bored with what's in front of you, and you're missing what's being offered right next to you."),
  C("cups-5", "Five of Cups", "heavy", "You're still looking at what you lost. I get it. But something's still standing right behind you, and you haven't turned around to see it."),
  C("cups-6", "Six of Cups", "mixed", "Someone or something from your past has been on your mind more than you'd admit, hasn't it?"),
  C("cups-7", "Seven of Cups", "mixed", "So many options, and some of them are daydreams. Not everything shiny is real, babe."),
  C("cups-8", "Eight of Cups", "heavy", "You're walking away from something that looks fine on paper. It just stopped filling you up a while ago."),
  C("cups-9", "Nine of Cups", "light", "This is the wish card! Something you've really wanted is closer than you think."),
  C("cups-10", "Ten of Cups", "light", "The happy-ending card. Home, love, the life you quietly picture when no one's looking."),
  C("cups-page", "Page of Cups", "light", "A sweet little surprise in your love life. A text, a feeling, a crush you didn't see coming."),
  C("cups-knight", "Knight of Cups", "light", "Someone's heading your way with feelings. Romantic, sincere, maybe a tiny bit dramatic."),
  C("cups-queen", "Queen of Cups", "mixed", "You feel everything so deeply. Lately you've been feeling it for everyone except yourself."),
  C("cups-king", "King of Cups", "mixed", "You're keeping your feelings super under control. Someone close is quietly wondering what's really going on with you."),

  // Swords: the head
  C("swords-1", "Ace of Swords", "light", "Clarity, finally. A truth cuts through all the noise, and you can't unsee it now."),
  C("swords-2", "Two of Swords", "heavy", "You're avoiding a decision. Like, blindfolded on purpose. But not choosing is still a choice."),
  C("swords-3", "Three of Swords", "heavy", "Oof. Heartbreak. Something someone said or did really cut deep. You're not over it, and that's okay. You don't have to be yet."),
  C("swords-4", "Four of Swords", "mixed", "You need rest. Like, real rest. Your mind's been running a marathon it never signed up for."),
  C("swords-5", "Five of Swords", "heavy", "Someone won the argument but lost something bigger. Maybe it was you. Maybe it was them."),
  C("swords-6", "Six of Swords", "mixed", "You're slowly leaving the rough patch behind. Quietly, but you're definitely moving on."),
  C("swords-7", "Seven of Swords", "heavy", "Hmm. Someone's not being totally honest. Either something's going on behind your back, or you're the one sneaking around."),
  C("swords-8", "Eight of Swords", "heavy", "You feel stuck, don't you? Look a little closer. The ropes are loose, and the way out is right there."),
  C("swords-9", "Nine of Swords", "heavy", "The 3am card. Overthinking, replaying everything in the dark. I promise it's way louder in your head than in real life."),
  C("swords-10", "Ten of Swords", "heavy", "Okay, this is rock bottom. But here's the thing: the worst is either happening now or already behind you. It only goes up from here."),
  C("swords-page", "Page of Swords", "mixed", "Someone's watching and listening really closely. Or maybe you're the one doing the investigating."),
  C("swords-knight", "Knight of Swords", "mixed", "Things are moving fast and someone's charging ahead without thinking. Careful, words could fly."),
  C("swords-queen", "Queen of Swords", "mixed", "You can see straight through people now. You've been hurt enough to stop accepting excuses. Good."),
  C("swords-king", "King of Swords", "mixed", "Okay, time to make the call with your head, not your hopes. You already know which way the facts are pointing."),

  // Pentacles: money and work
  C("pentacles-1", "Ace of Pentacles", "light", "Ooh, a real money or work opportunity is landing. Something solid you can actually hold on to."),
  C("pentacles-2", "Two of Pentacles", "mixed", "You're juggling so much right now. Bills, plans, people. You're managing, but just barely, huh?"),
  C("pentacles-3", "Three of Pentacles", "light", "Your work is getting noticed. And a team-up that actually works is on the way."),
  C("pentacles-4", "Four of Pentacles", "mixed", "You're holding on really tight. To money, to control, to a feeling. Fear's been doing the driving."),
  C("pentacles-5", "Five of Pentacles", "heavy", "You've been feeling left out in the cold lately. Money stress, or just not feeling welcome. Help is closer than it looks."),
  C("pentacles-6", "Six of Pentacles", "light", "A fair trade. Either help is coming your way, or you're the one giving it."),
  C("pentacles-7", "Seven of Pentacles", "mixed", "You've been putting in the work for a while, and you're getting impatient for proof it was worth it."),
  C("pentacles-8", "Eight of Pentacles", "light", "Head down, getting better at something. All that grinding is quietly paying off."),
  C("pentacles-9", "Nine of Pentacles", "light", "You built something all on your own. A little comfort you paid for yourself. Be proud of that."),
  C("pentacles-10", "Ten of Pentacles", "light", "Long-term security. Something lasting is being built, for you and the people you love."),
  C("pentacles-page", "Page of Pentacles", "light", "A new skill, a new plan, a fresh start with money. Small, but real."),
  C("pentacles-knight", "Knight of Pentacles", "mixed", "Slow and steady. Yeah, it's a little boring. It's also exactly what's working."),
  C("pentacles-queen", "Queen of Pentacles", "light", "You're the one everybody leans on, and you make it look easy. We both know it isn't."),
  C("pentacles-king", "King of Pentacles", "light", "Stability. You're closer to the life you wanted than you were a year ago. Seriously."),
];

export const REACTION: Record<Mood, string> = {
  heavy: "Oh God…",
  light: "Wow.",
  mixed: "Ooh…",
};

export const POSITIONS = [
  { key: "past", label: "What's behind you" },
  { key: "present", label: "What's happening now" },
  { key: "future", label: "What's coming" },
] as const;

/** The line under each revealed card that keeps the loop open toward card three. */
export const CLIFFHANGER: Record<"past" | "present", Record<Mood, string>> = {
  past: {
    heavy: "Yeah… this one's still sitting with you. And honestly? It's tied to what's coming next.",
    light: "And that good stuff didn't just end. It's still quietly feeding something ahead of you.",
    mixed: "You probably think this chapter's closed. Your next card might disagree.",
  },
  present: {
    heavy: "So that's where you're at right now. Card three shows where it goes if nothing changes.",
    light: "Okay, this is the good part. Card three tells you if it sticks around.",
    mixed: "This is the bit you're still going back and forth on. Card three? It's already made up its mind.",
  },
};

/** How each focus chip reads inside a sentence ("…with ___ on your mind"). */
export const INTENTION_PHRASE: Record<string, string> = {
  "Love": "love",
  "Someone specific": "a certain someone",
  "Work & money": "work and money",
  "Me, honestly": "yourself",
  "Can't name it": "that thing you can't quite name",
};

/** Optional, unspoken focus: the reading stays blind, but holding a thought makes people lean in. */
export const INTENTIONS = [
  "Love",
  "Someone specific",
  "Work & money",
  "Me, honestly",
  "Can't name it",
] as const;

/* ── Search-led questions: what people quietly want a blind reading to answer ── */

export const CURIOSITY_QUESTIONS = [
  { q: "What do I need to know right now?", a: "The most common question behind a blind reading. Nobody steers the cards, so whatever is loudest in your life tends to surface first." },
  { q: "Why do I feel so stuck?", a: "Stuck usually shows up in the Present card as a pause, a refusal to choose, or carrying too much. The reading names which one it is." },
  { q: "What's coming for me in the next few months?", a: "That's the third card's whole job: where things are heading if you stay on the path you're on now." },
  { q: "Is the thing I'm worried about going to happen?", a: "You don't say what it is. If it matters, it usually turns up anyway, and the reading tells you how much weight it really deserves." },
  { q: "Should I let go of something, or someone?", a: "Endings cards like Death, the Eight of Cups or the Tower in the Past or Present position speak to exactly this." },
  { q: "What am I not seeing?", a: "Blind readings are good at blind spots, because you can't steer the cards toward the answer you're hoping for." },
] as const;

/* ── FAQ (also emitted as FAQPage JSON-LD) ── */

export const FAQ: readonly { q: string; a: string }[] = [
  {
    q: "What is a blind tarot reading?",
    a: "A blind tarot reading is a reading where you don't ask a question or share any background. Cards are pulled for you with no input, and the reading tells you what they show about your past, present and what's coming next. People choose it when they want to hear what they need to know, not what they asked to hear.",
  },
  {
    q: "Do I need to ask a question for a tarot reading?",
    a: "No. A question narrows a reading, but it isn't required. A no-question (blind or general) reading looks at your life as a whole and tends to surface whatever is weighing on you most, including things you might not have thought to ask about.",
  },
  {
    q: "What's in the BluntChart blind tarot reading?",
    a: `A full three-card Past, Present, Future spread from the Rider-Waite-Smith deck, reversals included. Each card is read in depth, then you get the story the three cards tell together and one blunt piece of advice. It's delivered as a private reading link plus a PDF, for $${PRICE} during the Year-End Sale (usually $${LIST_PRICE}).`,
  },
  {
    q: "Are the two free cards on this page my real reading?",
    a: "They're a free preview pull from the same deck, so you can feel how a blind reading lands. Your paid reading pulls a complete three-card spread for you by name and reads all three cards in full, including the card that tells you what's coming.",
  },
  {
    q: "Is a blind tarot reading accurate?",
    a: "Tarot isn't a scientific prediction tool, and nobody honest will promise you it is. What a good blind reading does well is reflection: because you give no hints, you can't steer it, so when it lands on something real it's hard to dismiss. Treat it as a mirror for your decisions, not a verdict.",
  },
  {
    q: "What does it mean if I pull Death or The Tower?",
    a: "Neither card predicts a literal death or disaster. Death almost always means an ending or a change that's already underway. The Tower means a sudden shake-up of something that wasn't as stable as it looked. In a reading they're usually about clearing space, not about loss for its own sake.",
  },
  {
    q: "Can a blind reading tell me if someone is thinking about me?",
    a: "Tarot can't read another person's mind. What a blind reading can show is the shape of the connection from your side: what you're holding on to, what's unresolved, and where it's heading if nothing changes. If a person is on your mind, they usually show up in the cards anyway.",
  },
  {
    q: "What do I need to give you to get my reading?",
    a: "Just your first name and an email to send it to. No question, no birth details, no backstory. That's the point of a blind reading.",
  },
  {
    q: "How is it delivered, and how fast?",
    a: "Checkout is secure and takes under a minute. Your reading is usually ready within a few minutes: you get a private link by email, and you can download it as a PDF.",
  },
  {
    q: "What's the difference between a blind reading and a pick-a-card reading?",
    a: "A pick-a-card reading is a general message written for everyone who picks the same pile, usually on YouTube or TikTok. A blind reading is pulled and written for you by name. Both skip the question; only one is actually about you.",
  },
];
