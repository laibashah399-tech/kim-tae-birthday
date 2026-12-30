# Winter Wonderland Birthday — English / 한국어 · Light / Dark · Music Player · 3D Memory Book

A magical winter birthday experience built with **HTML5, CSS3, vanilla JavaScript, Three.js r128 and GSAP 3.12 + ScrollTrigger**. No build step, no backend. Works locally and on GitHub Pages.

## What's new in this edition
1. **English ⇄ Korean selector** (globe button in the top bar). Every visible text — nav, headings, letter, captions, timeline, videos, cake, memory book, music player, tooltips, dialogs, intro & countdown texts and the finale — switches instantly without reloading. The choice is saved in `localStorage`.
2. **Light ⇄ Dark winter theme** (sun / moon button). Light mode is exactly the original look; dark mode is a moonlit "winter night" version of every section. Saved in `localStorage`; switching uses a circular reveal animation.
3. **Music player with a song list** (music icon). Frosted panel with a playlist, play/pause, volume, current-song display, animated equaliser, close button. One `<audio>` element is reused, so only one song plays and it keeps playing while you scroll.
4. **Interactive 3D Memory Book** replaces the old surprise picture. A closed hard-cover book (tilt, spine, floating, snow) → click → the cover swings open around the spine → two facing pages (picture/video on the left, title + message on the right) → real 3D page-turning with shading and page thickness → close-book control. On phones the book shows one page at a time and keeps the page-turn animation. Unlimited memories, images and videos mixed.

5. **Upgraded 3D birthday cake** (Make-a-wish section): a three-tier pastel fantasy cake (creamy white, lavender, baby blue with small blush-pink hearts/flowers) with drip icing, piped shells, pearls, rosettes, miniature flowers, snowflake charms, a ribbon bow, a glowing "Happy Birthday" topper (translates to Korean), swirl-striped candles with flickering flames, floating hearts/stars, butterflies and twinkling sparkles. It has an entrance animation, a gentle showcase rotation (drag to turn it), tap/click sparkles, candle glow on hover, and a celebration when you blow the candles out. Edit the cake in `js/birthday-cake.js`; the number of candles is `cake.candles` in `config.js`.

Everything else is unchanged: countdown + 3D snow explosion intro, snowfall, hero, letter, gallery + lightbox, timeline, videos, cake, finale, replay.

## Quick start
1. Unzip and open `index.html` (internet needed for CDN libraries and Google Fonts).
   Optional local server: `python3 -m http.server 8000` → http://localhost:8000
2. Edit **`js/config.js`** (English content, playlist, memory book) and **`js/translations.js`** (Korean).

## Folder structure (where to put your files)
```
index.html
css/   style.css · animations.css · book.css (book) · responsive.css · dark.css (dark theme)
js/    config.js ........ ALL your content (English), playlist, memory book
       translations.js .. Korean text + UI strings        i18n.js ... translation engine
       theme.js ......... light/dark                       music.js ... playlist player + sound effects
       memory-book.js ... the 3D book                      main.js ... boot + wiring
       snow.js · galaxy.js · models.js · decor.js · animations.js · gallery.js · videos.js · birthday-cake.js
assets/
  images/gallery/    gallery photos          images/memories/  timeline photos
  images/book/       book-cover.svg + memory pictures/posters (placeholders)
  videos/            memory-02.mp4, memory-04.mp4 (placeholders)   ← your MP4 files
  audio/             song-1.mp3 … song-5.mp3 (placeholder melodies) ← your MP3 files
  models/            (reserved for optional 3D models — none needed)
```
**Placeholder files you should replace:** `assets/images/book/*` (book cover + memory pictures + video posters), `assets/videos/memory-02.mp4` and `memory-04.mp4`, `assets/audio/song-1…5.mp3`. Keep the same file names, or change the paths in `config.js`.

## How to…
### Replace the book cover
Put your picture in `assets/images/book/` and set `memoryBook.cover.image` in `js/config.js` (e.g. `"assets/images/book/my-cover.jpg"`). Change `cover.title` / `cover.subtitle` there too.

### Add, remove or rearrange memories (photos and videos)
In `config.js` → `memoryBook.memories` is a list. Each entry is one open spread:
```js
{ type: "image", title: "Beach day", date: "July 2024", media: "assets/images/book/beach.jpg", alt: "Us at the beach", message: "Your message…" },
{ type: "video", title: "Birthday song", media: "assets/videos/song.mp4", poster: "assets/images/book/song.jpg", message: "…" }
```
`media` can be a local file or a **YouTube / Vimeo link**. Copy entries to add, delete to remove, re-order lines to rearrange — no animation code changes needed. The last page text is `memoryBook.closing`.
(Only one video plays at a time and it stops when you turn the page.)

### Add your own songs
Copy MP3 files into `assets/audio/`, then edit `musicPlaylist` in `config.js`:
```js
musicPlaylist: [ { title: "My Song", artist: "Me", src: "assets/audio/my-song.mp3", cover: "assets/images/my-cover.jpg" }, … ]
```
`artist` and `cover` are optional. Add as many songs as you like. A missing/invalid file shows a friendly message and the player keeps working. Music never autoplays (browsers forbid it); set `music.startOnOpen: true` to start it right after the START button click.

### Edit / add Korean translations
Open **`js/translations.js`**.
* `content.ko` mirrors `config.js`. Write the Korean next to the same key (e.g. `hero.message`). Anything you leave out falls back to English.
* Lists (gallery items, timeline entries, memory-book memories, playlist) match **by position**: the 1st Korean item translates the 1st English item.
* If you add a memory in `config.js`, add its Korean `title` / `message` at the same position in `content.ko.memoryBook.memories`.
* `ui.en` / `ui.ko` contain button labels, tooltips and messages.
* Names, file paths and video links are never translated. `{name}` in any text is replaced by the recipient's name.
* Korean text uses **Noto Sans KR** (loaded from Google Fonts) with Hangul-friendly line breaking.

### Dark mode
`css/dark.css` holds every dark-mode rule, scoped to `html[data-theme='dark']`. Change colours at the top of that file.

## Deploy to GitHub Pages
Upload the **contents** of this folder to a GitHub repository (so `index.html` is in the root) → Settings → Pages → *Deploy from a branch* → `main` / `(root)`. Paths are relative and `.nojekyll` is included.

## Accessibility & resilience
* Keyboard-friendly: language menu (↑/↓/Esc), music panel (Esc), book (←/→ keys, buttons, clickable page corners, swipe on touch), dialogs with focus handling, visible focus rings, labelled controls.
* `prefers-reduced-motion` is respected. Without WebGL the site falls back to CSS snow and SVG art (the book uses CSS 3D and still works). Without GSAP everything is simply visible.
* No new libraries were added — still Three.js r128 + GSAP 3.12.5 from cdnjs.
