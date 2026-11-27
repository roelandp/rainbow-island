# Ontwerp: meer eilanden met voertuigen, beter aankleden, Papa met helikopter

Datum: 27 november 2026. Spel: Rainbow Island (Wyne, 7). Later hetzelfde naar Kit Nugget Eiland (Viggo), in een eigen ontwerp.

## Waarom

Wensen van Wyne (opname 26 november): het eiland moet blijven groeien, met steeds een nieuw eiland erbij waar je naartoe reist met een rood vliegtuigje, een bootje of een motor die je vrijspeelt. Aankleden moet netter: de astronautenhelm over het hoofd, de ketting om de nek, een halsband, het bolletje wol in haar poot, het muisje in haar bek. En Wyne wil Papa met de helikopter uit Kit Nugget Eiland.

Haar eiland is al groot. Een nieuw eiland en nieuwe voertuigen geven haar weer iets om voor te spelen, ook nu de toets geweest is.

## Doelen

1. Meer eilanden: zodra het eerste eiland vol is, komt er een nieuw eiland bij, en daarna steeds weer een. Op elk eiland bouwt Wyne opnieuw.
2. Reizen tussen eilanden met voertuigen die ze verdient.
3. Aankleed-items op de goede plek: over het hoofd, om de nek, in de poot, in de bek. Nieuw item: halsband.
4. Papa met de helikopter, met dubbele punten, zoals in Kit Nugget Eiland.
5. **Niets van de huidige stand gaat verloren**: geleerde woorden, sommen, blokken, bouwwerken, aankleding, dagen, toetsuitslagen, eilandgrootte.

## Niet nu

- Een eigen huisdier voor Katrien (volgt in een apart ontwerp).
- Hetzelfde in Kit Nugget Eiland (volgt na dit ontwerp, met dezelfde opzet en dezelfde opslagregels).
- Alle eilanden tegelijk in één grote zee, sync tussen apparaten.

## Anti-doelen (dan is het mislukt, ook als het werkt)

- Een update waardoor Wyne iets kwijt is, of een eiland dat kleiner wordt.
- Een nieuw eiland dat er nooit komt omdat de woorden op zijn.
- Straffende dingen of tijdsdruk bij vragen. Teksten die geen simpel Nederlands zijn, "de kat", "hij/hem" over Katrien, of em-dashes.
- Een iPad die er traag van wordt.

## Randvoorwaarden

- Huisregels uit `CLAUDE.md` blijven gelden. Geen nieuwe dependencies.
- Opslag: `rainbow-island.v1`, schema 2 wordt 3. Migratie mag nooit gooien en moet een echte schema-2-save volledig bewaren.
- De PWA past updates pas toe op het startscherm. De migratie draait dus bij de eerste start na de update, op de iPad van Wyne.

## Aanpakken

**Reizen (gekozen: 1).**
1. *Eén eiland tegelijk in beeld.* Je reist met een korte animatie (een paar seconden) en dan staat Katrien op het andere eiland. De andere eilanden liggen klein in de verte. Dit past bij de huidige scène (één eiland, één camera, vegen en knijpen) en blijft licht voor de iPad.
2. *Alle eilanden in één zee*, met de camera die uitzoomt. Dat is mooier als overzicht, maar veel zwaarder voor de iPad, en vegen, knijpen en bouwen moeten allemaal opnieuw. Afgewezen.

**Wanneer komt er een nieuw eiland (gekozen: vol, dan nieuw).**
- *Vol, dan nieuw*: zodra het nieuwste eiland zijn maximum heeft, verschijnt het volgende. Gekozen.
- *Na een vast aantal stroken komt er een eiland bij en groeien alle eilanden tegelijk.* Afgewezen: alle eilanden blijven dan klein.

**Waar komt het land vandaan (gekozen: oefenen telt ook).**
De woorden en sommen raken op. 55 woorden en 100 sommen leveren samen 21 stroken op, en het eerste eiland heeft er al 18 nodig. Daarom geeft ook **elke 10 gespeelde rondes één strook**. Afgewezen: alleen nieuwe woordenlijsten, want dan moeten de kinderen op een ouder wachten.

## Ontwerp

### 1. Land en eilanden

- Punten voor land: een woord (geleerd of bijna) is 2 punten, een geautomatiseerde som 1 punt, en per 10 rondes komt er 10 punten bij. Een strook is 10 punten, net als nu.
- Eiland 1 is het bestaande eiland, met dezelfde groei als nu: 4x4 tot 13x13 in 18 stroken.
- Eiland 2 en verder beginnen op 4x4 en gaan tot **8x8 (8 stroken)**. *Mijn keus:* kleinere eilanden komen vaker. Met alleen rondes duurt een eiland zo ongeveer 40 dagen bij 2 rondes per dag. Nieuwe woorden en sommen maken het sneller.
- Alle punten samen vullen de eilanden op volgorde: eerst eiland 1 tot vol, het overschot gaat naar eiland 2, dan eiland 3, enzovoort. Er is geen maximum aantal eilanden.
- Land gaat nooit weg. Net als nu onthouden we per eiland de grootste stand die Wyne al gezien heeft (`seenStep`), en een eiland groeit alleen.
- *Mijn keus:* rondes tellen pas **vanaf de update** (bij de migratie leggen we het huidige aantal rondes vast als beginpunt). Anders krijgt Wyne in één klap meerdere eilanden voor rondes van vroeger. Woorden en sommen tellen wel meteen mee, dus als eiland 1 al vol is, krijgt ze het tweede eiland direct, eventueel al iets groter dan 4x4.
- Een nieuw eiland verschijnt met een feestelijk moment op het resultaatscherm: "Er is een nieuw eiland!". Wyne reist er dan meteen heen met het bootje.
- De groeibalk op het resultaatscherm laat de groei van het nieuwste eiland zien. De tekst noemt ook de rondes, bijvoorbeeld: "Nog 3 woorden, of 4 rondes, voor meer land".

### 2. Reizen en voertuigen

- Op het startscherm staat een knop **Reizen** zodra er 2 eilanden zijn. Wyne kiest een eiland (met naam en klein plaatje) en een voertuig dat ze al heeft.
- Voertuigen:
  - **Bootje**: heeft ze meteen.
  - **Rood vliegtuigje**: na 10 rondes sinds de update.
  - **Motor**: na 5 speeldagen sinds de update. Er verschijnt een regenboogbrug over het water en Katrien rijdt eroverheen.
- *Mijn keus:* de drempels hierboven. Een nieuw voertuig krijgt een pop-up: "Je hebt een rood vliegtuigje!".
- De reis zelf: Katrien stapt in, het voertuig gaat ongeveer 3 seconden over of boven het water, het beeld gaat naar het andere eiland, en Katrien stapt uit. Op het 3D-model zit Katrien in het voertuig. In de sprite-terugval is dat een sprite op of naast het voertuig.
- De voertuigen worden in code gemaakt met Three.js-vormen, net als de helikopter van Papa. Geen nieuwe modellen.
- De andere eilanden liggen als simpele lage vormen in de verte, zonder bouwsels erop, zodat het licht blijft.

### 3. Op welk eiland gebeurt wat

- Rondes, bouwen, lopen en dieren gebeuren op het eiland waar Katrien nu is. Dat wordt onthouden (`current`), en een nieuwe start opent daar.
- Blokken, meubels en snoepjes zijn één voorraad voor alle eilanden.
- De bouwtijd blijft één klok, op elk eiland hetzelfde.
- De vuurtoren voor een hele lijst blijft op eiland 1.
- Eilandnamen: *mijn keus*, vaste namen in simpel Nederlands: Regenboogeiland, Zonnetjeseiland, Sterreneiland, Bloemeneiland, Hartjeseiland, enzovoort, met een nummer als de lijst op is.

### 4. Aankleden

Er komen nieuwe ankerpunten bij, naast `head` en `face`: `over` (helm), `neck`, `paw` en `mouth`. Ze worden gemeten op elke sprite (`beg`, `jump`, `sleep`, `confetti`) en op het 3D-model.

| Item | Waar | Hoe |
|---|---|---|
| Astronautenhelm | `over` | Een glazen bol over het hele hoofd. De bol is doorzichtig, zodat het gezicht te zien blijft, met een rand bij de nek. |
| Ketting | `neck` | Een kralenketting die netjes om de nek valt en de vorm van de nek volgt. |
| Halsband (nieuw) | `neck` | Een roze halsband met een hartje of een rondje eraan. |
| Bolletje wol | `paw` | Ligt in of tegen de voorpoot. |
| Speelmuis | `mouth` | Hangt aan zijn staartje in haar bek. |

- Op een sprite zonder zo'n punt (bijvoorbeeld de nek of de poot bij `sleep`) wordt het item niet getekend, zoals nu al met de cape.
- Op het 3D-model komen alle vijf erbij. De punten zijn vaste plekken ten opzichte van het model, gemeten op `katrien.glb`. De cape blijft alleen bij de sprite.
- Wat Wyne al aan had of had vrijgespeeld blijft zo. De ids blijven hetzelfde, alleen het ankerpunt verandert.
- Halsband vrijspelen: *mijn keus*, na 3 speeldagen sinds de update, zodat er meteen iets nieuws te verdienen is.
- *Mijn keus:* bij de nieuwe ankerpunten mag er maar één item tegelijk aan: één ding in de bek, één om de nek, één in de poot. Voor `head` en `face` blijft het zoals nu, zonder grens. Alleen de helm (`over`) zet de items op `head` uit als hij aangaat, en andersom. Items op `face` (brillen, vlinderdas) blijven aan, die zitten onder het glas.
- De migratie verandert `look.hats` niet. Een outfit die tegen de nieuwe regel ingaat, blijft zoals hij is tot Wyne zelf iets aan- of uittrekt. Pas dan geldt de regel. Bij het tekenen wint de helm: zolang de helm aan is, worden de items op `head` niet getekend.

### 5. Papa met de helikopter

- Overnemen uit Kit Nugget Eiland: `scene/visitors.ts` (Papa en de helikopter), `public/models/papa.glb`, Papa in `content/animals.ts`, het dubbele-punten-moment `doublePoints` en de bonus in `ui/round.ts` (dubbele blokken en dubbele bouwtijd), en hoe vaak hij komt (in de meeste rondes één keer).
- Dezelfde Papa (hetzelfde gezicht). Zijn zinnetjes worden aangepast: "Katrien" in plaats van "Kit Nugget", simpel Nederlands, en hij vraagt naar Nederlands (bijvoorbeeld "Papa wil het weten: wat betekent {woord} in het Nederlands?"). Bij sommen werkt het zoals bij Kit Nugget.
- Papa komt ook in sommenrondes langs.
- `CLAUDE.md` bijwerken: "geen Papa" geldt niet meer.

### 6. Opslag (schema 3)

- `profile.island` wordt `profile.islands`:
  - `list: Island[]`
  - `current: number`
  - `roundsBase: number`
  - `vehicles: string[]`

  `Island` krijgt een `naam`. Een schema-2-save: het oude `island` wordt `list[0]`, met alle blokken, `seenStep` en vuurtorens. `current = 0`, `roundsBase = stats.rounds`, `vehicles = ['boot']`.
- Het beginpunt voor dagen (motor, halsband): `daysBase = days.played`, op dezelfde manier vastgelegd.
- `look.hats` blijft een lijst met ids. Nieuwe ids (`halsband`) komen er alleen bij.
- Tests:
  - Een vastgelegde schema-2-save (fixture, met blokken, woorden, sommen, aankleding en vuurtorens) migreert naar schema 3 zonder dat er iets kwijt is. *Mijn keus:* de fixture maken we zelf, in twee versies: eentje waarbij eiland 1 al vol is (dan staat eiland 2 er bij de eerste start na de update) en eentje waarbij het nog niet vol is. Een outfit met helm, kroon, wol en ketting tegelijk zit er ook in. Wyne's echte save staat alleen op haar iPad, en de app kan die niet exporteren.
  - Migreren gaat twee keer goed: een schema-3-save blijft gelijk.
  - Kapotte of halve saves gooien niet.

### 7. Controle

- Vitest: puntentelling en eilandvolgorde (vol, dan nieuw, overschot), rondes per strook, voertuigen vrijspelen, migratie.
- Screenshots (`scripts/screenshots.mjs`), nieuwe stappen:
  - Reizen kiezen.
  - Onderweg met elk voertuig.
  - Aankomst op eiland 2.
  - Het moment "nieuw eiland".
  - Aankleden met helm, ketting, halsband, wol en muis, op elke sprite en op 3D.
  - Papa met de helikopter, en dubbele punten.

  Op 820x1180, 1180x820 en 390x844.
- Simulatie: met 2 rondes per dag na alle woorden en sommen komt er nog steeds af en toe een nieuw eiland.

## Aan de bouwer

- Hoe de voertuigen en de regenboogbrug er precies uitzien, en hoe de reis-animatie loopt.
- De precieze ankerpunten en tekeningen van helm, ketting, halsband, wol en muis.
- Waar de verre eilanden liggen en hoe het eilandkiesscherm eruitziet (grote knoppen, minimaal 64 px).
