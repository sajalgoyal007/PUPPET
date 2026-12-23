# KalaVerse · Kathputli Duet Studio

[Open the public studio](https://kalaverse-kathputli-studio.capableparsley64.chatgpt.site)

Record one part of a Rajasthan-inspired puppet duet. Send it to a friend to dance the reply. The same movements produce a two-voice melody and a printable pattern.

## Try a duet

1. Play **Echoes of the Thar**. The radial needle moves through the same eight seconds as the two horizontal tracks.
2. Choose **New piece** and **Record Raja**. After the two-second count-in, drag across the stage. Use keys 1 to 4 to wave, bow, jump and twirl. You can also enable camera control.
3. Choose **Rani** and record a response. The first part plays in time. Recording over either part keeps its partner. Undo swaps the last two versions.
4. Name the piece. **Save duet** produces a portable JSON file. A friend can use **Open duet** to play or replace one part. The latest draft is stored in this browser when storage is available.
5. Export the **SVG** print or the **MIDI** file. The music is a new synthetic composition generated from motion. It does not claim to reproduce a traditional score.

**Story Theatre** offers Hindi and English captions, three staged performances and seven optional camera exercises. Read aloud uses a matching installed voice when available.

## Run locally

Use Node 22 or 24 and pnpm 10.30.3. No API keys, microphone or account are required.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run `pnpm run verify` to lint, typecheck, test and build. Serve the resulting `out/` directory on a static host or run `pnpm start` for a local preview. Use HTTPS or localhost for the camera. A first camera session fetches the MediaPipe runtime from jsDelivr and the hand model from Google Storage. Set NEXT_PUBLIC_MEDIAPIPE_WASM_URL and NEXT_PUBLIC_HAND_MODEL_URL at build time to host the tracking assets yourself.

The camera feed stays in the browser. Exported files include the title and puppet poses. Treat a title containing a name as personal information. Use a file to keep additional drafts or collaborate across devices.

## Origin and contributions

The starting point was [anandwana001/kathputli-app](https://github.com/anandwana001/kathputli-app). It supplied the puppet characters and SVG stage, hand and finger mapping, gesture recognition, lessons and preset choreography. The earlier practice build added bilingual caption cues and device narration.

KalaVerse adds a browser-only duet recorder with independent tracks, an original example, a performance file format, local draft recovery, a music mapping and synthesizer, MIDI export, a synchronized radial print, SVG export and the redesigned creative workspace. See [the live demo plan](docs/innovart.md). Preserve the upstream MIT notice in LICENSE and contributor notice in LICENSE.sajal. Font licences are in public/credits.txt.
