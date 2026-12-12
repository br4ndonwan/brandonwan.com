# brandonwan.ca, as one app

The site's pages are still the hand-made HTML files in the Portfolio folder. This app wraps them so that
moving between pages never reloads: the nav and footer stay on screen, and only the page in the middle
swaps (like calebwu.ca).

- `tools/convert.mjs` reads each page (markup, styles, scripts) into `content/`. It runs before every
  `dev` and `build`, so editing an HTML page is all it takes.
- `components/Shell.js` is the part that never reloads (nav, footer, page changes, prefetching).
- `components/runtime.js` runs a page's own scripts and stops everything they started when you leave.
- `components/caseDock.js` is the Back + section dock on phones for case studies and articles.

Try it locally:

    cd ~/Desktop/Portfolio/next-site
    npm install      # first time only
    npm run dev      # then open http://localhost:3000
