<div align="center">

# KalaVerse

**A puppet duet you can hear, print and pass on.**

[**Open Duet Studio**](https://kalaverse-kathputli-studio.capableparsley64.chatgpt.site) &nbsp; · &nbsp; [Download Raja’s part](https://github.com/sajalgoyal007/PUPPET/raw/refs/heads/main/public/raja-solo.json) &nbsp; · &nbsp; [Presentation guide](docs/innovart.md)

[![Raja and Rani on the desert stage with two movement tracks and their matching gold and coral motion print](public/kalaverse.jpg)](https://kalaverse-kathputli-studio.capableparsley64.chatgpt.site)

[![Build and tests](https://github.com/sajalgoyal007/PUPPET/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/sajalgoyal007/PUPPET/actions/workflows/ci.yml)
[![MIT licence](https://img.shields.io/badge/license-MIT-147e72)](LICENSE)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fsajalgoyal007%2FPUPPET&project-name=kalaverse-duets)

</div>

In Rajasthan’s kathputli theatre, strings connect a puppeteer’s fingers to a character on stage. KalaVerse lets two people perform together even when they’re in different places or playing on different days. One records Raja. The other answers as Rani. Their movements become an eight-second dance, a melody and a printable pattern.

**Try it with a mouse, a touchscreen or the number keys.** The camera is optional. The studio runs in your browser without an account, microphone or API key.

## Your first duet

1. Open the [studio](https://kalaverse-kathputli-studio.capableparsley64.chatgpt.site) and press **Play duet**. Follow the gold and coral tracks as *Echoes of the Thar* plays.
2. Pick **Rani** and press **Record Rani**. After the two-second count-in, drag across the stage or tap a move. Raja keeps his part.
3. Play it again. Raise Rani’s arms higher on your next take and listen for the change in pitch. Watch the coral outline move.
4. Name your piece and choose **Save duet**. Send the JSON file to a friend. They can use **Open duet** to record a new response.

Want an empty part to fill? Download [Raja’s solo](https://github.com/sajalgoyal007/PUPPET/raw/refs/heads/main/public/raja-solo.json), open it in the studio and add Rani. **New piece** clears both tracks. **Undo** swaps the current and previous versions.

| Control | What happens |
| --- | --- |
| `1` Wave · `2` Bow · `3` Jump · `4` Twirl | Trigger a move for the selected puppet |
| Mouse or touch | Move across either half of the stage in free play. During a take the full stage controls your selected puppet. |
| Camera | Your left hand moves Raja and your right hand moves Rani. Try **Story Theatre → Learn with camera** for seven guided exercises. |
| Story Theatre | Watch a Ghoomar dance, a royal greeting or a short story with English or Hindi captions. Device narration depends on installed voices. |

## One performance, three files

| Export | What you can do with it |
| --- | --- |
| **Duet · JSON** | Exchange the title and two editable movement tracks. Each part holds 96 poses sampled over eight seconds. |
| **Art · SVG** | Print a radial design. Each spoke corresponds to a moment in the dance, with gold for Raja and coral for Rani. |
| **Music · MIDI** | Open a 16-beat score in a music editor. Arm height helps choose the note and lateral movement controls its volume. |

The music is a new interpretation generated from your gestures. The [motion engine](lib/show/duet.ts) and [print renderer](lib/show/print.ts) use the same recorded poses.

## Run locally

Use Node.js 22 or 24 and pnpm 10.30.3.

```sh
git clone https://github.com/sajalgoyal007/PUPPET.git
cd PUPPET
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). No environment file is needed.

| Command | Purpose |
| --- | --- |
| `pnpm test` | Check caption coverage, recording, file validation, the sample duet, MIDI and SVG |
| `pnpm run verify` | Run lint, type checks, tests, a production build and static asset checks |
| `pnpm start` | Preview the built `out/` folder at [127.0.0.1:3000](http://127.0.0.1:3000) |

### Deployment

The app uses Next.js App Router, React, TypeScript, SVG, Web Audio and MediaPipe. [Vercel configuration](vercel.json) publishes the static `out/` directory at the domain root. GitHub Actions verifies the project on Node 22 and 24. Import the repository on Vercel with the project root set to the repository root and production branch set to `main`.

### Camera and privacy

- The camera needs HTTPS or localhost. The first use downloads the MediaPipe runtime from jsDelivr and a hand model from Google Storage. To self-host them, set `NEXT_PUBLIC_MEDIAPIPE_WASM_URL` and `NEXT_PUBLIC_HAND_MODEL_URL` before building.
- Video frames and hand landmarks stay in memory. The studio stores the latest draft in this browser when storage is available. **Save a JSON file before switching browsers or domains.**
- Keep the tab visible during a take. Switching tabs cancels the active take and preserves the last saved version.

## Credits and original work

KalaVerse by [Sajal Goyal](https://github.com/sajalgoyal007) builds on [anandwana001/kathputli-app](https://github.com/anandwana001/kathputli-app). The source project supplied the SVG stage and characters, hand mapping, gesture recognition, lesson detectors and three preset performances.

This version adds independent recording and overdubbing, a portable duet format, the *Echoes of the Thar* example, synchronized motion prints, browser synthesis, MIDI and SVG export, bilingual caption cues and local voice narration.

This is a digital interpretation of kathputli. See the [upstream MIT licence](LICENSE), [contributor licence](LICENSE.sajal) and [font credits](public/credits.txt).
