import type { App, Screen } from '../app'
import { TOETSEN, daysUntil, formatDate } from '../content'
import { goalDone, isAsleep, roundsToday } from '../game/day'
import { growthBar, inventoryChip, paws, testCountdown, watchInsets } from './common'
import { clock } from '../game/buildtime'
import { el } from './dom'
import { showNews } from './result'
import { startRoaming } from './roam'
import { catMover, onStageTap } from './move'

export function menuScreen(app: App): Screen {
  const p = app.store.profile
  const toets = app.toets
  const now = Date.now()
  const tafels = app.vak === 'tafels'
  const learned = app.learnedIn(toets)
  const total = toets.questions.length
  const facts = tafels ? app.makeTafelEngine() : null
  const factCounts = facts?.counts()
  const countdown = testCountdown(toets.date)
  const asleep = isAsleep(p.days, now)
  const tired = goalDone(p.days, now)

  app.applyLook()
  app.scene.setMood(tired ? 'sunset' : 'day')
  app.scene.catPose(asleep ? 'sleep' : 'idle')
  void app.scene.animalLeaves()
  // A save from before the islands update (or land earned elsewhere) can bring new islands at once.
  const earned = app.claimProgress()
  const later: number[] = []
  app.syncIsland(true)

  const top = el(
    'div.menu-top',
    {},
    el('h1.title', { html: 'Rainbow<small><span class="deco">✦</span> ISLAND <span class="deco">♥</span></small>' }),
    el(
      'div.menu-stats',
      {},
      el('span.chip', {}, paws(app), p.days.played > 0 ? ` dag ${p.days.played + (roundsToday(p.days, now) > 0 ? 0 : 1)}` : ''),
      el('span.chip', { text: facts && factCounts ? `⭐ ${factCounts.geautomatiseerd} van ${facts.facts.length} sommen` : `⭐ ${learned} van ${total} woorden geleerd` }),
      inventoryChip(p.inventory),
    ),
  )

  const lines: HTMLElement[] = []
  if (asleep) {
    lines.push(el('p.note', { html: '<strong>Katrien slaapt.</strong> Tik op het eiland om haar wakker te maken.' }))
  } else if (tired) {
    lines.push(el('p.note', { html: '<strong>Katrien is moe en tevreden. Morgen weer!</strong> Nog een rondje mag ook.' }))
  }
  if (facts && factCounts) {
    const t = app.store.profile.tafels.tables
    const which = t.length === 10 ? 'Alle tafels' : `De tafels van ${t.join(', ').replace(/, (\d+)$/, ' en $1')}`
    lines.push(
      el('p.note', {
        html: `<strong>${which}</strong><br>${factCounts.geautomatiseerd} sommen zitten erin, ${factCounts.snel} gaan goed, ${factCounts.oefenen} oefen je nog`,
      }),
    )
    lines.push(growthBar(app))
  } else {
    const info = [toets.title.replace(/^Toets \d+ \w+: /, ''), formatDate(toets.date) && `toets ${formatDate(toets.date)}`].filter(Boolean).join(' · ')
    lines.push(el('p.note', { html: `<strong>${countdown ?? info}</strong>${countdown ? '<br>' + info : ''}` }))
    lines.push(growthBar(app))
    const left = daysUntil(toets.date)
    if (left !== null && left >= 0 && left <= 3 && learned < total) {
      lines.push(el('p.note', { text: 'Tip: doe ook eens de proeftoets, dan komen alle woorden langs.' }))
    }
    const older = TOETSEN.filter((t) => t.id !== toets.id)
    if (older.length > 0) {
      lines.push(el('p.note.older', { text: `Andere toetsen: ${older.map((t) => t.title.replace(/:.*/, '')).join(', ')} (kies in Instellingen)` }))
    }
  }

  const news = el('div.news')
  lines.push(news)
  showNews(app, news, earned, later)

  const vakSwitch = el(
    'div.vak-switch',
    { role: 'tablist' },
    el(`button${tafels ? '' : '.on'}`, { role: 'tab', 'aria-selected': String(!tafels), onclick: () => switchTo('woorden') }, '📚 Woordjes'),
    el(`button${tafels ? '.on' : ''}`, { role: 'tab', 'aria-selected': String(tafels), onclick: () => switchTo('tafels') }, '✖️ Tafels'),
  )

  const canTravel = p.islands.list.length >= 2
  const panel = el(
    `div.menu-panel${canTravel ? '.six' : ''}`,
    {},
    el('button.btn.primary', { onclick: () => start() }, tafels ? '▶  Sommen oefenen' : '▶  Spelen'),
    el('button.btn', { onclick: () => app.go('bouwen') }, '🧱 Bouwen', app.buildUnlimited() ? null : el('span.time-badge', { text: clock(p.buildTime) })),
    canTravel ? el('button.btn', { onclick: () => app.go('reizen') }, '🧭 Reizen') : null,
    el('button.btn', { onclick: () => app.go(tafels ? 'tafeltoets' : 'toets') }, '📝 Proeftoets'),
    el('button.btn', { onclick: () => app.go(tafels ? 'tafelkaart' : 'kaart') }, tafels ? '📈 Tafelkaart' : '🗺️ Woordenkaart'),
    el('button.btn', { onclick: () => app.go('aankleden') }, '👒 Aankleden'),
    el('button.btn.settings-btn', { onclick: () => app.go('instellingen') }, '⚙️ Instellingen'),
  )
  const sheet = el('div.card.sheet', {}, el('div.sheet-scroll', {}, vakSwitch, ...lines, panel))

  let awake = !asleep
  const catcher = el('div.tap-catcher', {
    onclick: () => {
      if (awake) return
      awake = true
      app.audio.play('meow')
      app.scene.catPose('happy')
      app.scene.burst('hearts', 'cat')
      catcher.remove()
      window.setTimeout(() => app.scene.catPose('idle'), 1400)
      lines[0]?.remove()
    },
  })

  const root = el('div.screen', {}, top, el('div.spacer'), sheet)
  if (asleep) root.prepend(catcher)

  function start(): void {
    app.audio.play('start')
    app.go(app.playScreen)
  }

  function switchTo(vak: 'woorden' | 'tafels'): void {
    if (app.vak === vak) return
    app.audio.play('tap')
    app.setVak(vak)
    app.go('menu')
  }

  const unwatch = watchInsets(app, top, sheet)
  const mover = catMover(app, root)
  const offTap = onStageTap(app, (x, y) => {
    if (!awake || mover.tap(x, y)) return
    // A tap on furniture turns it a quarter.
    const spot = app.scene.pick(x, y)
    if (spot) app.turnFurnitureAt(spot.x, spot.z)
  })
  let disposed = false
  let wakeTimer = 0
  let stopRoam: (() => void) | null = asleep ? null : startRoaming(app, { tiredSleep: true })
  catcher.addEventListener('click', () => {
    if (stopRoam) return
    wakeTimer = window.setTimeout(() => {
      if (!disposed && !stopRoam) stopRoam = startRoaming(app, { tiredSleep: false })
    }, 1600)
  })
  return {
    root,
    dispose: () => {
      disposed = true
      later.forEach((t) => window.clearTimeout(t))
      window.clearTimeout(wakeTimer)
      mover.dispose()
      offTap()
      unwatch()
      stopRoam?.()
    },
  }
}
