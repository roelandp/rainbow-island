import type { App, Screen } from '../app'
import { CAPES, HATS, lockedText, toggleItem, unlocked, type Hat, type HatMount, type Look, type Unlock } from '../content/looks'
import { el } from './dom'

/** Dress Katrien up with what she earned: hats and other things for her head, and a cape. */
export function aankledenScreen(app: App): Screen {
  const root = el('div.screen.solid')
  const top = el('div.topbar', {}, el('button.btn.small', { onclick: () => app.go('menu') }, '← Klaar'), el('h1', { text: 'Aankleden' }))
  const preview = el('img.dress-preview', { alt: 'Katrien' }) as HTMLImageElement
  const sections = el('div')
  app.holdScene(true)

  const progress = app.lookProgress()
  let look: Look = { ...app.store.profile.look, hats: [...app.store.profile.look.hats], pattern: null }

  function save(): void {
    app.store.update((p) => {
      p.look = look
    })
    app.applyLook()
    app.audio.play('tap')
    render()
  }

  function chip(label: string, on: boolean, u: Unlock, onClick: () => void): HTMLElement {
    const open = unlocked(u, progress)
    return el(
      `button.dress-chip${on ? '.on' : ''}${open ? '' : '.locked'}`,
      { onclick: () => open && onClick() },
      el('span', { text: open ? label : `🔒 ${label}` }),
      open ? null : el('small', { text: lockedText(u) }),
    )
  }

  function itemPanel(title: string, mounts: HatMount[], tip?: string): HTMLElement {
    const items = HATS.filter((h: Hat) => mounts.includes(h.mount))
    return el(
      'div.card.panel',
      {},
      el('h2', { text: title }),
      tip ? el('p.tiny', { text: tip }) : null,
      el('div.dress-row', {}, ...items.map((h) =>
        chip(h.naam, look.hats.includes(h.id), h.unlock, () => {
          look = toggleItem(look, h.id)
          save()
        }),
      )),
    )
  }

  function render(): void {
    const url = app.dresser.dataUrl('beg')
    if (url) preview.src = url
    const panels: (HTMLElement | null)[] = [
      itemPanel('Op haar kop', ['head', 'face', 'over'], 'Je mag er meer kiezen.'),
      itemPanel('Om haar nek', ['neck']),
      itemPanel('In haar bek en pootje', ['mouth', 'paw']),
      app.is3d ? null : el('div.card.panel', {}, el('h2', { text: 'Cape' }), el('div.dress-row', {},
        chip('Geen', look.cape === null, { kind: 'rounds', at: 0 }, () => {
          look = { ...look, cape: null }
          save()
        }),
        ...CAPES.map((c) =>
          chip(c.naam, look.cape === c.id, c.unlock, () => {
            look = { ...look, cape: c.id }
            save()
          }),
        ),
      )),
    ]
    sections.replaceChildren(...panels.filter((x): x is HTMLElement => x !== null))
  }

  const unsub = app.dresser.subscribe(() => {
    const url = app.dresser.dataUrl('beg')
    if (url) preview.src = url
  })
  render()

  root.append(top, el('div.scroller', {}, el('div.narrow', {}, el('div.dress-stage', {}, preview), sections)))
  return {
    root,
    dispose: () => {
      unsub()
      app.holdScene(false)
    },
  }
}
