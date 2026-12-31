/**
 * ============================================================
 *  CUSTOMIZE EVERYTHING RIGHT HERE!
 *  Edit the names, jokes, speech bubbles, and letter below.
 *  You can use {friendName} and {senderName} anywhere and
 *  they will automatically be replaced!
 * ============================================================
 */
window.NEW_YEAR_CONFIG = {
  // Browser tab title
  pageTitle: "Happy New Year 2027, Rin! 🫧✨",

  // Replace with your friend's name or nickname
  friendName: "Rin",

  // Replace with your name / sign-off nickname
  senderName: "Your goated online friend",

  yearFrom: "2026",
  yearTo: "2027",

  // Opening screen prompts
  openingPrompt: "Tap the 3 lanterns to let go of 2026 ✨",
  openingHint: "psst—you can tap Cinnamoroll, Chiikawa, Hachiware & Usagi too",

  // The 3 floating glowing wish lanterns
  wishLanterns: [
    {
      label: "Bye 2026",
      toast: "We somehow made it through 2026 together 🫧",
    },
    {
      label: "Good Luck",
      toast: "Hoping 2027 treats you way better ✨",
    },
    {
      label: "More Fun",
      toast: "Here's to sending way too many TikToks & dumb laughs in 2027 🎆",
    },
  ],

  // Playful fake-out modal before the countdown
  fakeout: {
    title: "Wait… are you actually ready for 2027, {friendName}?",
    subtitle: "Be honest. You can't stay stuck in 2026 forever.",
    yesText: "Yeah, let's go! 🚀",
    noStages: [
      "nah i'm scared",
      "hey don't click that",
      "too slow 💨",
      "you can't avoid 2027",
      "just press yes, Rin 😭",
      "okay fine, YES ✨",
    ],
  },

  // Fireworks phase text
  fireworksHeadline: "Happy New Year 2027, {friendName}!",
  fireworksSubtext: "Tap anywhere in the sky to set off fireworks ✨",
  chaosButtonText: "⚡ CHAOS MODE",
  openLetterButtonText: "💌 Open your letter",
  reopenLetterButtonText: "💌 Letter",

  // Random funny banners flashed when CHAOS MODE is clicked
  chaosBanners: [
    "OKAY THAT'S A LOT OF FIREWORKS 💥",
    "HAPPY 2027!! 🎉",
    "LOUDER!! 🎆",
    "STOP PRESSING IT (jk keep going) 🫧",
    "WE'RE NOT SLEEPING TONIGHT ✨",
  ],

  // Cute/funny speech bubbles when tapping the characters
  characterLines: {
    cinnamoroll: [
      "2027 is gonna be good ✨",
      "*wiggles ears*",
      "don't forget to drink water 🫧",
      "ooh look at the sky!",
      "10/10 free therapist 💙",
      "sending you a big hug ☁️",
    ],
    chiikawa: [
      "YAAAY!! 🎆",
      "so pretty!! ✨",
      "*happy little hop*",
      "is it 2027 already?!",
      "look at my sparkler!! 🩷",
      "waaahhh!!",
    ],
    hachiware: [
      "it'll all work out in 2027!! 💙",
      "waaah, look at the fireworks! ✨",
      "glad we're all here together! 🐱",
      "nantoka nare—!! ✨",
      "happy new year, {friendName}!! 🎆",
      "wait, don't leave me out!! 🫧",
    ],
    usagi: [
      "UNA!!",
      "U-NA!! ✨",
      "UNA? 🫧",
      "UNAAAA!! 🎆",
      "Una. ✨",
      "UNA UNA!! 💥",
    ],
  },

  // Sealed envelope overlay prompt
  envelopePrompt: "For {friendName} — tap the star to open 💌",

  // Letter card FRONT (Funny / Lighthearted Recap)
  letterFront: {
    badge: "CARD 1 • THE SILLY PART",
    title: "Our 2026 Recap 🫧",
    subtitle: "for {friendName} (my therapist & motivation)",
    bullets: [
      {
        emoji: "📱",
        text: "An unhealthy amount of TikToks sent back and forth (plus free therapy sessions)",
      },
      {
        emoji: "😂",
        text: "Random funny talks and jokes that would make zero sense to anyone else",
      },
      {
        emoji: "🫧",
        text: "2027 reminders: drink water, get some sleep, and don't be too hard on yourself",
      },
      {
        emoji: "⭐",
        text: "Still somehow one of the best people to talk to, even through a screen",
      },
    ],
    footerNote: "Okay, flip it over for the real message →",
    flipButtonText: "Flip the card 💌",
  },

  // Letter card BACK (Genuine Heartfelt Note)
  letterBack: {
    badge: "CARD 2 • FOR REAL THOUGH",
    greeting: "Hey {friendName},",
    paragraphs: [
      "Seriously though, thank you for being such a good part of my 2026. It still feels kind of crazy how someone I met online can make my day so much better just by sending a TikTok or saying something funny.",
      "I'm really glad we became friends. Honestly, you've been like my personal therapist and a huge part of my motivation this year—thank you for always listening, keeping me going, and just being someone so easy to talk to.",
      "I hope 2027 is kind to you—filled with good days, less stress, and everything you've been hoping for. Can't wait to keep sending you random TikToks this year!",
    ],
    signoff: "Happy New Year,",
    signature: "{senderName} 💙🩷",
    flipButtonText: "← Flip back",
  },

  // Bottom buttons inside the letter overlay
  keepFireworksText: "🎆 Back to fireworks",
  replayText: "↺ Replay",
};
