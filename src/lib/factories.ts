import { v4 as uuid } from 'uuid'
import { getTodayKey } from '../utils/dateMethods'
import { HYDRATION } from '../types/enums'
import {
  EntryProps,
  ErrandProps,
  HydrationProps,
  RoutineProps,
} from '../types/appTypes'

export function createEntry(current: string[] = [], date?: string): EntryProps {
  const routines = current.map((name: string) => createRoutine(name))

  const today = date ?? getTodayKey()
  return {
    id: date ?? today,
    date: date ?? today,
    hydration: createHydration(),
    notes: '',
    routines,
  }
}

export function createHydration(goal?: number): HydrationProps {
  return {
    goal: goal ?? HYDRATION.DEFAULT_GOAL,
    totalOz: 0,
  }
}

export function createRoutine(name: string): RoutineProps {
  name = name ?? '[EMPTY]'

  return {
    id: uuid(),
    name,
    complete: false,
    // change to Date.now() when completed
    timestamp: 0,
  }
}

export function createErrand(name: string): ErrandProps {
  name = name ?? '[EMPTY]'

  return {
    id: uuid(),
    name,
    complete: false,
    timeAssigned: Date.now(),
    timeExecuted: 0,
  }
}
