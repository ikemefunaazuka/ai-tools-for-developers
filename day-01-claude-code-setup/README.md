# Day 1: My Claude Code setup for web apps

I gave Claude the same prompt twice. The first time it worked on its own. The second time it had two design skills to follow.
Both pages are here, so open them side by side and judge for yourself.

| Page | What Claude had |
|---|---|
| [`without-skills/index.html`](without-skills/index.html) | Only the prompt |
| [`with-skills/index.html`](with-skills/index.html) | The prompt, plus Taste Skill and Emil Kowalski's design engineering skill |

The prompt is in [`prompt.txt`](prompt.txt). For the second page I also told Claude which two skills to use. Download the folder and double-click each page. There's nothing to install.

## What I noticed

The page without skills isn't bad. It's just simpler. The one with skills has a box you can open and close, drawings of how heat
changes a coffee bean, and more care in the small details. It's also about twice as long.

It was one test with one prompt, so don't treat it as proof. Try it on your own idea.

## The skills

A skill is a folder of instructions that Claude reads before it starts. **Read a skill before you install it.** It's a file from
somebody else, and some of them come with scripts.

| Skill | What I'd use it for | Install |
|---|---|---|
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | Choosing a design direction that fits the brief | `npx skills add Leonxlnx/taste-skill --skill design-taste-frontend` |
| [Emil Kowalski's skills](https://github.com/emilkowalski/skills) | Buttons, motion, Apple-style glass, and mobile apps | `npx skills@latest add emilkowalski/skills` |
| [Impeccable](https://github.com/pbakaus/impeccable) | Checking a page for design mistakes, then the final polish | `npx impeccable install` |

## Making it ready for real users

A pretty page can still break, so make Claude prove its work:

1. **Write a short `CLAUDE.md`** with your rules and your test command. There's an example in [`CLAUDE.example.md`](CLAUDE.example.md).
2. **Use plan mode** (`Shift+Tab`, or type `/plan`), so you see the plan before any file changes.
3. **Add [Playwright](https://github.com/microsoft/playwright-mcp)**, so Claude can open your site in a real browser and check it:
   `claude mcp add playwright npx @playwright/mcp@latest`

Plateau Roast is a made-up coffee brand. The order forms don't send anything anywhere.
