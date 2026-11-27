/** Turning earned land and play into new islands and vehicles. Islands are only ever added. */
import { VEHICLE_IDS, emptyIsland, type Islands, type VehicleId } from '../storage/schema'
import { islandName } from './islands'

export function addNewIslands(islands: Islands, steps: number[]): { islands: Islands; added: number[] } {
  const added: number[] = []
  const list = [...islands.list]
  while (list.length < steps.length) {
    added.push(list.length)
    list.push(emptyIsland(islandName(list.length)))
  }
  return { islands: added.length ? { ...islands, list } : islands, added }
}

export function newVehicles(islands: Islands, earned: VehicleId[]): { islands: Islands; added: VehicleId[] } {
  const added = earned.filter((id) => !islands.vehicles.includes(id))
  if (added.length === 0) return { islands, added }
  const have = new Set([...islands.vehicles, ...added])
  return { islands: { ...islands, vehicles: VEHICLE_IDS.filter((id) => have.has(id)) }, added }
}
