# Workflows

Run `pnpm test` for bilingual cues, MP3 coverage, voice selection, the duet engine and the sample file. Run `pnpm run verify` to also lint, typecheck, export the static site and check local references in the generated HTML. GitHub Actions runs the same command on Node 22 and 24.

Vercel builds the production branch `main` and publishes `out/` using `vercel.json`. Show the production alias in the README after checking that it is publicly accessible. The deployment needs no secrets. Test a full playback, a new take, a file handoff and the optional camera separately.

Run scripts/verify-invite.ts via pnpm test. Check a solo invite, guest recording, reply, damaged link and draft recovery. Scan a downloaded poster as well as the screen.

Run scripts/verify-story.ts through pnpm test. Try #create and #story=kite. Verify changing a scene, opening a saved file, playing through all four voice cues, Escape from Present and restoring a personal draft after a remix.

scripts/verify-video.ts checks the timeline, poses, layouts and wrapping. In a browser, export #story=kite both ways and play the downloads. Check 22 seconds, four Hindi cues, a custom silent line, cancel, and a second export. Verify that an unsupported codec gets a fallback or a clear message.
