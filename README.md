# SOBA: A Closer Look (Static Website)

A dependency-free static site that tours SOBA for macOS feature by feature, using the 12 marketing screenshots in both light and dark mode. Plain HTML, CSS and JavaScript. There is no build step.

## Files

```text
index.html            Home: hero animation, overview, 12 feature sections, daily-use cards, FAQ, call to action
privacy.html          Privacy Policy
terms.html            Terms of Use
support.html          Help topics, with search
release-notes.html    Release history (SOBA 1.6)
coming-soon.html      "Get SOBA" page with the email sign-up form
styles.css            All styles, light and dark themes
script.js             Theme toggle, mobile menu, scroll-spy, lightbox, support search
assets/
  soba-brand.png      App icon (header, footer, favicon, sign-up page)
  email-drop-icon.png Icon on the sign-up page
  dark/               12 dark-mode screenshots (.webp)
  light/              12 light-mode screenshots (.webp)
```

## What's on the home page

| Section | Notes |
| --- | --- |
| Hero | Headline plus a looping "drag a photo to the screen edge" animation (pure HTML/CSS, no image or GIF) |
| Overview | 12 cards, one per feature, each linking to its section |
| Feature tour | One section per screenshot, with a title, description, three detail points, previous/next links and click-to-enlarge |
| Feature rail | Sticky icon bar that jumps to any feature and highlights the one you are viewing. While this bar is pinned the top bar stays hidden, so only one bar shows at a time; the top bar returns above and below the feature sections. Edge arrows appear when the bar has more items to scroll to. While the top bar is hidden, a small floating pill at the bottom-right keeps Get SOBA and the light/dark toggle within reach |
| Built for daily use | 8 smaller product details |
| Quick answers | 12 cards in a grid. Clicking a card opens its answer in a full-width panel directly under that card's row (no pop-up); click again, the close button or Esc to close, or use Next question |
| Call to action | Links to Get SOBA and Release Notes |

The 13 features, in order: Screen Edge, Add to Workspace, Quick Capture, Custom Commands, Drop, Later, Pinned, Clipboard, Workspaces, Workspace Lock, Smart Rules, Timeline, Menu Bar.

## Light and dark mode

- The theme starts from the visitor's system setting and is remembered in `localStorage` (`soba-theme`).
- The header toggle switches the whole page and swaps every screenshot to its matching version.
- Both versions of each screenshot are in the HTML; CSS shows the one that matches the theme. Hidden images are lazy-loaded, so only the visible set is downloaded.

## Screenshots

- Every screenshot is **2880 x 1880**, exported as WebP (about 200 KB each).
- Filenames are the same in `assets/dark/` and `assets/light/`: `screen-edge`, `add-to-workspace`, `quick-capture`, `custom-commands`, `drop`, `later`, `pinned`, `clipboard`, `workspaces`, `workspace-lock`, `timeline`, `menu-bar`.

### Replace a screenshot

Export the new image at 2880 x 1880 and overwrite the file with the same name in both `assets/dark/` and `assets/light/`. No HTML changes are needed.

### Add a new feature

1. Add `assets/dark/<name>.webp` and `assets/light/<name>.webp`.
2. In `index.html`, copy an existing `<section class="feature" id="...">` block and update its id, title, description, image paths and previous/next links.
3. Add a matching link in the feature rail (`.rail`) and a card in the overview (`.cards`).
4. Update the previous/next links of the neighbouring sections.

## Before publishing

- **Sign-up form:** `coming-soon.html` posts to Web3Forms with the access key already in the form. Send a test sign-up after deploying to confirm it arrives.
- **Domain:** the old site used a `CNAME` file for `sobaformac.com`. It is not included here. Add it back if you host on GitHub Pages with the same domain.
- **Legal text and dates:** `privacy.html` and `terms.html` say "Last updated: August 14, 2026". `release-notes.html` lists SOBA 1.6 as September 2026. Update these when the content changes.
- **Contact:** all pages use `sobaformac@icloud.com`.
- **Download:** the Get SOBA button goes to `coming-soon.html`. When a release is ready, point it at your download link or Mac App Store page.

## Local preview

From this directory:

```bash
python3 -m http.server 8080
```

Then open:

```text
http://localhost:8080
```

Opening `index.html` directly from disk also works.

## Hosting

Plain static files, so any of these work:

- GitHub Pages
- Cloudflare Pages
- Netlify
- Vercel static hosting
- Amazon S3 / CloudFront
- Any ordinary web server

## Accessibility notes

- Skip-to-content link on every page.
- Screenshots have descriptive alt text, with the mode stated (light or dark).
- The hero animation has a text description and is replaced by a still frame when the visitor has "reduce motion" turned on.
- Keyboard focus is visible, and the lightbox closes with Esc.
