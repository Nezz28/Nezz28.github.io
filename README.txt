Natrux website
==============

Source of https://nezz28.github.io, the site of the Natrux macro (https://github.com/Nezz28/Natrux).
Plain HTML, CSS and JavaScript: nothing to build. GitHub Pages publishes the "main" branch as it is,
so every push goes live within a few minutes.

Pages
  index.html                        home, English
  fr/index.html                     home, French
  natro-macro-linux/index.html      setup guide, English
  fr/natro-macro-linux/index.html   setup guide, French
  404.html                          shown when an address doesn't exist

When you change a text
  - Change it in both languages.
  - The questions on the home page are also written in the JSON-LD block at the top of the same file.
    Keep both the same.
  - Update <lastmod> for that page in sitemap.xml.

When you change style.css or main.js
  - Change the number after "?v=" in the 5 HTML files, so browsers load the new file.

Do not delete
  - google23615b18a1fc8ebb.html and the "google-site-verification" line of each page:
    they prove to Google Search Console that the site is yours.

Scripts (assets/js)
  main.js          pattern board, app tabs, copy buttons
  motion.js        pixel animations, switched off for people who ask for less motion
  patterns.js      walks of the gathering patterns

Pictures (assets/images)
  NAME.png         full window, opened when you click a picture
  NAME-1180.webp   same picture, light, for computers (NAME-1960.webp for sharp screens)
  NAME-crop.webp   part of the window, for phones
  natrux-share-*   picture shown when the link is shared (Discord, X...)

Try it on your PC before pushing
  python3 -m http.server 8000
  then open http://localhost:8000

Credits
  assets/js/patterns.js is worked out from the pattern files of Natro Macro (NatroTeam), GNU GPL v3.
  The Geist fonts are by Vercel, SIL Open Font License (assets/fonts/OFL.txt).
