# Testing record

## Automated checks

- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `npm run test` — passed: 2 component tests verify the landing-to-setup path, defer camera access until booth entry, and switch the UI to Russian without a reload.
- `npm run test:e2e` — passed: 2 Chromium checks cover `/aftergloww/`, fake-camera capture, review, frame retake, editor caption/paper choice, and PNG download.
- `npm run build` — passed; Vite generated the static `dist/` site with the `/aftergloww/` base path.
- `npm run preview` — served production output at `/aftergloww/`; generated JS/CSS asset URLs resolved and the rendered page was visually inspected.
- GitHub Actions run `47805213429` for commit `3a314c5` — completed successfully after Pages was enabled in repository settings. Public HTML, JS, and CSS returned HTTP 200.

Playwright uses Chromium's synthetic camera. It verifies browser flow and does not establish real camera quality or physical-device compatibility. Screenshots of the landing, booth with its crop guide, review, editor, print animation, and finished view were reviewed at desktop size; the landing page was also reviewed at 390px mobile width. The mobile handwritten note was repositioned after the first visual review. Screenshots are temporary review artifacts and are not included as product screenshots.

## Manual device checklist

- iPhone Safari: permission, front/rear camera, portrait/landscape, countdown, export, upload fallback.
- Android Chrome: permission, front/rear camera, rotation, camera release, export/share.
- Windows and macOS desktop browsers: webcam selection, denial/retry, fullscreen, file import, print.
