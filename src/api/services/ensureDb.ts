import fs from 'node:fs/promises'
import path, { dirname } from 'path'
import { fileURLToPath } from 'node:url'
import { v4 as uuid } from 'uuid'
import { getTodayKey } from '../../utils/dateMethods'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const DB_DIR = path.join(__dirname, '../../../db')
const ROUTINES_PATH = path.join(DB_DIR, 'routines.json')

const STARTER_ROUTINES = ['Walk Dogs', 'Pray', 'Row']

interface RoutineDefinition {
  id: string
  name: string
  createdOn: string
  archivedOn: string | null
}

function createStarterRoutines(): RoutineDefinition[] {
  const createdOn = getTodayKey()

  return STARTER_ROUTINES.map((name) => ({
    id: uuid(),
    name,
    createdOn,
    archivedOn: null,
  }))
}

async function createFileIfMissing(filePath: string, data: unknown) {
  try {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), {
      encoding: 'utf8',
      flag: 'wx',
    })
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'EEXIST') {
      throw err
    }
  }
}

// db/ isn't tracked by git, so a new checkout starts without it
export async function ensureDb() {
  await fs.mkdir(DB_DIR, { recursive: true })

  await Promise.all([
    createFileIfMissing(path.join(DB_DIR, 'entries.json'), {}),
    createFileIfMissing(path.join(DB_DIR, 'errands.json'), []),
    createFileIfMissing(path.join(DB_DIR, 'list.json'), {}),
    createFileIfMissing(path.join(DB_DIR, 'drafts.json'), []),
    createFileIfMissing(ROUTINES_PATH, createStarterRoutines()),
  ])
}

export async function getActiveRoutineNames(): Promise<string[]> {
  const content = await fs.readFile(ROUTINES_PATH, 'utf8')
  const routines: RoutineDefinition[] = JSON.parse(content)

  return routines
    .filter((routine) => routine.archivedOn === null)
    .map((routine) => routine.name)
}
