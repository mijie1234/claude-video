# Smoother 3D and a clearer map on phones

Approved 2026-12-22. Goal: the game stays smooth on ordinary phones, and the map tempts children on.

## What changes
1. **Free old 3D objects.** Clearing a question, sparkle, label, island or menu button also frees its
   shapes and pictures on the graphics chip. Cached items (colours, letters, ball and shadow pictures)
   are marked `userData.shared` and kept. Check: counts stay level over 30 repeated questions.
2. **Slow the background.** In `studio` mode, draw about 10 frames a second once the camera has
   stopped. Camera moves and resizes still draw at once. Clouds keep their normal speed.
3. **Phone map.** In portrait: lower camera, islands spaced further apart, labels kept on screen.
   Locked worlds use soft versions of their own colours and keep the padlock (all screen sizes).

## What stays the same
Lessons, scoring, saved progress, prices, and the tablet and computer map layout.

## Approaches considered
- Reusing a pool of objects between questions: less work per question, but far more code. Not chosen.
- Stopping the background completely: saves slightly more, but the clouds would freeze. Not chosen.
- A flat 2D phone map: easiest to read, but loses the 3D islands. Not chosen.

## Not covered
Real phone speed can't be measured in the build environment. Try it on an Android phone before publishing.
