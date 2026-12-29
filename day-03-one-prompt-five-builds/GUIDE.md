# Give an AI the same exam

This is what I send when you comment **FIVEBUILDS**: the exact prompts, the pass marks, all five results, and how to run the test on your own work.

## Copy the prompts

Every run got two parts, joined into one message.

1. [`prompts/0-same-for-all.txt`](prompts/0-same-for-all.txt) goes first. It never changes.
2. Then one of these: [`1-landing-page`](prompts/1-landing-page.txt), [`2-dashboard`](prompts/2-dashboard.txt), [`3-3d-scene`](prompts/3-3d-scene.txt), [`4-sketch-to-app`](prompts/4-sketch-to-app.txt), [`5-physics`](prompts/5-physics.txt).

Builds 2, 3 and 4 also need a file from [`inputs/`](inputs). All five need [`inputs/look.mjs`](inputs/look.mjs), which lets Claude open its own page in a hidden browser and look at it.

## Run it yourself

```bash
mkdir my-run
cp inputs/look.mjs inputs/orders.csv my-run/
cd my-run
npm install puppeteer
claude --model claude-opus-5-6
```

Paste the two parts as one message, then don't send another one. That's the hard part.

Two things from my own mistake:

- **Let it see its work.** On my first start, my settings refused every browser command, so it couldn't look at anything. I stopped and started all five again.
- **Set a spending limit** if you pay by use. I used `--max-budget-usd 15` for each run. It works when you run Claude Code with `-p`.

## Mark it before you like it

Write your marks before the run. Once you've seen a pretty page, it's hard to be fair to it.

A good mark is something you can check with a yes or a no:

| Hard to mark | Easy to mark |
|---|---|
| The dashboard is accurate | The total after refunds is exactly 8,648 |
| The form works | A phone number that says "call me" is refused |
| It works on phones | Nothing runs off the side at 360 pixels wide |
| It's safe to click | It says "this is a demo, nothing was sent" |

Take them from your own prompt. If you didn't ask for it, don't mark it.

Then hide something in the input and don't mention it. My order file had 7 repeated rows, 15 dates the other way round and one empty month. All the prompt said was "check it before you chart it".

## Use it for your own work

Change the five builds to five things you did last week, and keep the first part of the prompt. Its last line asks for a plain report of what works and what doesn't. Read that report next to your marks.

One run is one run. Mine could have gone better or worse on another day, and yours will be different.
