import fs from 'fs/promises'
import path, { dirname } from 'path'
import { fileURLToPath } from 'url'
// import { v4 as uuid } from 'uuid'
import { EntriesArchiveProps, EntryProps } from '../../types/appTypes'
import { HYDRATION } from '../../types/enums'
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const DB_PATH = path.join(__dirname, '../../db/entries.json')

class EntryService {
  private async ensureDbExists(): Promise<void> {
    try {
      await fs.access(DB_PATH)
    } catch {
      // create file if it doesn't exist
      await fs.writeFile(DB_PATH, '{}', 'utf-8')
    }
  }

  async getEntries(): Promise<EntriesArchiveProps> {
    try {
      await this.ensureDbExists()
      const data = await fs.readFile(DB_PATH, 'utf-8')
      return JSON.parse(data) || {}
    } catch (err) {
      console.error(`Error reading entries:`, err)
      return {}
    }
  }

  async getEntry(dateKey: string): Promise<EntryProps | null> {
    const entries = await this.getEntries()
    return entries[dateKey] || null
  }

  async saveEntries(entries: EntriesArchiveProps): Promise<void> {
    try {
      await fs.writeFile(DB_PATH, JSON.stringify(entries, null, 2), 'utf-8')
    } catch (err) {
      console.error('Error saving entries:', err)
      throw err
    }
  }

  async saveEntry(dateKey: string, entry: EntryProps): Promise<EntryProps> {
    const entries = await this.getEntries()
    entries[dateKey] = entry
    await this.saveEntries(entries)

    return entry
  }

  async updateEntry(
    dateKey: string,
    updates: Partial<EntryProps>
  ): Promise<EntryProps | null> {
    const entries = await this.getEntries()

    if (!entries[dateKey]) {
      // create a new entry if it doesn't exist
      entries[dateKey] = {
        // id: uuid(),
        id: dateKey,
        date: dateKey,
        hydration: { totalOz: 0 },
        notes: 'No notes added.',
        routines: [],
        ...updates,
      }
    } else {
      // update existing entry
      entries[dateKey] = {
        ...entries[dateKey],
        ...updates,
      }
    }

    await this.saveEntries(entries)
    return entries[dateKey]
  }

  async updateEntryHydration(
    dateKey: string,
    totalOz: number
  ): Promise<EntryProps> {
    const entries = await this.getEntries()

    if (!entries[dateKey]) {
      entries[dateKey] = {
        // id: uuid(),
        id: dateKey,
        date: dateKey,
        hydration: { totalOz, goal: HYDRATION.DEFAULT_GOAL },
        notes: 'No notes added',
        routines: [],
      }
    } else {
      entries[dateKey].hydration = {
        goal: HYDRATION.DEFAULT_GOAL,
        ...(entries[dateKey].hydration || {}),
        totalOz,
      }
    }

    await this.saveEntries(entries)
    return entries[dateKey]
  }
}

// export singleton instance
export const entryService = new EntryService()
