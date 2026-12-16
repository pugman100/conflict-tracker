import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, requestPersistentStorage } from '../db.ts'
import { ageFrom } from '../dates.ts'
import ProfileForm from './ProfileForm.tsx'

export default function Settings() {
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const [editing, setEditing] = useState(false)
  const profile = useLiveQuery(() => db.profile.get('me'))

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted)
  }, [])

  return (
    <>
      <h1>Settings</h1>
      {profile && (
        <section className="card">
          <h2>Your profile</h2>
          {editing ? (
            <ProfileForm existing={profile} onDone={() => setEditing(false)} />
          ) : (
            <>
              <p>
                {profile.name} · {profile.gender} · {ageFrom(profile.birthYear, profile.birthMonth)} years old
              </p>
              <button className="button" onClick={() => setEditing(true)}>Edit profile</button>
            </>
          )}
        </section>
      )}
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
