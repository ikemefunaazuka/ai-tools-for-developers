# Day 2: Taste Skill, taken apart

[Taste Skill](https://github.com/Leonxlnx/taste-skill) teaches a coding agent to design better pages. A lot of people install it. When you do, Claude Code warns you that it *"can run commands for the rest of the session"*, and most of us just click yes. So I opened it, tested it, and built three pages with the same idea.

**See the three pages:** download the folder and double-click [`index.html`](index.html). There's nothing to install.

| Page | How it was made | Time | What Claude Code said it cost |
|---|---|---|---|
| [`a-prompt-only`](a-prompt-only/index.html) | One prompt, nothing else | about 4 minutes | $1.16 |
| [`b-taste-skill`](b-taste-skill/index.html) | The same prompt, plus "Use the design-taste-frontend skill" | about 39 minutes | $2.90 |
| [`c-full-stack`](c-full-stack/index.html) | Built with Claude over many rounds, with real 3D | much longer | not measured |

The prompt is in [`prompts/prompt.txt`](prompts/prompt.txt). A and B are exactly what came out of one fresh run each with Claude Opus 5.6. Nobody fixed them. **C is not a fair third contestant.** I kept going back and improving it, so don't compare it with the other two as if it came from one prompt.

## What I noticed

- **A is good.** It drew its own brewer and wrote a sensible order form. If you need something today, that's a good start.
- **B looks more like a real product page.** It wrote a small program to draw the glass, the steel and the wood. Drawing those pictures on my old graphics card, while the computer was busy with other work, is a big part of the 39 minutes.
- **B still has small problems.** Claude said so itself: on a very narrow phone with enlarged text the page is about 9 pixels too wide, and it couldn't confirm the copy button.
- It was one test with one prompt. Your result will be different.

## The five pieces

This is my own way of explaining it, not the names the skill uses.

| | Piece | What it does |
|---|---|---|
| 1 | Direction | The offer and the next step have to be clear in three seconds |
| 2 | Filter | Stops the usual AI look |
| 3 | Draw | `scripts/style.mjs` takes facts from your brief and suggests layouts that fit |
| 4 | Camera | Opens the page in a real browser, takes pictures and checks them |
| 5 | Gate | `scripts/gate.mjs` runs by itself when Claude says it's finished |

## Is the last piece dangerous?

It was fine in my test. I used version 2.6.0 on Windows, installed inside one project folder.

- On page B the gate ran both times Claude stopped. It finished without an error and wrote nothing.
- The file explains why: with no build waiting to be checked, it stops at once. It only does the full check when you ask for the skill's full kit.
- There is one open report, [#293](https://github.com/Leonxlnx/taste-skill/issues/293). In some setups the hook could run a `gate.mjs` that belongs to the project you opened, not the skill's own file. I could only make that happen by removing two settings that Claude Code gave the skill in my install. A fix, [#298](https://github.com/Leonxlnx/taste-skill/pull/298), was waiting on 25 December 2026.

So be careful with projects you downloaded from strangers, and update the skill when the fix is in. Before you install any skill, use the short checklist in [`GUIDE.md`](GUIDE.md).

## Liquid glass

The menu in page C bends whatever is behind it. If you only want that part, open [`glass-lab/index.html`](glass-lab/index.html). It's one small file, and [`GUIDE.md`](GUIDE.md) explains it. It bends in Chrome and Edge. Safari, iPhone and Firefox show a soft blur instead.

## Change page C

```bash
cd c-full-stack
npm install three esbuild
node build.mjs
```

| File | What's inside |
|---|---|
| `src/brewer.js` | The 3D brewer, made from shapes in code |
| `src/lens.js` | The glass, and the check for what your browser can do |
| `src/spring.js` | The movement you can catch halfway |
| `src/page.js` | Scrolling, pouring, the cup slider and the order sheet |

Plateau Glass and Plateau Roast are made up. Nothing is for sale, and no order goes anywhere. Credits and licences are in [`THIRD_PARTY.md`](THIRD_PARTY.md).
