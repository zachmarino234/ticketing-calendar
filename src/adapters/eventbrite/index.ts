import { fetchEvents } from './fetch'
import { toPerformances } from './transform'
import type { Performance } from '../../core/types'

export async function getPerformances(): Promise<Performance[]> {
  return toPerformances(await fetchEvents())
}