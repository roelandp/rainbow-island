import type { App, Screen } from '../app'
import { islandSizeAt } from '../game/islands'
import { VEHICLES, vehicleLockedText } from '../game/vehicles'
import type { VehicleId } from '../storage/schema'
import { watchInsets } from './common'
import { el } from './dom'

let lastVehicle: VehicleId = 'boot'

/** Travel: pick how to go (boat, red plane, motorbike), then tap the island to go to. */
export function reizenScreen(app: App): Screen {
  const root = el('div.screen')
  const top = el('div.topbar', {}, el('button.btn.small', { onclick: () => app.go('menu') }, '← Terug'), el('h1', { text: 'Reizen' }))
  const body = el('div.sheet-scroll')
  const sheet = el('div.card.sheet.travel', {}, body)
  let vehicle: VehicleId = app.store.profile.islands.vehicles.includes(lastVehicle) ? lastVehicle : 'boot'
  let going = false

  app.scene.catPose('idle')
  void app.scene.animalLeaves()

  function render(): void {
    const isl = app.store.profile.islands
    const vehicles = el(
      'div.travel-row',
      {},
      ...VEHICLES.map((v) => {
        const have = isl.vehicles.includes(v.id)
        return el(
          `button.travel-opt.vehicle${v.id === vehicle ? '.on' : ''}${have ? '' : '.locked'}`,
          {
            disabled: going,
            onclick: () => {
              if (!have || going) return
              vehicle = v.id
              lastVehicle = v.id
              app.audio.play('tap')
              render()
            },
          },
          el('span.travel-emoji', { text: have ? v.emoji : '🔒' }),
          el('span', { text: v.naam }),
          have ? null : el('small', { text: vehicleLockedText(v.id) }),
        )
      }),
    )
    const islands = el(
      'div.travel-row.islands',
      {},
      ...isl.list.map((island, i) => {
        const here = i === isl.current
        const size = islandSizeAt(i, island.seenStep)
        return el(
          `button.travel-opt.island${here ? '.here' : ''}`,
          { disabled: going || here, onclick: () => go(i) },
          el('span.travel-emoji', { text: here ? '🐾' : '🏝️' }),
          el('span', { text: island.naam }),
          el('small', { text: here ? 'Hier ben je' : `${size.w} bij ${size.d}` }),
        )
      }),
    )
    body.replaceChildren(el('h2', { text: 'Hoe ga je?' }), vehicles, el('h2', { text: 'Waar wil je heen?' }), islands)
  }

  async function go(index: number): Promise<void> {
    if (going) return
    going = true
    app.audio.play('tap')
    render()
    sheet.style.visibility = 'hidden'
    top.style.visibility = 'hidden'
    try {
      await app.travelTo(index, vehicle)
    } finally {
      if (!disposed) app.go('menu')
    }
  }

  let disposed = false
  render()
  root.append(top, el('div.spacer'), sheet)
  const unwatch = watchInsets(app, top, sheet)
  return {
    root,
    dispose: () => {
      disposed = true
      unwatch()
    },
  }
}
