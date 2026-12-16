import { useEffect, useState } from 'react'
import { requestPersistentStorage } from '../db.ts'

export default function Settings() {
  const [persisted, setPersisted] = useState<boolean | null>(null)

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted)
  }, [])

  return (
    <>
      <h1>Settings</h1>
      <section className="card">
        <h2>Your privacy</h2>
        <p>
          This app has no server and no accounts. Your profile and every argument you record are
          stored only in this browser on this device. Deleting the app or clearing browser data
          removes them, so keep a backup.
        </p>
      </section>
      <section className="card">
        <h2>Protect your data</h2>
        <p className="muted">
          Storage status: {persisted === null ? 'checking…' : persisted ? 'protected' : 'not protected yet'}
        </p>
        {!persisted && (
          <button
            className="button"
            onClick={async () => setPersisted(await requestPersistentStorage())}
          >
            Ask the browser to keep my data
          </button>
        )}
      </section>
      <section className="card placeholder">Backup and restore are coming in a later step.</section>
    </>
  )
}
