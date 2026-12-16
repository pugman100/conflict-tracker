import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, requestPersistentStorage } from '../db.ts'
import { ageFrom } from '../dates.ts'
import ProfileForm from './ProfileForm.tsx'
import BackupPanel from '../components/BackupPanel.tsx'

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
          This app has no server and no accounts, so your data will never leave your device. No one
          but you will see your data.
        </p>
        <p>
          Your profile and every argument you record are stored only in this browser on this
          device. We recommend that you keep a backup, because deleting the app or clearing browser
          data would delete your data if you don't have a backup. The button below helps you add a
          backup.
        </p>
      </section>
      <BackupPanel />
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
    </>
  )
}
