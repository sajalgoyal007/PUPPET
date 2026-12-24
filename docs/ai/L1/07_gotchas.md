# Gotchas

Background tabs stop a take. Blocked camera permission, missing model downloads and absent local voices should leave the studio usable. Browser storage can be unavailable. Exchange files carry the latest completed take.

The browser draft is tied to its origin. Save a duet as JSON before switching domains. Serve the exported site at the domain root and keep the original MIME types for framework assets. Generated chunk names may include tildes or consecutive periods. Hindi uses bundled MP3s by default. Test the Hindi shortcut without installed voices, plus stop, repeat and switching back to the studio.

Guest edits disappear on reload. Save a file or copy a new link first. The bundled join-rani.png points to the production alias. Regenerate it from Share → Raja only → QR poster if the alias changes.

Only exact recorded Hindi lines play bundled audio. Edited lines rely on a matching local voice and always display captions. Stop speech on scene changes. Long story links may be truncated by chat apps. Keep JSON export available.

WebCodecs requires a secure context. MP4 needs AVC and, for narration, AAC. The AAC extension covers missing native AAC. WebM uses VP8 and Opus. Speech synthesis is live only. Keep the encoder behind the lazy export boundary and its extension in the same module to avoid duplicate registration.
