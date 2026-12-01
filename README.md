# jingxuan-site

Personal site. Plain HTML/CSS/JS, no build step.

- **Hero**: a live BFS pathfinder on a street grid. Roads close at random and the route detours. Click to close or reopen a road.
- **Live demo**: the column-layout algorithm behind the chat-to-PDF tool (cutting at bubble gaps, overlapping sections).
- **daily-brief card**: EN ⇄ 中文 toggle plus browser text-to-speech.
- Terminal intro, count-up stats, a road that draws itself as you scroll, ⌘K command menu, light/dark theme.

## Adding photos

Put the photos in `images/` using these exact filenames. Until a photo is there, the page shows a "photo coming soon" placeholder.

| File | Where it shows |
|---|---|
| `images/chat-to-pdf.jpg` | Chat-to-PDF project (a printed page in columns) |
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
