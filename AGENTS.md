# Afterglow project instructions

- Keep the application a static React + TypeScript frontend. Camera access is opt-in and requested only after a user gesture; never request a microphone.
- Process photos locally in the browser. Never upload user photos or add analytics, advertising, authentication, or required services.
- Preserve the warm editorial photo-booth identity: paper, cream, burgundy, film details, serif display type, and responsive layouts.
- Keep TypeScript strict. Prefer small typed helpers and accessible native controls; do not silence errors with `any`.
- Check camera and object URL cleanup on every exit path. Do not store photos in localStorage.
- Keep GitHub Pages base paths working (`/aftergloww/`) and avoid machine-specific absolute asset paths.
- Update PLAN.md, PROGRESS.md, TESTING.md, and CHANGELOG.md when project status changes. Report only checks actually run.
- Never publish or push without direct authorization. Do not use destructive Git commands.
