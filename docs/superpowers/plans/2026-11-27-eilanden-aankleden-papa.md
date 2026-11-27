# Islands, Vehicles, Dress-up Anchors and Papa Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rainbow Island gets more islands (earned by words, sums and every 10 rounds), travel between them by boat, red plane or motorbike over a rainbow bridge, dress-up items on proper anchors (helmet over the head, necklace and new collar on the neck, yarn in the paw, mouse in the mouth), and Papa with the helicopter, without losing anything in Wyne's save.

**Architecture:** Land is pure math in `src/game/islands.ts` (points to a list of island sizes). The save moves from `profile.island` to `profile.islands` (schema 3) with a lossless migration. The scene keeps showing one island at a time; travel is an animation in the scene followed by swapping size and blocks. Dress-up gets new mounts in `content/looks.ts` and anchors in `scene/dressup.ts`. Papa is ported from Kit Nugget Eiland.

**Tech Stack:** Vite + TypeScript vanilla, Three.js, Vitest. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-11-27-eilanden-aankleden-papa-design.md`

## Global Constraints

- All in-game text in simple Dutch, short sentences. Always "Katrien", she/her ("zij/haar"), never "de kat", never "Kit Nugget", never "hij/hem/zijn" about Katrien. No em-dashes in game text. Code and comments in English.
- Never punishing: no red, no buzzer, no lives. No visible time pressure on questions.
- No new dependencies.
- Storage key `rainbow-island.v1`; `SCHEMA_VERSION` goes from 2 to 3. `migrate()` never throws and never drops data from a schema-2 save.
- Land: word (learned or almost) = 2 points, automated fact = 1 point, every 10 rounds since the update = 10 points; 10 points per strip.
- Island 1: 4x4 to 13x13 (18 strips). Island 2 and later: 4x4 to 8x8 (8 strips). Fill in order; no limit on the number of islands. Land never goes away.
- Rounds and days for islands, vehicles and the collar count from the update (`roundsBase`, `daysBase` stored at migration).
- Vehicles: `boot` from the start, `vliegtuig` after 10 rounds since the update, `motor` after 5 play days since the update (rides over a rainbow bridge).
- Island names in order: Regenboogeiland, Zonnetjeseiland, Sterreneiland, Bloemeneiland, Hartjeseiland, Wolkjeseiland, Schelpeneiland, Snoepjeseiland, then "Eiland 9", "Eiland 10", ...
- Blocks, furniture, treats and build time are shared over all islands. Lighthouses stay on island 1.
- Buttons at least 64 px. Screenshots at 820x1180, 1180x820 and 390x844 with no clipped text and no scrollbars.

## Review Focus

1. Wyne's first start after the update with island 1 already full: island 2 must exist right away, and her blocks, outfit and lighthouses stay on island 1 (fixture test in Task 2, app test in Task 3).
2. Building on island 2: blocks go into island 2 only, and island 1's blocks stay untouched when she travels back (test in Task 3).
3. Lots of points at once (e.g. a new word list): several islands appear in one go, each with its own name, and none is skipped (test in Task 1 and Task 3).
4. Tapping a travel button twice, or leaving the screen during the trip: there must be exactly one trip and no half-swapped island (guard in Task 5, test of `travelTo` in Task 3).
5. An outfit with neck, paw or mouth items on the `sleep` sprite (which has no anchor there): nothing is drawn there and nothing crashes (test in Task 6).

---

### Task 1: Land math for many islands

**Files:**
- Create: `src/game/islands.ts`
- Test: `src/game/islands.test.ts`
- Modify: `src/game/island.ts` (let `sizeForStep` take a max size)

**Interfaces:**
- Produces:
  - `FIRST_MAX = 13`, `NEXT_MAX = 8`, `ROUNDS_PER_STRIP = 10`
  - `landPoints(words: number, facts: number, roundsSince: number): number`
  - `islandSteps(points: number): number[]`: steps per island, in order. Always at least one entry. A last entry of 0 means a fresh 4x4 island.
  - `sizeForStep(step: number, max = MAX_SIZE): IslandSize` in `island.ts` (the default keeps the current callers working)
  - `islandSizeAt(index: number, step: number): IslandSize`: uses `FIRST_MAX` for index 0, otherwise `NEXT_MAX`
  - `ISLAND_NAMES: string[]`, `islandName(index: number): string`
  - `growthInfo(points: number, almostPoints: number, roundsSince: number): { fill: number; wordsToGo: number; factsToGo: number; roundsToGo: number }`: the bar for the newest island. Same half-fill rule as `growthProgress`. `roundsToGo = 10 - (roundsSince % 10)`: the next 10-point chunk from rounds always completes a strip.

- [ ] **Step 1: Write the failing tests**

```ts
test('points: words 2, facts 1, rounds 10 per 10', () => {
  expect(landPoints(5, 0, 0)).toBe(10)
  expect(landPoints(0, 7, 0)).toBe(7)
  expect(landPoints(0, 0, 19)).toBe(10)
  expect(landPoints(0, 0, 20)).toBe(20)
})
test('first island fills before the second appears', () => {
  expect(islandSteps(0)).toEqual([0])
  expect(islandSteps(179)).toEqual([17])
  expect(islandSteps(180)).toEqual([18, 0])
  expect(islandSteps(210)).toEqual([18, 3])
})
test('later islands stop at 8x8 and the next one starts', () => {
  expect(islandSteps(180 + 80)).toEqual([18, 8, 0])
  expect(islandSteps(180 + 80 * 3 + 25)).toEqual([18, 8, 8, 8, 2])
  expect(islandSizeAt(1, 8)).toEqual({ w: 8, d: 8, step: 8 })
  expect(islandSizeAt(0, 18)).toEqual({ w: 13, d: 13, step: 18 })
})
test('names run out into numbers', () => {
  expect(islandName(0)).toBe('Regenboogeiland')
  expect(islandName(7)).toBe('Snoepjeseiland')
  expect(islandName(8)).toBe('Eiland 9')
})
test('growth bar counts words, facts and rounds to the next strip', () => {
  const g = growthInfo(180 + 4, 0, 3) // island 2, 4 points into the first strip, 3 rounds since the last round-chunk
  expect(g.wordsToGo).toBe(3)
  expect(g.factsToGo).toBe(6)
  expect(g.roundsToGo).toBe(7)
  expect(g.fill).toBeCloseTo(0.4)
})
```

- [ ] **Step 2: Run the tests and check that they fail.** Run `npx vitest run src/game/islands.test.ts`. Expected: FAIL (the module does not exist yet).
- [ ] **Step 3: Implement `islands.ts`, and add the `max` parameter to `sizeForStep`.** `islandSteps`: take 180 points for island 0, then 80 points per later island. The remainder is the step of the last island. `growthInfo` works on `points % 10`, the same way as `growthProgress`. Leave `islandSize`/`growthProgress` in place until Task 3 removes their last callers.
- [ ] **Step 4: Run the tests and check that they pass.** Run `npx vitest run src/game`. Expected: PASS, and `game.test.ts` still green.
- [ ] **Step 5: Commit.** Message: `Land math for many islands: words, facts and every 10 rounds`.

### Task 2: Save schema 3 with lossless migration

**Files:**
- Modify: `src/storage/schema.ts`
- Create: `src/storage/fixtures/save-v2-full.json` (island 1 full: all 55 words learned plus 100 automated facts = 210 points, `seenStep: 18`), `src/storage/fixtures/save-v2-small.json` (a few words, `seenStep: 3`). Both have blocks and furniture with `rot`, lighthouses `['engels_familie']`, `look.hats: ['helmet','crown','yarn','ketting']`, a cape, tests, tafels and `stats.rounds: 64`, `days.played: 21`.
- Test: `src/storage/schema.test.ts`
- Modify every user of `profile.island`: `src/app.ts`, `src/ui/result.ts`, `src/ui/bouwen.ts`, `src/ui/roam.ts`

**Interfaces:**
- Produces in `schema.ts`:
  - `interface Island { naam: string; blocks: PlacedBlock[]; seenStep: number; lighthouses: string[] }`
  - `interface Islands { list: Island[]; current: number; roundsBase: number; daysBase: number; vehicles: VehicleId[] }`
  - `type VehicleId = 'boot' | 'vliegtuig' | 'motor'`
  - `Profile.islands: Islands`. `Profile.island` is removed.
  - `currentIsland(p: Profile): Island`: clamps `current` into range.
  - `SCHEMA_VERSION = 3`
- Migration: a schema-1 or schema-2 `island` becomes `list[0]` with `naam: 'Regenboogeiland'`. Then `current: 0`, `roundsBase: stats.rounds`, `daysBase: days.played`, `vehicles: ['boot']`. A schema-3 `islands` is revived field by field: unknown vehicle ids are dropped, `boot` is always kept, `list` is never empty, and every island gets the same block revival as now.

- [ ] **Step 1: Write the failing tests.**
  - `full v2 save keeps everything`: migrate the fixture and compare. `islands.list[0].blocks` equals the fixture's `island.blocks` (deep), `seenStep` is 18, lighthouses are the same, and `look`, `words`, `tafels`, `inventory`, `tests`, `days`, `stats`, `buildTime` and `settings` deep-equal the fixture. `roundsBase` is 64, `daysBase` is 21, `vehicles` is `['boot']`, `current` is 0.
  - `small v2 save`: the same checks.
  - `migrate is idempotent`: `migrate(migrate(fixture))` deep-equals `migrate(fixture)`.
  - `broken saves do not throw`: for each of `null`, `{}`, `{profiles:{wyne:{islands:{list:[], current: 9, vehicles:['ufo']}}}}`, the result has one island, `current` 0 and vehicles `['boot']`.
- [ ] **Step 2: Run the tests and check that they fail.** Run `npx vitest run src/storage`. Expected: FAIL.
- [ ] **Step 3: Implement the schema and the migration.** Then replace every `p.island` with `currentIsland(p)`, except for lighthouses, which use `p.islands.list[0].lighthouses`. `emptyProfile()` gets one island, `roundsBase` 0 and `daysBase` 0.
- [ ] **Step 4: Run all tests and the type check.** Run `npx vitest run && npx tsc --noEmit`. Expected: all PASS, no type errors.
- [ ] **Step 5: Commit.** Message: `Schema 3: islands list with lossless migration from schema 2`.

### Task 3: App logic for islands and vehicles

**Files:**
- Create: `src/game/vehicles.ts`, `src/game/vehicles.test.ts`
- Modify: `src/app.ts` (`growTotal` callers, `syncIsland`, new methods), `src/ui/common.ts` (`growthBar`), `src/ui/result.ts` (toasts)
- Test: `src/game/islandflow.test.ts` (tests the pure helpers below, so no DOM is needed)

**Interfaces:**
- Consumes: Task 1 (`landPoints`, `islandSteps`, `islandSizeAt`, `islandName`, `growthInfo`), Task 2 (`Islands`, `VehicleId`, `currentIsland`).
- Produces:
  - `vehicles.ts`:
    - `VEHICLES: { id: VehicleId; naam: string; unlock: { kind: 'rounds' | 'days' | 'start'; at: number } }[]`, with naam 'Bootje', 'Rood vliegtuigje' and 'Motor'.
    - `earnedVehicles(roundsSince: number, daysSince: number): VehicleId[]`
    - `vehicleLockedText(id): string`, e.g. "na 10 rondes" or "na 5 dagen spelen".
  - `islandflow.ts` (in `src/game/`):
    - `addNewIslands(islands: Islands, steps: number[]): { islands: Islands; added: number[] }`. It appends missing islands with their names and never removes one.
    - `newVehicles(islands: Islands, earned: VehicleId[]): { islands: Islands; added: VehicleId[] }`
  - `App` methods:
    - `landPointsNow(): number`
    - `syncIsland(animate: boolean): boolean`, now for the current island. It uses that island's `seenStep` and `islandSizeAt(current, step)`.
    - `claimProgress(): { islands: number[]; vehicles: VehicleId[] }`. Called after each round (in the round and sums flows, where `stats.rounds++` happens). It stores the new islands and vehicles and returns what is new.
    - `travelTo(index: number, vehicle: VehicleId): Promise<void>`. It rejects an unknown index or a locked vehicle and does nothing then. If a trip is already running, it returns that same promise. It sets `current`, calls the scene travel (Task 4), then `syncIsland(false)` and `pushPlaced()`.
  - `growthBar` label for words: `Nog ${wordsToGo} woorden of ${roundsToGo} rondes, dan groeit het eiland`. Use the singular form for 1 (`woord`, `ronde`). For sums: `Nog ${factsToGo} sommen of ${roundsToGo} rondes, dan groeit het eiland`.
  - Result screen: for a new island, the toast `Er is een nieuw eiland: ${naam}!` and a button `⛵ Ga erheen`, which travels there with `boot`. For a new vehicle, the toast `Je hebt een ${naam.toLowerCase()}!`, or for the motor `Je hebt een motor! Hij rijdt over een regenboogbrug.`
- [ ] **Step 1: Write the failing tests.**
  - `earnedVehicles(0,0)` is `['boot']`. `earnedVehicles(10,4)` is `['boot','vliegtuig']`. `earnedVehicles(9,5)` is `['boot','motor']`.
  - `addNewIslands` with `steps [18, 8, 2]` on a list of one adds indexes `[1, 2]`, named Zonnetjeseiland and Sterreneiland, and keeps `list[0]` identical (`toBe` on the blocks array).
  - `addNewIslands` with fewer steps than the list removes nothing.
  - Building flow: given islands with `current: 1`, pushing a block into `currentIsland(p).blocks` leaves `list[0].blocks` unchanged.
- [ ] **Step 2: Run the tests and check that they fail.**
- [ ] **Step 3: Implement the pure helpers, then the App wiring.** `growTotal` stays the word count. `landPointsNow` combines it with `factTotals().auto` and `stats.rounds - roundsBase`.
- [ ] **Step 4: Run the tests and the type check.** Run `npx vitest run && npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 5: Run the simulation.** Extend `src/game/sim.test.ts` with a case that plays on after all words and sums are learned, at 2 rounds a day for 90 days. It asserts that at least 2 islands were added after island 1. Expected: PASS.
- [ ] **Step 6: Commit.** Message: `New islands and vehicles earned after rounds; growth bar counts rounds`.

### Task 4: Scene: far islands, vehicles and the trip

**Files:**
- Create: `src/scene/vehicles.ts` (`buildBoot`, `buildVliegtuig` (red), `buildMotor`, `buildRegenboogbrug(length: number)`), built from Three.js primitives in the style of `buildBoat` in `animals.ts` and the helicopter in `visitors.ts` (Task 7)
- Modify: `src/scene/scene.ts`

**Interfaces:**
- Consumes: `VehicleId` (Task 2).
- Produces on `IslandScene`:
  - `setFarIslands(islands: { w: number; d: number }[]): void`: low, plain island shapes far out in the water around the current island, with no blocks on them. Calling it again replaces them. The cost is at most a few draw calls in total.
  - `travel(vehicle: VehicleId, to: { w: number; d: number }, swap: () => void): Promise<void>`: Katrien gets in at the shore. The vehicle goes about 3 s over the water or through the air (the motor rides a rainbow bridge that grows across the water first). Halfway, with the camera looking at the water or sky, `swap()` runs and the island takes the new size via `setIslandSize(w, d, false)`. Then the vehicle arrives and Katrien gets out on the new island. It works for the 3D cat and for the sprite fallback (the sprite rides on top of the vehicle).
- [ ] **Step 1: Build the vehicles and `setFarIslands`.** Check them visually with a temporary screenshot step that calls `setFarIslands([{w:6,d:6},{w:4,d:4}])`.
- [ ] **Step 2: Implement `travel`.** Use the existing `this.anim.run` and `bezier` helpers, as `animalArrives` does.
- [ ] **Step 3: Type check.** Run `npx tsc --noEmit` and `npx vitest run`. Expected: PASS.
- [ ] **Step 4: Commit.** Message: `Scene: far islands, boat, red plane, motorbike over a rainbow bridge, travel animation`.

### Task 5: Travel screen

**Files:**
- Create: `src/ui/reizen.ts`
- Modify: `src/app.ts` (`ScreenId` gets `'reizen'`, registered like `'aankleden'`), `src/ui/menu.ts` (button `🧭 Reizen`, shown only when `islands.list.length >= 2`, placed after `🧱 Bouwen`), `src/style.css`

**Interfaces:**
- Consumes: `App.travelTo`, `islandName`, `VEHICLES`, `vehicleLockedText` (Task 3).
- Produces: `reizenScreen(app: App): Screen`. The screen has a top bar (`← Terug`, title `Reizen`) and two rows of large buttons (64 px or more):
  - Row 1, "Waar wil je heen?": one button per island with its name and size. The current island is marked "Hier ben je".
  - Row 2, "Hoe ga je?": the vehicles. A locked vehicle shows 🔒 and its unlock text.

  A tap on an island with a vehicle chosen starts the trip. All buttons are disabled at once, the sheet hides during the trip, and the screen goes back to `menu` when the trip is done. The default vehicle is the last one used, or `boot`. *Builder's call:* whether the choice is one tap or two.
- [ ] **Step 1: Build the screen and the menu button.**
- [ ] **Step 2: Add screenshot steps.** In `scripts/screenshots.mjs`, seed a save with 3 islands and all vehicles. Steps: `reizen`, `reizen-boot`, `reizen-vliegtuig`, `reizen-motor` (each mid-trip) and `eiland-2` (after arriving). Run `node scripts/screenshots.mjs` and check all three sizes: no clipped text, no scrollbars.
- [ ] **Step 3: Commit.** Message: `Travel screen: pick an island and a vehicle`.

### Task 6: Dress-up anchors and the collar

**Files:**
- Modify: `src/content/looks.ts`, `src/scene/dressup.ts`, `src/scene/dressart.ts`, `src/scene/cat.ts` (accessory layout constants, if the canvas needs room below the head), `src/ui/aankleden.ts`, `src/app.ts` (`lookProgress`)
- Test: `src/content/looks.test.ts`

**Interfaces:**
- Produces:
  - `type HatMount = 'head' | 'face' | 'over' | 'neck' | 'paw' | 'mouth'`
  - Mounts: `helmet` goes to `over`, `ketting` to `neck`, `yarn` to `paw`, `mouse-toy` to `mouth`. The new item `{ id: 'halsband', naam: 'Halsband', source: 'draw', mount: 'neck', unlock: { kind: 'newDays', at: 3 } }` gets a painter in `dressart.ts`: a pink collar with a small heart.
  - `LookProgress.newDays: number` (`days.played - daysBase`). `lockedText` for `newDays` is `nog ${at} dagen spelen`.
  - `toggleItem(look: Look, id: string): Look`. Turning an item on removes the other items on the same mount when the mount is `neck`, `paw` or `mouth`. Turning on `over` removes all `head` items, and turning on a `head` item removes the `over` item. Turning an item off only removes that item.
  - `visibleHats(hats: string[], sprite: SpriteAnchors): string[]`. It drops `head` items while an `over` item is on, and drops items whose mount the sprite has no anchor for.
  - `Anchor` gains `paw?: {x, y, rot}` and `mouth?: {x, y}`, measured on `beg`, `jump`, `sleep` and `confetti`. `over` is centred between `head` and `face`, about 1.5 head widths across. `neck` already exists on 3 sprites. Measure `sleep` only where the art shows it.
  - The 3D accessory canvas places `over`, `neck`, `mouth` and `paw` relative to the virtual head (the spec says all five items go on the 3D model). Cape stays sprite-only.
  - `aankleden.ts`: the hat panel becomes three panels, "Op haar kop", "Om haar nek" and "In haar bek en pootje", and they all use `toggleItem`. The text "Je mag er meer kiezen." stays only under "Op haar kop". The migration and `sanitiseLook` do not change `look.hats` (spec section 4).
- [ ] **Step 1: Write the failing tests.**
  - `toggleItem({hats:['ketting']}, 'halsband').hats` is `['halsband']`.
  - `toggleItem({hats:['crown','zonnebril']}, 'helmet').hats` is `['zonnebril','helmet']`.
  - `toggleItem({hats:['helmet']}, 'crown').hats` is `['crown']`.
  - `toggleItem({hats:['helmet','crown','yarn','ketting']}, 'yarn').hats` is `['helmet','crown','ketting']`.
  - `visibleHats(['helmet','crown','yarn','ketting'], sleepAnchors)` has no `crown`, and drops `yarn` and `ketting` unless `sleep` has those anchors.
  - `sanitiseLook` keeps `['helmet','crown','yarn','ketting']` unchanged for a progress that has them unlocked.
- [ ] **Step 2: Run the tests and check that they fail.**
- [ ] **Step 3: Implement it.** `compose()` and `accessoryCanvas()` draw `visibleHats(...)` in mount order: neck, paw, mouth, face, head, over.
- [ ] **Step 4: Run the tests and add screenshot steps.** Run `npx vitest run`. Add the steps `aankleden-helm`, `aankleden-nek` (ketting, then halsband) and `aankleden-wol-muis`, for every sprite pose in the dress-up preview and on 3D. Check that the helmet covers the head with the face visible, the necklace lies round the neck, the yarn sits at the front paw and the mouse hangs from the mouth.
- [ ] **Step 5: Commit.** Message: `Dress-up: helmet over the head, necklace and new collar on the neck, yarn in her paw, mouse in her mouth`.

### Task 7: Papa with the helicopter

**Files:**
- Copy from `/Users/roelandp/Code/Claude/projects/kitnugget-eiland`: `public/models/papa.glb`, `src/scene/visitors.ts` (Papa and helicopter only; no plush), and the `.double` CSS block from `src/style.css`.
- Modify: `src/scene/animals.ts` (`AnimalId` gains `'papa'`, not in `ANIMAL_IDS`; travel type `heli`), `src/scene/scene.ts` (`animalArrives`/`animalLeaves`/`updateActor`: the Papa branches as in Kit Nugget's `scene.ts`, from about line 570 and line 1287), `src/content/animals.ts` (Papa entry), `src/ui/round.ts` and `src/ui/sommen.ts` (`papaAt`, `papaBonus`, `doublePoints`, delayed toasts, as in Kit Nugget's `round.ts:37-240` and `sommen.ts:117-211`)

**Interfaces:**
- Produces: `doublePoints(app: App, root: HTMLElement): void` exported from `ui/round.ts`, with the text `x2` / `DUBBELE PUNTEN!` / `Papa is trots op je!`.
- Papa's lines: take Kit Nugget's lines, with these changes:
  - "Kit Nugget" becomes "Katrien".
  - The `askWord` lines ask for Dutch: `Papa wil het weten: wat betekent {woord} in het Nederlands?`, `Zo. Wat betekent {woord}? Goed nadenken!`, `Opletten nu: wat is {woord} in het Nederlands?`.
  - Remove the line "Opletten nu, Kit Nugget!" and use `Zo. Papa is er. Opletten nu, Katrien!` instead.
  - `bye`: `Dag Katrien! Ik hou je in de gaten.`

  Run a grep afterwards: no "Kit Nugget", "hij" or "hem" about Katrien may be left.
- [ ] **Step 1: Write the failing test.** In `src/game/game.test.ts` (or the existing animals content test, if there is one): `animalById('papa')` exists, no line in any animal contains "Kit Nugget", and `ANIMAL_IDS` does not include `'papa'`.
- [ ] **Step 2: Run the test and check that it fails, then port the code.**
- [ ] **Step 3: Run the tests and the type check.** Run `npx vitest run && npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 4: Add screenshot steps.** Steps: `papa-komt` (helicopter landing) and `papa-dubbel` (the double-points moment), in a word round and in a sums round.
- [ ] **Step 5: Commit.** Message: `Papa with the helicopter from Kit Nugget Eiland: double points for a right answer`.

### Task 8: Docs and full check

**Files:**
- Modify: `CLAUDE.md`:
  - Add a status block for 27 November: islands, vehicles, anchors, Papa, schema 3.
  - Remove "geen Papa" from the 14 October block.
  - Under "Dieren", note that Papa comes by helicopter.
- Modify: `README.md`, if it describes the island.

- [ ] **Step 1: Run the full checks.** Run `npx vitest run && npx tsc --noEmit && npx vite build`. Expected: everything PASS, and the build succeeds.
- [ ] **Step 2: Run all screenshots.** Run `node scripts/screenshots.mjs` and look at every new step at all three sizes. The known `type` step failures are allowed: Wyne no longer types.
- [ ] **Step 3: Run a grep on the source.** Run `grep -rn "Kit Nugget\|—" src --include=*.ts`. Expected: no hits in game text.
- [ ] **Step 4: Commit.** Message: `CLAUDE.md: islands, vehicles, dress-up anchors, Papa`.
- [ ] **Step 5: Do not push.** A push to main deploys straight to Wyne's iPad. Ask the user before pushing.
