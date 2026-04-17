# Padel Squad 🎾

A playful calendar app for a WhatsApp padel group. Drag your buddies onto a day, hit 4 players and it's a match, hit 8 and it's a double-court fête. Share directly to WhatsApp in one tap.

Built for the specific ritual of coordinating padel sessions with a group of friends — the kind of thing that usually lives in an endless WhatsApp thread of "who's in Tuesday?".

## Features

- Floating avatars you drag onto calendar days
- Each player can have a **trait** that changes their behavior on screen:
  - `fast` / `slow` — move at different speeds
  - `angry` — occasionally gets moody (and has a `soothedBy` field for the one teammate who calms them down)
  - `undecided` — flickers between heart and ghost
  - `car` — renders as a car emoji with a square-ish bubble
- **Ghost players** — people who are often invited but rarely show up get a ghostly style
- Confetti at 4 players, fireworks at 8
- Auto-generated WhatsApp message with the date and player list
- Optional Firebase Firestore backend for syncing across your group's phones; falls back to in-memory (no persistence) if you skip it
- Ticker of memorable quotes from your group

## Quick start

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173` with the placeholder "Player 1… Player 10" roster from `config/group.json`.

## Customize for your group

Everything personal lives in one file: [`config/group.json`](config/group.json).

```json
{
  "title": "Your Group Name",
  "booking": {
    "url": "https://your-padel-club.com/book",
    "label": "Book at YourClub"
  },
  "whatsapp": {
    "matchMessage": "🎾 Padel booked {date} — {names}",
    "feteMessage": "🎉 DOUBLE COURT {date} — {names}"
  },
  "members": [
    { "name": "Alex", "emoji": "❤️", "color": "#FF6B35", "trait": "fast" },
    { "name": "Sam",  "emoji": "💛", "color": "#F4A261", "trait": "angry", "soothedBy": "Alex" }
  ],
  "ghosts": [
    { "name": "Chris", "emoji": "👻", "color": "#9CA3AF" }
  ],
  "quotes": [
    { "text": "Last one to court buys the beers", "author": "Alex" }
  ]
}
```

**Member fields:**

| field       | required | notes                                                                  |
| ----------- | -------- | ---------------------------------------------------------------------- |
| `name`      | yes      | Shown on the avatar                                                    |
| `emoji`     | yes      | Heart emoji works well, but anything goes                              |
| `color`     | yes      | Hex. Used for the avatar's glow                                        |
| `trait`     | no       | `fast`, `slow`, `angry`, `undecided`, `car` (see Features above)       |
| `soothedBy` | no       | Only for `angry` members. The name of the teammate who calms them down |

`{date}` and `{names}` in the WhatsApp templates are replaced at share time.

**Keep your real roster private:** add your personal `group.json` as `config/group.local.json` if you want a gitignored local override pattern (the app currently reads `config/group.json` only — see the Optional section below for how to wire up local overrides).

## Optional: Firebase sync

Without Firebase, assignments live in memory and reset on refresh. To make the calendar persist and sync across everyone's phones:

1. Create a free project at [console.firebase.google.com](https://console.firebase.google.com/) and enable **Firestore**.
2. Copy the web app config into a `.env.local` file in the project root (see [`.env.example`](.env.example)):

   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

3. Set your Firestore **security rules** before sharing the URL with friends. A simple "anyone with the link can read/write" policy (fine for a small trusted group):

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /assignments/{monthId} {
         allow read, write: if true;
       }
     }
   }
   ```

   **This is intentionally open — don't use it if your Firebase project has other data you care about.** For stricter rules, add Firebase Auth and gate writes on `request.auth != null`.

4. `npm run dev` again. The app auto-detects the config and starts syncing.

## Deploy

Works as a static build anywhere (Vercel, Netlify, GitHub Pages, Firebase Hosting):

```bash
npm run build
```

On Vercel/Netlify, add the `VITE_FIREBASE_*` vars in the dashboard so they get baked into the build.

## Tech

- React 19 + Vite
- No backend code — data layer is Firestore direct-from-browser (optional)
- `src/data/members.js` and `src/data/quotes.js` simply re-export from the JSON config

## License

MIT — do whatever. Feel free to fork for your own group.
