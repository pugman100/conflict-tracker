import { db, requestPersistentStorage, type Conflict, type Profile } from './db.ts'
import { today } from './dates.ts'
import { shareOrDownload } from './shareFile.ts'

const LAST_BACKUP_KEY = 'lastBackupAt'
const FORMAT = 'conflict-tracker-backup'

interface BackupFile {
  format: typeof FORMAT
  version: 1
  exportedAt: string
  profile: Profile | null
  conflicts: Conflict[]
}

export function lastBackupAt(): string | null {
  return localStorage.getItem(LAST_BACKUP_KEY)
}

/**
 * Save everything to a JSON file. On phones that support it, this opens the share sheet,
 * where "Save to Files" (iPhone) or "Drive / Files" (Android) are offered. Otherwise the
 * file is downloaded.
 */
export async function saveBackup(): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const data: BackupFile = {
    format: FORMAT,
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: (await db.profile.get('me')) ?? null,
    conflicts: await db.conflicts.toArray(),
  }
  const name = `conflict-tracker-backup-${today()}.json`
  const file = new File([JSON.stringify(data, null, 2)], name, { type: 'application/json' })

  const result = await shareOrDownload(file, 'Conflict Tracker backup')
  if (result === 'cancelled') return result
  localStorage.setItem(LAST_BACKUP_KEY, data.exportedAt)
  void requestPersistentStorage()
  return result
}

/** Read and check a backup file without changing anything. */
export async function readBackup(file: File): Promise<BackupFile> {
  let data: unknown
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error("This file isn't a Conflict Tracker backup.")
  }
  const b = data as Partial<BackupFile>
  if (b?.format !== FORMAT || !Array.isArray(b.conflicts)) {
    throw new Error("This file isn't a Conflict Tracker backup.")
  }
  for (const c of b.conflicts) {
    if (typeof c?.date !== 'string' || !Array.isArray(c.topics) || typeof c.withWhom !== 'string') {
      throw new Error('This backup file looks damaged.')
    }
  }
  return b as BackupFile
}

/** Replace everything on this device with the backup's contents. */
export async function restoreBackup(b: BackupFile): Promise<void> {
  await db.transaction('rw', db.profile, db.conflicts, async () => {
    await db.conflicts.clear()
    await db.conflicts.bulkAdd(b.conflicts)
    if (b.profile) await db.profile.put({ ...b.profile, id: 'me' })
  })
  localStorage.setItem(LAST_BACKUP_KEY, b.exportedAt)
}

/** True when there are entries changed since the last backup, and that backup is older than a week. */
export async function backupIsDue(): Promise<boolean> {
  const last = lastBackupAt()
  const newest = await db.conflicts.orderBy('date').toArray()
  if (newest.length === 0) return false
  if (!last) return true
  const changedSince = newest.some((c) => c.updatedAt > last)
  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString()
  return changedSince && last < weekAgo
}
