# Afterglow — Project specification

Afterglow is a private, free browser photo booth for desktop and mobile: “Little moments, lasting memories.” It should feel like an analog Korean/Japanese photo booth mixed with a keepsake scrapbook. Warm paper, burgundy, film grain, printed strips, and restrained motion are the design foundation.

## Product and architecture

- Static React + strict TypeScript + Vite + Tailwind CSS frontend, deployable at `https://kleamor.github.io/aftergloww/`.
- Use real `getUserMedia` camera access after a user action; no microphone, backend, database, required login, paid service, or image upload to a server.
- Provide photo import for camera-less use; filter and compose images in-browser; download print formats locally.
- Be responsive, accessible, clear about permission errors, and release camera tracks on exit.

## User journey

Landing → choose format, 1/2/3/4/6/8 frames, timer (3/5/7/10 sec) and settings → open camera → take frames → review/retake → choose filter, frame and note → see print animation → download/share/print or start again.

## Formats and product features

Classic/double strip, 2×2 square, six/eight frames, single Polaroid, film, landscape, passport. Camera controls include mirror preview, audio shutter, flash, fullscreen, camera switching, countdown, and automatic/manual capture. Filters include original, warm, monochrome, faded and rose. Imports support common browser image formats. Export target: PNG/JPG and ZIP; system print and Web Share where supported.

## Privacy and limitations

Photos remain in memory and are never persisted or transmitted. Interface settings and language may be saved in localStorage. Camera access requires HTTPS (or localhost) and browser permission. Real device checks must be documented separately from browser automation. GIF, stickers, granular color correction, undo/redo, and PWA may follow the MVP.
