# Sunpatch

Sunpatch is a four-season gardening game. Tend 12 beds over 24 days (4 seasons x 6 days).
Each season offers three seeds with different prices, growing times, and sale values
(Spring: Snap Pea / Carrot / Strawberry; Summer: Carrot / Tomato / Sugar Melon;
Autumn: Turnip / Carrot / Pumpkin; Winter: Turnip / Snow Leek / Ruffle Kale).
Soaking a bed provides two nights of moisture. Dry beds stall, and weeds and pests
block beds until cleared with the harvest tool. Sell crops for coins and score, with
a seasonal premium for the featured crop. The last day settles the basket and shows
the final score. WebAudio bleeps, no external files, no network requests.

## Play locally

Run `node serve.ts` from the entry directory with Node 22.18 or later.
Open `http://localhost:8080`.

- Click a seed or press **1–3**, then click an empty bed. **W** selects water.
  **H** selects harvest and clears weeds or pests before picking the crop.
- Use the **arrow keys** to move the cursor and **Enter** to tend a bed.
  Click a **Buy** button or press **B** with a seed selected.
- **S** sells the basket. **N** ends the day. **Space** pauses or resumes
  (Space also starts from the title / game-over screen). **R** restarts.
  **M** toggles sound.

## Screenshot scenes

All four are 1280x720 JPEGs captured in headless Chrome (Chrome 157) from the
local server, each under 256 KiB, each showing beds at several growth stages,
the watering can, the seed pouch, the harvest basket, and the season calendar.

| File | Query | Scene | JPEG bytes |
| --- | --- | --- | ---: |
| `1-start.jpg` | `?shot=start&seed=1` | Title screen and inherited spring garden | 177,017 |
| `2-sow.jpg` | `?shot=sow&seed=1` | Strawberry just sown in bed 10 | 177,508 |
| `3-grow.jpg` | `?shot=grow&seed=1` | Spring day 2, watering can over the growing strawberry in bed 3, sprout kept visible in bed 10 | 180,491 |
| `4-harvest.jpg` | `?shot=harvest&seed=1` | Spring day 4, harvest feedback, basket 4 peas / 2 carrots / 2 strawberries, sell +74 | 177,306 |

Each query freezes a deterministic frame (seed 1) and sets `window.__shotReady`
once painted.

## Local test results (verified 2026-12-02, final revision)

Codex built the game, but its sandbox cannot start Node or Chrome on this PC
(both fail at startup with Windows code `0xC0000142`, and headless Chrome fails
at Crashpad startup with `0xFFFF7001`). The checks below were run separately
over SSH, where Node and Chrome start normally.

- Logic test (`node test-world.mjs`, imports the real `world.js` / `shots.js` /
  `config.js`): **23/23 passed** — reset state, sow, water, soaked-bed refusal,
  harvest ready / unready refusal, buy, sell, weed appears day 2 and clears
  +3 score, full 24-day year ends with `over`, 28 harvested, score 607,
  reset after game over, all four shot scenes (start=title, sow/grow/harvest=
  play, grow has mid-growth crops, harvest basket value 74).
- Browser play-through (`node cdp-play.mjs`, Chrome DevTools Protocol, real
  keyboard/mouse events): **20/20 passed** — page loads, canvas 1280x720,
  Enter starts, mouse click sows, W + click waters, N ends the day, N does
  nothing while paused, Space resumes, 24 x N reaches "Year complete.
  Final score 0" (nothing harvested in that run), R restarts, all four shot
  URLs render with `__shotReady`, **zero external network requests**
  (only localhost game files), **zero failed requests**,
  **zero console errors / exceptions**.
- Screenshots: headless Chrome `--headless=new --window-size=1280,720
  --virtual-time-budget=5000 --screenshot=...png` per shot URL, converted
  with PIL to JPEG quality 85; all four visually inspected and confirmed to
  show the required elements. Chrome stderr logs contain no `CONSOLE` lines.
- Dossier: `set "MAKEFUN_OUTPUT_DIR=out" && node --experimental-strip-types
  main.ts` (run from the entry directory) exits silently on success and writes
  `out/dossier.json` (**989,330 bytes**, schema `makefun/dossier/v1`,
  cover 0, 4 images). The four image sha256 values were verified to match
  the four screenshots byte for byte, and the dossier text is the current
  Sunpatch source (11 files, 0 mentions of Block Dodger). A repeat run
  reproduces the dossier byte for byte. Note: on success `node main.ts`
  prints nothing; a refusal is printed to stderr. Use the quoted
  `set "MAKEFUN_OUTPUT_DIR=out"` form — an unquoted trailing space would
  create a stray `out ` directory.

## What was NOT done

No make.fun account, no Solana wallet, no GitHub push, no submission.
The entry stops at a locally testable state.
