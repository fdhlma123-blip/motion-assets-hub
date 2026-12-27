# phone-speed-tips

Arabic 9:16 motion-graphics explainer about three common causes of phone slowdown.

## Production
- Voice: Microsoft Edge TTS `ar-SA-HamedNeural`.
- Five narration segments are generated and measured before final scene timing.
- Scene boundaries use 9 frames (300 ms) of breathing room; the final CTA tail is 21 frames (700 ms).
- The full voice track is preserved: no trim and no time-stretch.
- Renderer: repository Node.js + Playwright + FFmpeg pipeline.
- Typeface: IBM Plex Sans Arabic, loaded by Chromium after the CI font package is installed.
- Export: H.264 CRF 18, yuv420p, AAC stereo 48 kHz.
- Automated QA checks stream metadata, audio loudness, narration-source integrity, RTL director metadata, geometry, and frame differences to detect dead holds longer than two seconds.

- Final AAC true-peak ceiling: -1.0 dBTP, checked after MP4 encoding.

Automated QA cannot certify phonetic pronunciation or replace a human review of the contact sheet and final audio. The project remains `pending-human-qa` until that review.
