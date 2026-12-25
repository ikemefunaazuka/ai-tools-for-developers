# Liquid glass in one small file

This is what I send when you comment **GLASS**. It's one HTML file with nothing to install: [`glass-lab/index.html`](glass-lab/index.html).

## How it works

Glass does two things. It blurs a little, and near the edge it bends what's behind it. The blur is ordinary CSS. The bend comes from an SVG filter that moves pixels, and one line of CSS puts it on whatever is behind the element:

```css
.can-bend .glass { backdrop-filter: url(#lens) blur(1px); }
```

The `#lens` filter holds a small picture. Its red says how far to push each pixel left or right, and its green says how far up or down. The middle is set to halfway, which means "don't move", so your text stays readable.

## Use it on your own page

1. Copy the `<svg>` filter and the script from `glass-lab/index.html`.
2. Put the glass class on a menu, a button or a small control.
3. Keep something interesting behind it. Glass over a plain background just looks grey.
4. Make the picture the same size as the element. If the element changes size, build it again.

## What you'll see in each browser

| Browser | Result |
|---|---|
| Chrome and Edge on a computer | It bends |
| Safari, iPhone, Firefox | A soft blur with a bright edge. They don't support the bending part yet (I read this in December 2026, so check again) |
| Anyone who asks their device for less transparency | A solid colour |

Never test it only on your own laptop. Turn the bend off and look at the page again: it should still be easy to use.

## Where not to use it

- Long text. It gets tiring to read.
- Every card on the page. One or two pieces of glass feel special.
- Big areas on slow phones. The browser redraws it whenever the page behind it moves.

## Check these five things before you install any skill

1. Who wrote it, and is the repo the real one?
2. Is there a `scripts` folder? Open it.
3. Does `SKILL.md` have a `hooks` part at the top? Those commands run by themselves.
4. What does Claude Code say when it asks you to approve the skill? Read the last line.
5. Try it in an empty folder first, not in your work project.

This is inspired by Apple's Liquid Glass design. It isn't made by Apple, and it doesn't use their code.
