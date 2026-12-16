import { useRef, useState } from 'react'
import { lastBackupAt, readBackup, restoreBackup, saveBackup } from '../backup.ts'

type Pending = Awaited<ReturnType<typeof readBackup>>

export default function BackupPanel() {
  const [last, setLast] = useState(lastBackupAt())
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null)
  const [pending, setPending] = useState<Pending | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  async function onSave() {
    setMsg(null)
    const r = await saveBackup()
    if (r === 'cancelled') return
    setLast(lastBackupAt())
    setMsg({
      text:
        r === 'shared'
          ? 'Backup ready. Choose "Save to Files" or a cloud folder you trust.'
          : 'Backup saved to your Downloads folder.',
    })
  }

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    try {
      setPending(await readBackup(f))
      setMsg(null)
    } catch (err) {
      setMsg({ text: (err as Error).message, error: true })
    }
  }

  return (
    <section className="card">
      <h2>Backup</h2>
      <p className="muted small">
        Your data only lives on this device. Save a backup file to keep it safe if you delete the
        app or reset your phone.
      </p>
      <p className="small">
        Last backup:{' '}
        <strong>{last ? new Date(last).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : 'never'}</strong>
      </p>
      <button className="button button-primary" onClick={onSave}>Save backup</button>
      <div className="spacer" />
      <button className="button" onClick={() => fileInput.current?.click()}>Restore from backup</button>
      <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={onPick} />

      {pending && (
        <div className="confirm">
          <p>
            This backup from{' '}
            {new Date(pending.exportedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}{' '}
            has {pending.conflicts.length} {pending.conflicts.length === 1 ? 'entry' : 'entries'}. Restoring replaces
            everything currently on this device.
          </p>
          <div className="row">
            <button className="button" onClick={() => setPending(null)}>Cancel</button>
            <button
              className="button button-danger"
              onClick={async () => {
                await restoreBackup(pending)
                setPending(null)
                setLast(lastBackupAt())
                setMsg({ text: 'Backup restored.' })
              }}
            >
              Restore
            </button>
          </div>
        </div>
      )}
      {msg && <p className={'small ' + (msg.error ? 'error' : 'ok')}>{msg.text}</p>}
    </section>
  )
}
