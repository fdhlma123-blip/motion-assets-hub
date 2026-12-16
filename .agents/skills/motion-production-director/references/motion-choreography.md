# Motion Choreography

## Physical feel
Use smooth acceleration/deceleration, spring settling, anticipation, restrained overshoot, and small squash/stretch where mass is implied. Keep stable transforms and text anchors. Never animate text width or font size during a type-on reveal; reserve the full line box first.

## Typing and cursors
Use a single active cursor for a scene or sequence. Reveal lines sequentially; the next line starts only after the prior line completes. Cursor blink and type cadence should be deliberate and should not jitter the text anchor.

## Transitions
Select a transition that belongs to the concept: light sweep, parallax push, match cut, mask reveal, shape wipe, or hard cut. Keep it brief and directional. Clip overlays to the frame, remove them at completion, and inspect the first clean frame after each transition for residual glow, masks, particles, or geometry.

## Continuous motion
Background and secondary movement should remain subtle and low-frequency. Motion should stop or settle when attention must move to a detail. Avoid generic fade on every object and identical movement across neighboring shots.
