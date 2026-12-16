interface SingleProps<T extends string> {
  options: readonly T[]
  value: T | null
  onChange: (v: T) => void
  labels?: Partial<Record<T, string>>
}

/** Pick one option. Rendered as large tappable buttons. */
export function SingleChoice<T extends string>({ options, value, onChange, labels }: SingleProps<T>) {
  return (
    <div className="choices" role="radiogroup">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === o}
          className={'choice' + (value === o ? ' selected' : '')}
          onClick={() => onChange(o)}
        >
          {labels?.[o] ?? o}
        </button>
      ))}
    </div>
  )
}

interface MultiProps {
  options: readonly string[]
  value: string[]
  onChange: (v: string[]) => void
}

/** Pick any number of options. */
export function MultiChoice({ options, value, onChange }: MultiProps) {
  const toggle = (o: string) =>
    onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o])
  return (
    <div className="choices">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role="checkbox"
          aria-checked={value.includes(o)}
          className={'choice' + (value.includes(o) ? ' selected' : '')}
          onClick={() => toggle(o)}
        >
          <span className="check" aria-hidden="true">{value.includes(o) ? '✓' : ''}</span>
          {o}
        </button>
      ))}
    </div>
  )
}

interface YesNoProps {
  label: string
  value: boolean | null
  onChange: (v: boolean | null) => void
}

/** A yes / no question. Tapping the selected answer again clears it. */
export function YesNo({ label, value, onChange }: YesNoProps) {
  return (
    <div className="yesno">
      <div className="yesno-label">{label}</div>
      <div className="yesno-buttons">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            type="button"
            className={'choice' + (value === v ? ' selected' : '')}
            aria-pressed={value === v}
            onClick={() => onChange(value === v ? null : v)}
          >
            {v ? 'Yes' : 'No'}
          </button>
        ))}
      </div>
    </div>
  )
}
