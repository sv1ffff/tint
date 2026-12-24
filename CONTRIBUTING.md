# Contributing to Tint

Thanks for wanting to improve it.

## Workflow

1. Fork the repository.
2. Branch with a short name: `fix/contrast-rounding`, `feat/export-json`.
3. Keep the change focused, one idea per pull request.
4. Run it locally and check the palette, the contrast panel and the share link in a browser.
5. Open a pull request against `main`. `main` is protected: it takes pull requests, not direct pushes, and needs a passing build.

## What fits

- Colour maths fixes (harmony, luminance, contrast rounding).
- Accessibility improvements: keyboard order, labels, focus states.
- Arabic and English copy fixes.

## What does not fit

- Trackers, analytics, or anything that sends a palette somewhere else.
- Changing the stack (Next.js, React, TypeScript, Cloudflare Pages, D1) or the design system.
- Renaming the project or moving the domain.

## Code

- TypeScript, strict. Tailwind classes plus the CSS variables in `app/globals.css`.
- Every new string goes into the dictionary in `src/TintApp.tsx`, and the layout has to hold in RTL.
- Colour maths belongs in pure functions next to the existing ones, not inline in JSX.

## Commit messages

Imperative and plain: `Fix luminance for pure black`, `Add monochrome harmony`.

## License

Contributions land under the MIT license in `LICENSE`, copyright Saif Fikry.
