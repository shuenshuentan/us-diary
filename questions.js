// One question per day, rotating. Add, remove or reorder freely.
export const QUESTIONS = [
  "What's one small thing I did recently that made you smile?",
  "If we could teleport anywhere for dinner tonight, where would we go?",
  "What's a memory of us you replay in your head the most?",
  "What's something you're looking forward to this month?",
  "Which song would be the soundtrack of our relationship right now?",
  "What's one thing you'd like us to try together this year?",
  "When did you first realise you really liked me?",
  "What made today feel good, even a little bit?",
  "What's a habit of mine you secretly find cute?",
  "If we had a completely free Saturday, how would you spend it?",
  "What's something you've learned from me?",
  "Describe our perfect lazy morning.",
  "What's a dream you haven't told many people about?",
  "What's the best meal we've ever had together?",
  "What do you need more of from me this week?",
  "Which trip of ours would you relive tomorrow?",
  "What's a tiny tradition you'd like us to start?",
  "What's something that's been on your mind lately?",
  "What would our ideal home look like in ten years?",
  "What's the funniest thing that's happened to us?",
  "What's one word that describes us right now, and why?",
  "What's something you're proud of yourself for lately?",
  "If we wrote a book about us, what would the title be?",
  "What's a small thing that makes you feel loved?",
  "Which friend of ours would you trust with a secret, and why?",
  "What's a place you want to show me that I haven't seen?",
  "What did you want to be when you were little?",
  "What's one thing that stressed you out this week?",
  "What's your favourite photo of us, and what was happening?",
  "If we got a pet together, what would we name it?",
  "What's a compliment you'd like to hear more often?",
  "What's one thing you'd like to get better at together?",
  "What's your earliest happy memory?",
  "Which season feels most like 'us'?",
  "What's a movie or show you want us to watch together?",
  "How do you like to be comforted when you're sad?",
  "What's something I do that you'd never want me to stop?",
  "What's a goal you want my help with?",
  "Describe me in three emojis.",
  "What's a date idea we haven't done yet?",
  "What's one thing you're grateful for today?",
  "What's a fear you've overcome?",
  "Where do you see us a year from today?",
  "What's the best gift you've ever received?",
  "What's a random fact about you I might not know?",
  "What's a moment you felt really proud of me?",
  "What would your perfect birthday look like?",
  "What's one thing we argue about that's actually kind of funny?",
  "Which smell instantly reminds you of me?",
  "What's a skill you'd love to learn this year?",
  "What does home mean to you?",
  "What's a question you've always wanted to ask me?",
  "What's your love language this week?",
  "What's the bravest thing you've done?",
  "If today had a colour, what would it be?",
  "What's a small adventure we could have this weekend?",
  "What's something you wish more people knew about you?",
  "What's your favourite way we spend evenings together?",
  "What's one thing you'd tell your younger self?",
  "Write me a tiny love note, one sentence only.",
];

// Same question for both of you on the same local day.
export function dateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function questionFor(key) {
  const [y, m, d] = key.split('-').map(Number);
  const dayNumber = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  return QUESTIONS[dayNumber % QUESTIONS.length];
}
