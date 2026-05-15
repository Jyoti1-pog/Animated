# 🌅 Project Sunshine — Sakshi Didi's Birthday Site

A one-page, scroll-driven cinematic experience. 100% frontend. Zero backend,
zero APIs, zero build step. One folder you could literally email her if hosting
ever dies.

## The 8 acts

1. **The Awakening** — black screen, a pulsing warm dot blooms into a sunrise,
   her name draws itself in letter by letter.
2. **The Burst** — tap and the screen erupts in physics-driven petals & stars;
   the title flies in from the edges; subtitle morphs through 5 words; 3D tilt
   follows the cursor / phone gyroscope.
3. **The Cake** — a candle-lit cake. **Blow into the phone mic** (or click the
   candles). Last flame out → the room dims → a wish ribbon unfurls.
   *Tap the cake 7 times for a hidden message.*
4. **The Memory Reel** — vertical scroll becomes a pinned horizontal film reel;
   Ken-Burns photos with grain & vignette; captions type themselves in.
5. **The Letter** — a handwritten letter reveals word by word, with a drawn
   signature. Replayable.
6. **The Wishes Wall** — hand-collected wishes drop in like sticky notes; she
   can **drag them around** and their positions are remembered.
7. **The Constellation** — a midnight sky; stars connect to spell her name;
   a shooting star says *make a wish*; **press & hold to create your own stars.**
8. **The Goodbye** — the light shrinks to a single point; a hot-air-balloon
   button opens WhatsApp pre-filled with a thank-you.

Plus: custom sparkle cursor, gold→pink scroll progress line, film grain,
generative ambient music + micro-sounds (synthesised — no audio files needed),
mute toggle, time-of-day theming (it looks different at night), full
`prefers-reduced-motion` and screen-reader fallbacks.

## ✏️ Make it yours — edit ONE file

Open **`js/config.js`** and change the strings. That's the whole job:

| What | Field |
|---|---|
| Her name / title | `name`, `titleName` |
| Number of candles | `age` |
| The letter (the heart of it) | `letter` (array of lines) |
| The wishes you collected | `wishes` |
| The secret memory | `easterEgg` |
| Her WhatsApp number | `whatsappNumber` (intl. digits, e.g. `9199…`) |
| Photos | `photos` — see below |

### Real photos

Drop her photos into the **`assets/`** folder (`.webp` or `.jpg`,
ideally portrait-ish). Then point to them in `config.js`:

```js
photos: [
  { src: "assets/her-childhood.webp", caption: "before you were anyone's didi" },
  ...
]
```

Compress every photo (target the whole page under ~4 MB). The included
`photo-1.svg … photo-6.svg` are elegant placeholders — replace them.

## ▶️ Preview locally

```
node serve.js
```

then open **http://localhost:5173**.

> The microphone "blow out the candles" feature only works on `localhost` or
> `https://` (browser security) — so test it via the server above or after
> deploying, not by double-clicking the file. Everything else works either way.

**Phone QA (do this!):** with `node serve.js` running, find your computer's LAN
IP and open `http://<that-ip>:5173` on **her exact phone model**. 80% of people
will see this on a phone — fix anything that feels even 5% off.

## 🚀 Deploy (free, forever)

It's just static files. Any of these:

- **Netlify / Vercel:** drag this folder onto their dashboard. Done.
- **GitHub Pages:** push the folder, enable Pages on the branch root.

All free, all HTTPS (so the mic works). Gift her a domain
(`forsakshi.fun`-style) pointed at it for the full surprise.

## The one rule

> If a section doesn't make you feel something, cut it. Stunning is the
> absence of anything that doesn't belong. Make the letter real.
