# Architecture
The static page mounts ShowExperience, which owns the camera, stage bus, workspace and language preferences. The frame loop computes live poses and passes them through the duet mixer. Story Theatre uses the separate preset performance path.

InviteReceiver opens a shared piece in a temporary session. useDuet suspends autosave until exit and restores the previous piece, role and undo state.

Story Creator has a separate stage bus. Switching workspaces stops the active show, and entering the editor releases the camera. A shared story uses a temporary editor session.

VideoExport loads the encoder on demand. The renderer samples story time at 24 fps, reuses the SVG stage and puppet components, and draws captions on canvas. Mediabunny combines the encoded frames with an optional mono track. Rendering speed does not determine movie duration.
