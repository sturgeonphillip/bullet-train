import fs from 'fs/promises'
import path, { dirname } from 'path'
import { fileURLToPath } from 'url'
// import { v4 as uuid } from 'uuid'
import { EntriesArchiveProps, EntryProps } from '../../types/appTypes'
import { HYDRATION } from '../../types/enums'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const DB_PATH = path.join(__dirname, '../../../db/entries.json')

class EntryService {
  private async ensureDbExists(): Promise<void> {
    try {
      await fs.access(DB_PATH)
      console.log('DB file exists at:', DB_PATH)
    } catch {
      console.log('Creating DB file at:', DB_PATH)

      // ensure directory exists
      await fs.mkdir(path.join(__dirname, DB_PATH), { recursive: true })
      await fs.writeFile(DB_PATH, '{}', 'utf-8')

      await fs.writeFile(DB_PATH, '{}', 'utf-8')
    }
  }

  async getEntries(): Promise<EntriesArchiveProps> {
    try {
      console.log('getEntries: Reading from: ', DB_PATH)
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
      console.log('saveEntries: Saving to:', DB_PATH)
      console.log('saveEntries: Data to save:', entries)
      await this.ensureDbExists()

      await fs.writeFile(DB_PATH, JSON.stringify(entries, null, 2), 'utf-8')
      console.log('saveEntries: Successfully saved.')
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

  async updateHydration(dateKey: string, totalOz: number): Promise<EntryProps> {
    console.log('=== updateHydration called ===')
    console.log('dateKey:', dateKey)
    console.log('totalOz:', totalOz)

    try {
      const entries = await this.getEntries()
      console.log('Current entries:', entries)

      if (!entries[dateKey]) {
        console.log('Creating new entry for dateKey:', dateKey)

        entries[dateKey] = {
          id: dateKey,
          date: dateKey,
          hydration: { totalOz, goal: HYDRATION.DEFAULT_GOAL },
          notes: 'No notes added.',
          routines: [],
        }
      } else {
        console.log('Updating existing entry for dateKey:', dateKey)
        console.log('Existing entry: ', entries[dateKey])
        entries[dateKey].hydration = {
          goal: HYDRATION.DEFAULT_GOAL,
          ...(entries[dateKey].hydration || {}),
          totalOz,
        }
      }

      console.log('Updated entry:', entries[dateKey])
      await this.saveEntries(entries)

      console.log('updateHydration: Successfully updated and saved.')

      return entries[dateKey]
    } catch (err) {
      console.error('=== ERROR in updateHydration ===')
      console.error('Error details:', err)
      throw err
    }
  }
}

// export singleton instance
export const entryService = new EntryService()
