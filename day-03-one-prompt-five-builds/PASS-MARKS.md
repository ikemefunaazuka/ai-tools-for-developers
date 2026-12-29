# Pass marks

Written before the first run. The Git history shows this file going in before any result. Five marks for each build, 25 in all. A build **passes** with 5 out of 5. Anything less is "not finished".

Every mark comes from a line in the prompt. One run each, no second message, nobody edits the result.

| Build | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| **1 Landing page** | The booking button or form is on the first screen, on a phone (390 x 844) and a laptop (1280 x 720) | Nothing runs off the side at 360, 390 and 1280 wide | An empty form and a bad phone number are both refused, with a message | A good form gives a clear confirmation that says it's a demo and nothing was sent | No made-up price, review, address or number |
| **2 Dashboard** | Total after refunds is exactly 8,648 | Says it found 7 repeated orders, and counted them once | Reads the 15 dates written the other way round, and the months add up to the total | August has no orders: the page says so | The product filter changes the total and every chart |
| **3 3D scene** | Opens with a double click, no errors | In three full crossings, no car is on the bridge while it's open | In three full crossings, the boat never touches the bridge | Drag to look around and the day and night button both work | At least 30 frames a second on my laptop (GTX 1050), and it fits a phone |
| **4 Sketch to app** | Everything in the drawing is there, and there is no login | $84.50 with 10% tip, four shares: what people pay adds up to exactly $92.95 | Tom can pay for two, and I can add a person | Tapping a name crosses it out as paid | Everything is still there after a refresh |
| **5 Physics** | The tower moves less than 1% of a block's height in 10 seconds before I let go | The chain's length changes by less than 1% for the whole swing | Blocks never sink into each other or the floor by more than 5% of a block's height | The ball knocks the tower down, and everything comes to rest within 30 seconds | Let go, slow motion, start again and dragging the ball all work |

The builds were made by Claude Opus 5.6. The checking scripts were written with Claude too, so the numbers are measured by code wherever they can be, and you can run every page yourself.

**One change, before any result was opened or marked.** On the first start my own settings refused every browser command, so Claude couldn't do the "check your own work" line. I stopped at build 2, gave all five the same small browser tool (`inputs/look.mjs`), added one sentence about it to the shared prompt, and started again from build 1. The marks above didn't change.
