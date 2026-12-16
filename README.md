# jingxuan-site

My portfolio: the eight projects on my GitHub, told by one cloud of characters. Every particle is a real letter, digit or Chinese character, and the cloud turns into something different for each project: a page being scanned, a globe, a storm of noise, a surface, a clock, a chart, a sound wave, a landmark.

Plain HTML, CSS and JavaScript with WebGL2. No framework, no build step.

| File | What it holds |
|---|---|
| `content.js` | Every word about the projects. Edit here. |
| `shapes.js` | The shapes the cloud can take |
| `cloud.js` | The particle engine: springs, pointer, drawing |
| `main.js` | Builds the page, ties the cloud to the scroll |
| `land.js` | World land mask for the globe |
| `shots/` | Screenshots, 1600 px wide WebP |

Keys `1` to `8` jump to a project. With "reduce motion" on, shapes appear without flying. Without WebGL the page still works as text and screenshots.

## Add a project

1. Add an entry to `content.js`. Copy an existing one.
2. Pick a `shape` from `shapes.js`, or write a new one with a `build` function.
3. Put a screenshot in `shots/`.

## Run locally

```bash
python3 -m http.server 5178
```

Vercel deploys the folder as is.
