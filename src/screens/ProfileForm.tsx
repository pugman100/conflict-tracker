import { useState } from 'react'
import { db, type Profile } from '../db.ts'
import { GENDERS } from '../options.ts'
import { MONTHS } from '../dates.ts'
import { SingleChoice } from '../components/Choices.tsx'

const thisYear = new Date().getFullYear()
const YEARS = Array.from({ length: 90 }, (_, i) => thisYear - 13 - i)

interface Props {
  existing?: Profile
  onDone?: () => void
}

/** First-run setup, also used to edit the profile from Settings. */
export default function ProfileForm({ existing, onDone }: Props) {
  const [name, setName] = useState(existing?.name ?? '')
  const [gender, setGender] = useState<string | null>(existing?.gender ?? null)
  const [birthYear, setBirthYear] = useState<number | ''>(existing?.birthYear ?? '')
  const [birthMonth, setBirthMonth] = useState<number | ''>(existing?.birthMonth ?? '')

  const valid = name.trim() !== '' && gender !== null && birthYear !== '' && birthMonth !== ''

  async function save() {
    if (!valid) return
    await db.profile.put({
      id: 'me',
      name: name.trim(),
      gender: gender!,
      birthYear: Number(birthYear),
      birthMonth: Number(birthMonth),
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    })
    onDone?.()
  }

  return (
    <>
      {!existing && (
        <>
          <h1>Welcome</h1>
          <p className="lead">
            A few details help the app give you insight. A nickname is fine, and nothing ever leaves
            this device.
          </p>
        </>
      )}
      <label className="field">
        <span>Name or nickname</span>
        <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
      </label>
      <div className="field">
        <span>Gender</span>
        <SingleChoice options={GENDERS} value={gender} onChange={setGender} />
      </div>
      <div className="field">
        <span>Birth month and year</span>
        <p className="muted small">Only used to work out your age. We never ask for the day.</p>
        <div className="row">
          <select value={birthMonth} onChange={(e) => setBirthMonth(Number(e.target.value) || '')}>
            <option value="">Month</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
          <select value={birthYear} onChange={(e) => setBirthYear(Number(e.target.value) || '')}>
            <option value="">Year</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>
      <button className="button button-primary" disabled={!valid} onClick={save}>
        {existing ? 'Save profile' : 'Get started'}
      </button>
    </>
  )
}
