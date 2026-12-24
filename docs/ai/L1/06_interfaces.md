# Interfaces
kalaverse/1 JSON contains a title and two tracks. Each track is null or 96 rows of 17 finite pose values ordered by REST_POSE. Maintain field order or version the format. The score has 16 beats over eight seconds.

The #duet= fragment accepts raja, rani, thar or a v1 compact payload (1. plus unpadded base64url). The payload includes a UTF-8 title, two track tags, quantized channels at frames 0,3,…,93,95 with a constant-channel mask, and a two-byte checksum. Custom tracks are interpolated to 96 rows on import. JSON remains the full-detail format.

kalaverse/story/1 carries a title (56 UTF-16 units) and 1–8 scenes. Each scene has a speaker, a line (120 units), two moves, a sky and an integer 2–12 second duration. The #story= fragment accepts kite, jewel or UTF-8 JSON encoded as base64url. #create opens the local editor.
