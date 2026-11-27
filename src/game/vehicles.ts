/** How Katrien travels between islands. Earned by playing, counted from the islands update. */
import type { VehicleId } from '../storage/schema'

export interface Vehicle {
  id: VehicleId
  naam: string
  emoji: string
  unlock: { kind: 'start' | 'rounds' | 'days'; at: number }
}

export const VEHICLES: Vehicle[] = [
  { id: 'boot', naam: 'Bootje', emoji: '⛵', unlock: { kind: 'start', at: 0 } },
  { id: 'vliegtuig', naam: 'Rood vliegtuigje', emoji: '✈️', unlock: { kind: 'rounds', at: 10 } },
  { id: 'motor', naam: 'Motor', emoji: '🏍️', unlock: { kind: 'days', at: 5 } },
]

export function vehicleById(id: VehicleId): Vehicle {
  return VEHICLES.find((v) => v.id === id) ?? VEHICLES[0]
}

export function earnedVehicles(roundsSince: number, daysSince: number): VehicleId[] {
  return VEHICLES.filter((v) => (v.unlock.kind === 'start' ? true : v.unlock.kind === 'rounds' ? roundsSince >= v.unlock.at : daysSince >= v.unlock.at)).map((v) => v.id)
}

export function vehicleLockedText(id: VehicleId): string {
  const u = vehicleById(id).unlock
  return u.kind === 'rounds' ? `na ${u.at} rondes` : u.kind === 'days' ? `na ${u.at} dagen spelen` : ''
}
