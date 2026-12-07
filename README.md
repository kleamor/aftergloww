# Afterglow

**Little moments, lasting memories.** A browser-based photo booth for capturing, styling, and keeping small moments. Photographs are processed locally and are not sent to a server.

## Features

- Responsive landing page with a warm analog-inspired identity.
- Camera capture with countdown, flash, shutter sound, mirror preview, camera selection, and useful permission errors.
- Photo import when no camera is available, review and retake, five film finishes, four paper colors, and captions.
- Download a composed PNG/JPG, download source photos and print as a ZIP, browser sharing where supported, and system printing.
- English, Russian, and Kazakh UI; interface preferences use localStorage.
- GitHub Actions deployment workflow for GitHub Pages.

## Stack

React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide, and JSZip. No server is required.

## Local development

```sh
npm install
npm run dev
npm run lint
npm run typecheck
npm run test
npx playwright install chromium
npm run test:e2e
npm run build
npm run preview
```

Camera capture requires a secure context (HTTPS or localhost) and explicit browser permission. The application does not request microphone access. If camera access is blocked, choose photos from the device instead.

## GitHub Pages

The Vite base path is configured as `/aftergloww/` for `kleamor/aftergloww`. Push the reviewed project to that repository's `main` branch. In GitHub, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source. The included workflow builds the static site and deploys `dist`; check the Actions run, then visit `https://kleamor.github.io/aftergloww/`.

Publishing checklist for a Codex/ChatGPT user without VS Code:

1. Create or use the public GitHub repository named `aftergloww` under `kleamor` and connect it to Codex.
2. Review the generated files and changes in Codex.
3. Create or accept a Pull Request and merge it into `main`.
4. Open **Settings → Pages**, choose **GitHub Actions**, and save.
5. Check the Pages workflow under **Actions** and open the published link after a successful run.

The workflow and static build configuration are prepared for `kleamor/aftergloww`.

## Privacy and known limits

Photos remain in browser memory unless downloaded or printed by the user. Only non-sensitive UI preferences are saved locally. Camera APIs vary by browser and require HTTPS. Filter and layout options are intentionally lightweight in this first implementation. Animated GIF, stickers, fine-grained color controls, undo/redo, PWA/offline behavior, and physical-device verification remain future work. Typography uses system fonts and local fallbacks; the application makes no third-party asset requests.

## Assets and licenses

The decorative preview artwork is generated with CSS; no third-party photo assets are included. Dependency licenses are listed by their respective packages. No public screenshots or physical-device test claims are included.
