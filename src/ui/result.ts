import type { App, Screen } from '../app'
import type { ItemId } from '../content/blocks'
import { goalDone } from '../game/day'
import { earnsLighthouse } from '../game/island'
import { addItems, countItems } from '../game/rewards'
import { clock } from '../game/buildtime'
import { growthBar, lootList, paws, watchInsets } from './common'
import { el } from './dom'
import { vehicleById } from '../game/vehicles'
import type { VehicleId } from '../storage/schema'
import type { RoundResult } from './round'

/** Hands out the lighthouse once per test when every word of it is learned. */
export function checkLighthouse(app: App): boolean {
  const toets = app.toets
  const p = app.store.profile
  if (p.islands.list[0].lighthouses.includes(toets.id)) return false
  if (!earnsLighthouse(app.learnedIn(toets), toets.questions.length)) return false
  app.store.update((pp) => {
    pp.islands.list[0].lighthouses.push(toets.id)
    pp.inventory = addItems(pp.inventory, ['vuurtoren'])
  })
  return true
}

export function resultScreen(app: App, payload?: unknown): Screen {
  const r = (payload ?? { earned: [], learned: [], weak: [], right: 0, total: 0 }) as RoundResult
  const tired = goalDone(app.store.profile.days, Date.now())

  void app.scene.animalLeaves()
  app.scene.catPose('happy')
  app.audio.play('roundEnd')
  app.scene.burst('rainbow', 'cat')

  const parts: HTMLElement[] = [
    el('h2', { text: r.right >= r.total - 1 ? 'Wat een topronde!' : r.right >= r.total / 2 ? 'Goed gedaan!' : 'Lekker geoefend!' }),
    el('p.note', { html: `<strong>${r.right} van de ${r.total}</strong> goed &nbsp; ${paws(app).outerHTML}` }),
    el('div.section-label', { text: 'Verdiend' }),
    lootList(countItems(r.earned as ItemId[])),
    el('p.note', { html: app.buildUnlimited() ? '<strong>Alle woorden geleerd: bouwen mag zo lang je wilt!</strong>' : `⏳ <strong>+${clock(r.seconds ?? 0)}</strong> bouwtijd. Je hebt nu <strong>${clock(app.store.profile.buildTime)}</strong> om te bouwen.` }),
  ]
  const tafels = r.vak === 'tafels'
  if (r.learned.length > 0) {
    parts.push(el('div.section-label', { text: tafels ? 'Zitten er nu goed in' : 'Nieuw geleerd' }), el('div.wordlist', {}, ...r.learned.map((w) => el('span', { text: w }))))
  }
  if (r.weak.length > 0) {
    parts.push(el('div.section-label', { text: 'Nog even oefenen' }), el('div.wordlist.weak', {}, ...r.weak.map((w) => el('span', { text: w }))))
  }
  parts.push(growthBar(app))
  if (tired) parts.push(el('p.note', { html: '<strong>Katrien is moe en tevreden. Morgen weer!</strong>' }))

  const buttons = el(
    'div.row',
    {},
    el('button.btn.primary', { onclick: () => app.go('bouwen') }, '🧱 Bouwen'),
    el('button.btn', { onclick: () => app.go(tafels ? 'sommen' : 'round') }, 'Nog een ronde'),
  )
  const news = el('div.news')
  const sheet = el('div.card.sheet.result', {}, el('div.sheet-scroll', {}, ...parts, news, buttons, el('button.btn.small.ghost', { style: { width: '100%', marginTop: '10px' }, onclick: () => app.go('menu') }, 'Naar het begin')))
  const root = el('div.screen', {}, el('div.spacer'), sheet)
  const unwatch = watchInsets(app, null, sheet)

  // Growth and the sunset come a moment later, so they are noticed.
  let fired = false
  let lighthouseTimer = 0
  let presentTimer = 0
  const later: number[] = []
  const timer = window.setTimeout(() => {
    fired = true
    const earned = app.claimProgress()
    showNews(app, news, earned, later)
    // A new island is the one that grows now: refresh the bar.
    if (earned.islands.length > 0) sheet.querySelector('.grow')?.replaceWith(growthBar(app))
    if (app.syncIsland(true)) {
      app.scene.burst('rainbow', 'cat')
      app.audio.play('grow')
      app.toast('Het eiland groeit!')
    }
    if (checkLighthouse(app)) {
      lighthouseTimer = window.setTimeout(() => app.toast('Alle woorden geleerd! Je krijgt een vuurtorentje!'), 2800)
    }
    const presents = app.tafelPresents()
    if (presents.tables.length > 0) {
      const names = presents.tables.map((t) => `${t}`).join(' en ')
      presentTimer = window.setTimeout(() => {
        app.audio.play('streak', 8)
        app.toast(`De tafel van ${names} zit erin! Een cadeautje voor het eiland en vissnoepjes!`)
        if (presents.lighthouse) window.setTimeout(() => app.toast('Alle tafels zitten erin! Je krijgt een vuurtorentje!'), 2800)
      }, 1400)
    }
    if (tired) app.scene.setMood('sunset')
    app.scene.catPose('idle')
  }, 1200)

  return {
    root,
    dispose: () => {
      window.clearTimeout(timer)
      window.clearTimeout(lighthouseTimer)
      window.clearTimeout(presentTimer)
      later.forEach((t) => window.clearTimeout(t))
      // Left quickly: still hand out what was earned, just without the show.
      if (!fired) {
        // New islands and vehicles are not claimed here: the next screen that shows news does it, with the show.
        checkLighthouse(app)
        app.tafelPresents()
      }
      unwatch()
    },
  }
}

/** A new island or vehicle: a note in the sheet, a toast, and for an island a button to go there. */
export function showNews(app: App, box: HTMLElement, earned: { islands: number[]; vehicles: VehicleId[] }, later: number[]): void {
  const list = app.store.profile.islands.list
  const lines: string[] = []
  for (const i of earned.islands) lines.push(`Er is een nieuw eiland: ${list[i].naam}!`)
  for (const id of earned.vehicles) {
    lines.push(id === 'motor' ? 'Je hebt een motor! Hij rijdt over een regenboogbrug.' : `Je hebt een ${vehicleById(id).naam.toLowerCase()}!`)
  }
  if (lines.length === 0) return
  app.audio.play('streak', 8)
  lines.forEach((text, n) => later.push(window.setTimeout(() => app.toast(text), 300 + n * 2800)))
  box.append(...lines.map((text) => el('p.note.news-line', { html: `<strong>${text}</strong>` })))
  const newest = earned.islands[earned.islands.length - 1]
  if (newest !== undefined) {
    box.append(
      el('button.btn.primary', {
        onclick: async (e: Event) => {
          ;(e.currentTarget as HTMLButtonElement).disabled = true
          const sheet = box.closest<HTMLElement>('.sheet')
          if (sheet) sheet.style.visibility = 'hidden'
          try {
            await app.travelTo(newest, 'boot')
          } finally {
            app.go('menu')
          }
        },
      }, `⛵ Ga naar ${list[newest].naam}`),
    )
  }
}
