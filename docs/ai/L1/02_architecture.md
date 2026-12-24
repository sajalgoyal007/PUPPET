# Architecture
The static page mounts ShowExperience, which owns the camera, stage bus, workspace and language preferences. The frame loop computes live poses and passes them through the duet mixer. Story Theatre uses the separate preset performance path.

InviteReceiver opens a shared piece in a temporary session. useDuet suspends autosave until exit and restores the previous piece, role and undo state.
