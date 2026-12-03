# Rainbow Island

Engelse woordjes voor Wyne (7). Precies dezelfde gameplay als Kit Nugget Eiland (Viggo), maar met een andere kat, andere woorden, en vertalen in twee richtingen (NL naar EN en EN naar NL). De kat heet **Katrien** (vroeger Katja in Rainbow Kitten), een lapjeskitten.

Repo: `roelandp/rainbow-island`. Live: https://roelandp.github.io/rainbow-island/ (Pages via GitHub Actions).

## Bronnen (lezen, kopiëren, niet naar verwijzen via relatieve paden)

1. **Kit Nugget Eiland** `/Users/roelandp/Code/Claude/projects/kitnugget-eiland`: de basis, hierheen gekopieerd. Zie daar `CLAUDE.md` ("Stand van zaken"), `ASSETS.md`, `scripts/README-glb.md`. Alle gameplay blijft gelijk: rondes met dieren die langskomen; Leitner met wachttijden die krimpen voor de toets; vraagkiezer met meer nieuwe woorden vlak voor de toets; beloningen (blokken, vissnoepjes); eilandgroei per 5 geleerde woorden; bouwen met draaien van meubels en lopen; bouwtijd (max 5 min, één keer verlengen, daarna eerst een hele ronde); proeftoets, woordenkaart, aankleden; dagdoel, zonsondergang, slapen en wakker worden; vegen om te draaien, knijpen om te zoomen; tikken op de kat om haar te verplaatsen; PWA die updates pas op het startscherm toepast; de review-fixes. Alles wat daar al opgelost is, blijft opgelost.
2. **Rainbow Kitten** `/Users/roelandp/Code/Claude/projects/wyne-rainbow-kitten-english`: Wynes vorige spel met Katja.
   - `CLAUDE.md`: de toon en Wynes regels.
   - `src/content/words.json`: de woorden (twee lijsten: family tree en zinnen). Neem ze letterlijk over, ook "mum / mother" en "Zijn naam is …".
   - `src/audio/speech.ts`: Engelse uitspraak, unlock in de eerste tik, utterances vasthouden zodat WebKit lange zinnen niet afkapt. Vervangt de Nederlandse `speak.ts`.
   - `public/audio/meow.mp3`, `meow2.mp3`, `purr.mp3`: geluiden van Katja. Gebruikt als meow-1, meow-2 en purr.
   - `public/sprites/*.webp`: Katja-sprites. `beg`, `jump`, `sleep`, `wake` en `confetti` staan los; `hang`, `surprised` en `happy` hangen tegen een muur: niet gebruiken. Dressup-ankers (kop, gezicht) opnieuw meten op deze sprites.
   - `public/items/*.webp` (bow, cape, crown, mouse-toy, party-hat): extra items voor aankleden.
   - `visuals/katja-charactersheet.jpeg`: kleuren. Zwarte en oranje vlekken, witte bles, witte snuit, borst en pootjes, roze neus, bruine/amber ogen.
3. **3D-model:** `glbs/Meshy_AI_Calico_Character_Shee_*_texture.glb` (Meshy-kat met textuur). Versimpeld met `scripts/simplify-glb.mjs` naar `public/models/katrien.glb`. `glbs/` en `3dglbs/` staan in `.gitignore`.

## Huisregels

- Alle teksten in het spel in **simpel Nederlands**, korte zinnen, grote letters. Wyne is 7. Engels alleen bij de woorden en zinnen zelf.
- Naam altijd **"Katrien"**, nooit "de kat". Katrien is een meisje: zij/haar. Nooit "Kit Nugget", nooit "hem/hij/zijn" over Katrien.
- Geen em-dashes in teksten in het spel. Code en comments in het Engels.
- Nooit straffend: geen rood, geen buzzer, geen levens. Bij fout licht het goede antwoord zacht op, wordt het Engels voorgelezen, en tikt of typt Wyne het alsnog.
- Geen zichtbare tijdsdruk bij vragen. Het bouwklokje geldt alleen voor bouwen.
- Geen extra dependencies.

## Stack en deploy

- Vite + TS vanilla, Three.js, Vitest, vite-plugin-pwa (`registerType: 'prompt'`, update pas op het startscherm), `base: './'`.
- Deploy: `.github/workflows/deploy.yml` bij push naar main. Pages staat op "GitHub Actions".
- Storage-key `rainbow-island.v1`, profiel `wyne`.
- Titel en manifest: "Rainbow Island". Icoon: Katja-sprite (beg) op pastel achtergrond, 192, 512 en 180 px.

## Woorden en toetsformaat

Toetsen in `src/content/toetsen/`, formaat van Kit Nugget Eiland zodat de engine gelijk blijft:

- `word` = Engels; `definition` = Nederlands; `hint` = korte Nederlandse hint ("Begint met 'mu...'"); `sentence` = simpele Engelse zin met `___` op de plek van het woord (alleen bij losse woorden, niet bij de korte zinnen; groep 4-niveau, met woorden uit dezelfde lijst); extra veld `language: "en"` op toetsniveau.

```json
{ "engels_familie": { "title": "Engels: familie", "date": null, "theme": "woordjes", "language": "en",
  "questions": [ { "word": "mum / mother", "definition": "moeder", "hint": "Begint met 'mu...' of 'mo...'", "sentence": "This is my ___." } ] } }
```

- De **toetsdatum** is onbekend: `date: null`. Zonder datum geen aftelling en de normale Leitner-wachttijden.
- Nieuwe lijst toevoegen: zie README.

## Vraagsoorten (van makkelijk naar moeilijk)

Alleen **Engels naar Nederlands**. De vraag is altijd Engels (groot, rond schreefloos font, direct in het Engels voorgelezen); Wyne antwoordt altijd in het Nederlands.

1. **EN naar NL, kiezen** (`reverse`): kies het Nederlands uit 4 (knoppen in Schoolschrift). Een woord krijgt dit tot het 2 keer goed is.
2. **EN naar NL, typen** (`type`): typ het Nederlands. Hint 1 is de Engelse voorbeeldzin met het woord ingevuld (of "Het begint met een 'x'" als er geen zin is), hint 2 zijn de eerste letters van het (eerste) Nederlandse alternatief, hooguit de helft.

Kiezen tilt een woord hooguit naar box 3; box 4 en hoger verdien je met typen. Twee keer mis bij typen: één keer kiezen. Sterke woorden krijgen af en toe een keuzevraag. De vraagsoorten NL naar EN (`recognize`) en zin met gat (`sentence`) bestaan nog in de engine voor Nederlandse lijsten (`language: "nl"`, gedrag van Kit Nugget), maar worden voor Engelse lijsten nooit gekozen.

**Voorlezen:** alleen Engels, nooit Nederlands. De luidsprekerknop leest altijd het Engels en werkt meteen. Na het antwoord wordt het Engels nog een keer voorgelezen. Bij fout licht het goede Nederlands zacht op, met het Engels klein eronder, en tikt of typt Wyne het alsnog.

**Antwoordcontrole voor getypt Nederlands** (`checkDutchAnswer` in `engine/answer.ts`):
- Alternatieven met "/" ("vrouw / echtgenote", "neven/nichten"): elk alternatief telt als goed, met of zonder spaties rond de "/". Op de knoppen staat de volledige tekst.
- "de", "het" of "een" ervoor of weglaten: altijd goed.
- Niet meetellen: hoofdletters, leestekens, "…", dubbele spaties ("zijn naam is" is goed bij "Zijn naam is …").
- Eén letter anders (woorden van 4+ letters), een vergeten accent of een missende spatie: "bijna goed".
- Soort van een item (op het Engels): `sentence` (eindigt op . ? !, bevat "…" of heeft 4+ woorden), `phrase` (2 of 3 woorden), `word`. Afleiders zijn Nederlandse vertalingen van items van dezelfde soort.
- De Nederlandse regels van Kit Nugget (de/het, -en, `checkTyped`) gelden alleen voor `language: "nl"`.

**Korte zinnen:** typen is te zwaar, dus alleen kiezen (EN naar NL). "Geleerd" voor een zin: box 4 of hoger, en minstens 2 keer goed met minstens 2 uur ertussen. Vastgelegd in `engine/words.ts` (`sentenceLearned`, `dirClean.reverse`), met tests.

**Proeftoets:** Engels in beeld (en voorgelezen), typ het Nederlands; korte zinnen als keuzevraag. Geen hints, geen feedback per vraag.

**Tempo voor een 7-jarige:** rondes van 10 vragen in plaats van 12. Knoppen minimaal 64 px. Antwoordtekst groter dan bij Viggo. Schoolschrift-font voor het Nederlands in beeld; Engelse woorden en zinnen in een rond schreefloos font (systeemfont), zoals in haar schoolboek.

**Dieren:** dezelfde vijf plus Ollie, en Papa die in de meeste rondes één keer met de helikopter komt (dubbele punten), met zinnetjes in simpel Nederlands met "Katrien" ("Hoi Katrien! Wat betekent dit in het Nederlands?", "Kwak! Weet jij wat {woord} betekent?").

**Aankleden:** hoedjes uit Kit Nugget plus de Rainbow Kitten-items (strik, kroon, feesthoed, cape alleen bij de sprite, muisje). Unlocks op geleerde woorden, rondes en dagen. Op het 3D-model alles behalve de cape (ook nek, bek en poot, sinds 27 november).

## Controle

- Headless Chromium: `~/Library/Caches/ms-playwright/chromium-1033`, playwright-core in `/Users/roelandp/Code/Claude/projects/kit-nugget-klimt/node_modules`. Flags `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`.
- Screenshots op 820x1180, 1180x820 en 390x844 van: startscherm, de vier vraagsoorten (met lange zinnen), fout antwoord, resultaat met groeibalk, bouwen met bouwklok en pop-up, proeftoets, woordenkaart, aankleden, instellingen. Geen afgesneden tekst, geen scrollbalken, geen "Kit Nugget" of "hem/hij" over Katrien.
- Simulatie: 2 rondes per dag tot alle woorden gezien en geleerd zijn.

## Niet nu

Profielkeuze tussen Viggo en Wyne in één app, sync, analytics, eigen woorden invoeren in de app.

## Stand van zaken (4 oktober 2026)

Live: https://roelandp.github.io/rainbow-island/ (Pages via Actions).

- Eén toets `engels_familie` (33 woorden + 22 korte zinnen), toetsdatum do 8 oktober 2026 (van de woordenlijst, "8-10").
- Alleen Engels naar Nederlands, en **Wyne typt niet**: Engelse vraag (voorgelezen), kies het Nederlands uit 4. Ook de proeftoets is kiezen. Elk item gebruikt de zinnen-regel: geleerd = doosje 4+ en 2 goede keuzes met minstens 2 uur ertussen (`WordEngine.choiceOnly`).
- Het eiland groeit op 'bijna' + 'geleerd' (doosje 3+, `App.growTotal`), zodat het niet op de 2 uur wacht. De teller 'X van 55 geleerd' blijft streng.
- Sprintstand voor Engelse lijsten vanaf 5 dagen voor de toets (`SPRINT_MS` in `engine/engine.ts`): 75-90% nieuwe woorden, een goed gekozen item komt na 2 uur terug. `soon: true` zonder datum = rollende week.
- Simulatie (`src/game/sim.test.ts`, alleen kiezen, 2 rondes per dag): woensdagavond 51/55 gezien, 4 geleerd; alles geleerd rond 22 oktober. Meer rondes per dag helpt voor de toets.
- Ollie de olifant is het zesde dier. Regenboog in de lucht (alleen als er genoeg lucht in beeld is), regenboog-meubels, meisjesachtige aankleed-items.
- Controle: `node scripts/screenshots.mjs` (zie kop van het script), screenshots in `screenshots/` (gitignored).
- Open: `wake.webp` heeft geen pose; in headless Chrome geeft GLTFLoader "Couldn't load texture blob" (op de iPad nalopen).

### Wijzigingen 14 oktober: tafels (overgenomen uit Kit Nugget Eiland)
- De toets van 8 oktober is geweest. Het tafelspel van Kit Nugget Eiland (commits 20e93bb en 054f355 daar) is hierheen gekopieerd, met dezelfde gameplay: schakelaar Woordjes / Tafels op het startscherm (`settings.vak`), sommenronde van 15 met numpad (`ui/sommen.ts`), hulp met steunsom, visje, Tafelkaart met grafieken, proeftoets tafels, tafels kiezen in Instellingen, cadeau per tafel en vuurtorentje bij alle tien. Engine in `src/engine/tafels/`.
- Verschillen met Kit Nugget: geen import uit Kit Nugget Klimt, dierzinnetjes voor sommen (`askSom`) met Katrien en Ollie. (Papa kwam er op 27 november bij, zie hieronder.)
- Opslag schema 2 (`profile.tafels`); een bestaande save krijgt lege tafels.
- Eilandgroei: woorden (geleerd + bijna) en geautomatiseerde sommen samen, een strook per 5 woorden of 10 sommen, max 13x13.
- Screenshots: de stappen `tafels-*`, `som-*`, `tafelkaart*` en `tafeltoets-*` in `scripts/screenshots.mjs`. De typ-stappen falen sinds Wyne niet meer typt.

### Wijzigingen 27 november: meer eilanden, voertuigen, aankleden, Papa
Wensen van Wyne (opname 26 november). Ontwerp: `docs/superpowers/specs/2026-11-27-eilanden-aankleden-papa-design.md`, plan: `docs/superpowers/plans/2026-11-27-eilanden-aankleden-papa.md`.
- **Meer eilanden** (`game/islands.ts`, `game/islandflow.ts`): land komt uit woorden (geleerd of bijna, 2 punten), geautomatiseerde sommen (1 punt) en elke 10 rondes (10 punten); 10 punten is een strook. Eiland 1 groeit tot 13x13, daarna komt een nieuw eiland dat tot 8x8 groeit, en zo verder. Namen: Regenboogeiland, Zonnetjeseiland, Sterreneiland, ... Eilanden en land gaan nooit weg. Op elk eiland bouw je apart; blokken, meubels, snoepjes en bouwtijd zijn één voorraad. De vuurtoren-markering blijft op eiland 1.
- **Voertuigen** (`game/vehicles.ts`, `scene/vehicles.ts`): bootje meteen, rood vliegtuigje na 10 rondes, motor (over een regenboogbrug) na 5 speeldagen, allebei geteld vanaf de update. Scherm **Reizen** op het startscherm zodra er 2 eilanden zijn (`ui/reizen.ts`). De reis gaat zijwaarts het beeld uit en komt van de andere kant terug; andere eilanden liggen klein in de verte. Nieuw eiland of voertuig: melding op het resultaat- of startscherm, met "Ga naar ...".
- **Opslag schema 3**: `profile.islands` = `{ list, current, roundsBase, daysBase, vehicles }`; een schema-2-save wordt eiland 1 zonder verlies (fixtures in `src/storage/fixtures/`, test `storage/schema.test.ts`). Rondes en dagen voor land, voertuigen en de halsband tellen vanaf `roundsBase`/`daysBase`.
- **Aankleden**: nieuwe plekken `over` (helm, nu een getekende glazen bol), `neck` (ketting met parels, nieuwe halsband na 3 speeldagen), `mouth` (speelmuis hangt aan zijn staartje), `paw` (bolletje wol). Op nek, bek en poot één item tegelijk; de helm en hoedjes sluiten elkaar uit (`toggleItem`), onder de helm worden hoedjes niet getekend (`visibleHats`). Een oude outfit blijft staan tot Wyne zelf omkleedt. Ankers per sprite in `scene/dressup.ts`, voor 3D in `VIRTUAL_MOUNTS`.
- **Papa met de helikopter** uit Kit Nugget Eiland (`scene/visitors.ts`, `public/models/papa.glb`): in de meeste rondes één keer, ook bij sommen; goed antwoord = dubbele blokken en bouwtijd met "x2 DUBBELE PUNTEN!".
- Screenshots: stappen `eilanden-*`, `reizen*`, `reis-*`, `nieuw-eiland`, `eiland-2`, `aankleden-*` (alle vier de houdingen en 3D), `papa-*`.
- Nog te doen: hetzelfde naar Kit Nugget Eiland (eigen ontwerp), daarna een eigen huisdier voor Katrien.


### Wijzigingen 3 december: nieuwe lijst "Animals on the move"
- De familie-lijst is weg uit de app; nieuwe toets `engels_animals` (Woordenlijst Engels, Blok 2, middenbouw): 39 woorden, 13 voorzetsels, 7 zinnen = 59 items, letterlijk van het blad (ook het streepje in zin 6). Toetsdatum do 17 december 2026 (van de ouder, staat niet op het blad). Simulatie met 2 rondes per dag vanaf 3 december: avond voor de toets 59/59 gezien, 52 geleerd.
- Oude voortgang blijft meetellen voor het eiland: `App.countStatus` telt ook woorden van toetsen die niet meer in de app staan.
- Keuzeknoppen: een afleider die een alternatief deelt met het goede antwoord (zoals "in" bij "naar binnen / in", "uit" bij "van / uit") komt er niet bij (`pickDistractors`), met een test over de echte lijst.
- De familie-lijst staat nog als fixture in `src/game/fixtures/` voor de sprint-simulaties met toetsdatum.
