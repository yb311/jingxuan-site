# jingxuan-site

Personal site, built as a drivable 3D city: **Detour City** (`index.html`). Each project is a glowing tower. Click one and the car plans a route with A* over the street graph. Roads close at random on the way and the car re-plans. three.js (from a CDN) with bloom post-processing. No build step.

- `content.js` holds all the text for each stop. Edit there.
- `demos.js` holds the widgets inside the panels: terminal, chat-to-PDF algorithm, bilingual TTS, A* playground.
- `app.js` is the city: generation, A*, car, roadblocks, camera and UI.
- `classic.html` is the plain scrolling version, linked from the city for anyone who just wants to read.

### Classic page features

- **Hero**: a live BFS pathfinder on a street grid. Roads close at random and the route detours. Click to close or reopen a road.
- **Live demo**: the column-layout algorithm behind the chat-to-PDF tool (cutting at bubble gaps, overlapping sections).
- **daily-brief card**: EN ⇄ 中文 toggle plus browser text-to-speech.
- Terminal intro, count-up stats, a road that draws itself as you scroll, ⌘K command menu, light/dark theme.

## Adding photos

Put the photos in `images/` using these exact filenames. Until a photo is there, the page shows a "photo coming soon" placeholder.

| File | Where it shows |
|---|---|
| `images/chat-to-pdf.jpg` | Chat-to-PDF stop + classic page |
| `images/ios-app.jpg` | iOS companion app card |
| `images/tools.jpg` | Small tools & games card |
| `images/campus-app.jpg` | Campus reminder app card |
| `images/robotics.jpg` | VEX IQ robotics |
| `images/teaching.jpg` | Volunteer teaching |
| `images/video.jpg` | Video editing |

Landscape works best, around 1600px wide; compress to under 500 KB (for example with squoosh.app).

## Run locally

```bash
python3 -m http.server 5178
```

## Deploy

1. Push this folder to a new GitHub repo.
2. On vercel.com: **Add New → Project →** import the repo. Framework preset: **Other**. No build command.
3. Add your domain under **Settings → Domains**.
