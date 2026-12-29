# Day 3: one prompt, five builds, marked like an exam

Every new AI model comes with amazing demos. What I always want to know is: did that work the first time?

So on 29 December 2026 I gave Claude Opus 5.6 five jobs. Each one got a single prompt, and I never sent a second message. I wrote [the pass marks](PASS-MARKS.md) before the first run, five for each build, and saved them in Git.

**Open any result:** download the folder and double-click an `index.html`. There's nothing to install.

| Build | Marks | Time | Cost | Open it |
|---|---|---|---|---|
| 1. Landing page | 5 of 5 | 5.8 min | $1.42 | [`results/1-landing-page`](results/1-landing-page) |
| 2. Sales dashboard | 5 of 5 | 3.0 min | $0.88 | [`results/2-dashboard`](results/2-dashboard) |
| 3. 3D harbour | 5 of 5 | 20.3 min | $3.62 | [`results/3-3d-scene`](results/3-3d-scene) |
| 4. Sketch to app | 5 of 5 | 3.4 min | $0.78 | [`results/4-sketch-to-app`](results/4-sketch-to-app) |
| 5. Wrecking ball | 5 of 5 | 8.6 min | $1.38 | [`results/5-physics`](results/5-physics) |
| **All five** | **25 of 25** | **41.1 min** | **$8.08** | |

The time is from pressing Enter to the final answer. The cost is what Claude Code reported at API prices. I ran them on a subscription.

## What I noticed

- **The harbour tested itself.** It ran 30 minutes of pretend traffic through its own bridge before it answered: 51 openings, and no car on an open bridge. I measured three crossings of my own, 5,391 frames, and found the same at 60 frames a second on a GTX 1050.
- **The landing page knew the time.** Moth opens at night. I opened it after eight in the evening, and the form offered me tomorrow night.
- **The wrecking ball looked too good.** The tower didn't move at all before I let go, because the page only starts the physics when you press the button. My prompt allows that. I ran its physics without the freeze anyway, and in 10 seconds the tower moved 0.045% of a block's height. It stands up by itself.
- **It isn't all perfect.** On an upright phone the wrecking ball looks small, with empty space around it. The chain works like a stiff rod, so it never goes slack. In the bill app you can't edit a name, only remove it and add it again. None of that was in my marks.
- A full score also means my marks could have been harder. If you make a tougher set, I'd like to see it.

## Before you trust my numbers

- It's one run each. Run them again and you'll get something different.
- **I started twice.** The first time, my own settings refused every browser command, so Claude couldn't look at its work. I stopped at build 2 without opening any result, gave all five the same small tool ([`inputs/look.mjs`](inputs/look.mjs)) and began again from build 1. The marks stayed the same. The Git history shows both steps.
- Claude also helped me write the checking scripts. That's why the marks are things you can count, and why the pages and the checks are both here.
- Each session started clean: no memory, no web search, and only the skills and plugins that come with Claude Code. None of mine were loaded. Build 2 did use Claude Code's own chart skill. It could write files, run Node and open its page in a hidden browser.
- The files in [`results/`](results) are exactly what came out. Nobody edited them.

## Check them yourself

```bash
npm install puppeteer
node checks/1-landing-page.mjs results/1-landing-page/index.html pictures
node checks/2-dashboard.mjs results/2-dashboard/index.html inputs/orders.csv
node checks/3-harbour.mjs results/3-3d-scene/index.html pictures
node checks/3-controls.mjs results/3-3d-scene/index.html pictures
node checks/4-split-it.mjs results/4-sketch-to-app/index.html pictures
node checks/5-physics.mjs results/5-physics/index.html
node checks/5-controls.mjs results/5-physics/index.html pictures
```

| Folder | What's inside |
|---|---|
| [`prompts/`](prompts) | The exact words. File 0 goes in front of every other one |
| [`inputs/`](inputs) | The order file, the drawing, three.js and the browser tool |
| [`results/`](results) | The five pages, untouched |
| [`checks/`](checks) | The scripts that measured them |
| [`GUIDE.md`](GUIDE.md) | How to give an AI the same exam with your own work |

Credits and licences are in [`THIRD_PARTY.md`](THIRD_PARTY.md).
