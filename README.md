# Happy 2027 Interactive New Year Website 🫧🎆

A cozy, chaotic, bubble-pink & sky-blue interactive New Year (2026 → 2027) gift website featuring animated **Cinnamoroll & Chiikawa**, warm fireflies, pine silhouettes, sky lanterns, a playful runaway fake-out button, `"2027"` sparkle fireworks, **CHAOS MODE**, synthesized lo-fi music-box chimes, and a lantern-and-bubble delivered flippable 2-card letter!

---

## 1. Personalize It in 1 Minute

Open **[`config.js`](config.js)** in any text editor (Notepad, VS Code, etc.) and edit:
- `friendName` — your friend's name or nickname
- `senderName` — your name / sign-off
- `wishLanterns` — the 3 floating lantern labels & witty toasts
- `fakeout` — the playful "Are you ready for 2027?" prompt & runaway button lines
- `characterLines` — cute/funny speech bubbles when tapping Cinnamoroll & Chiikawa
- `letterFront` — the funny "Official 2027 Bestie Report" card
- `letterBack` — your heartfelt personal New Year note

Every `{friendName}` and `{senderName}` placeholder updates automatically across the whole site!

---

## 2. Preview Locally

You can simply double-click **`index.html`** to open it in your browser (works directly from `file://` with zero build step!).

Or run a quick local server:
```powershell
python -m http.server 8765
```
Then visit `http://localhost:8765`.

---

## 3. Share a Free Link With Your Online Friend

Because this is a pure static site (`index.html`, `styles.css`, `config.js`, `audio.js`, `scene.js`, `app.js`), hosting it is completely free:

- **Netlify Drop (easiest!):** Go to [app.netlify.com/drop](https://app.netlify.com/drop), drag & drop this entire folder onto the page, and you instantly get a shareable HTTPS link.
- **GitHub Pages:** Push this folder to a GitHub repo → **Settings → Pages → Deploy from branch (`main`, `/root`)**.
- **Vercel:** Import the folder or run `npx vercel` from this directory.

Send the link to your friend and tell them to turn their sound **on**! 🔊🫧✨
