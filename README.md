# jingxuan-site

My portfolio: the eight projects on my GitHub, told by one cloud of characters. Every particle is a real letter, digit or Chinese character, and the cloud turns into something different for each project: a page being scanned, a globe, a storm of noise, a surface, a clock, a chart, a sound wave, a landmark. After the projects it becomes a year of GitHub activity, one tower per day.

Plain HTML, CSS and JavaScript with WebGL2. No framework, no build step.

| File | What it holds |
|---|---|
| `content.js` | Every word about the projects. Edit here. |
| `shapes.js` | The shapes the cloud can take |
| `cloud.js` | The particle engine: springs, pointer, drawing |
| `main.js` | Builds the page, ties the cloud to the scroll |
| `api/year.mjs` | Reads my GitHub activity for the calendar, cached for six hours |
| `year.js` | A saved copy of that activity, used if the live one fails |
| `land.js` | World land mask for the globe |
| `shots/` | Screenshots, 1600 px wide WebP, and `share.jpg` for link previews |

Keys `1` to `8` jump to a project. With "reduce motion" on, shapes appear without flying. Without WebGL the page still works as text and screenshots.

## Add a project

1. Add an entry to `content.js`. Copy an existing one.
2. Pick a `shape` from `shapes.js`, or write a new one with a `build` function.
3. Put a screenshot in `shots/`.

## Run locally

```bash
python3 -m http.server 5178
```

Vercel deploys the folder as is and runs `api/year.mjs` as a function. Locally there is no function, so the calendar shows the saved copy.
