# Colors of Christ

An interactive website for Paul Bills's study of the Christlike attributes. It is a personal study, not an official publication of The Church of Jesus Christ of Latter-day Saints.

## Where things are

- `content/` holds the words. Each attribute has its own file in `content/attributes/`. Excuses, the scriptures that join two attributes, the missionary story and the references are beside it. `content/talks.json` holds the web address of each talk and article; add a line there and its title becomes a link wherever it is listed.
- `docs/` is the finished website. Its pages are made from `content/`, so don't edit the `.html` files by hand.
- `docs/assets/data.js` holds the colors, short definitions, blessings, temptations, goals and next steps.
- `docs/assets/explorer.js` is the "How it fits together" walk-through, and `docs/assets/assessment.js` has the 20 questions.
- `build.mjs` makes the pages.

## Change something

1. Edit a file in `content/`.
2. Run `node build.mjs` (it needs Node.js and nothing else).
3. Open the site with any local web server, for example `npx serve docs`, or open `docs/index.html`.
4. Commit both `content/` and `docs/`.

## Put it online with GitHub Pages

In the repository's Settings, open Pages, choose "Deploy from a branch", then pick the branch and the `/docs` folder.

The Alegreya and Alegreya Sans typefaces are used under the SIL Open Font License (`docs/assets/fonts/OFL.txt`).
