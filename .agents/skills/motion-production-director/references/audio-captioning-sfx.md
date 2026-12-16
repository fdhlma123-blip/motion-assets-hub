# Audio, Captions, and SFX

## Separate content layers
Maintain separate fields for spoken narration, concise on-screen text, subtitles, UI labels, and SFX events. On-screen text is not a transcript of the narration.

## Measure and preserve
Measure the actual voice file with ffprobe. Timeline duration must cover all speech samples. Never trim, truncate, or time-stretch narration to fit a preselected scene length. External voice files are valid; record their measured duration and timing source.

## Captions
Prefer phrase/word timing from the actual voiceover timing data. Highlight only meaningful keywords, preserve Arabic RTL and punctuation, and keep captions in a dedicated lower safe zone. Do not guess word timing from character count when timing evidence exists.

## SFX and loudness
Generate or use only appropriately licensed SFX. Synchronize each sound to a visible action, use restrained gain, and avoid repetitive whooshes/pops on every event. Measure the final mixed audio with FFmpeg loudnorm. Aim for -14 LUFS integrated with true peak no higher than -1 dBTP, then measure the encoded MP4 again. A target setting is not proof of the measured result.
