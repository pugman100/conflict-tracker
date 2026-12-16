interface Props {
  title: string
  items: { name: string; count: number }[]
  empty?: string
}

/** Ranked list with a thin bar showing each item's share of the top count. */
export default function RankedList({ title, items, empty = 'Nothing yet' }: Props) {
  const max = items[0]?.count ?? 1
  return (
    <section className="card">
      <h2>{title}</h2>
      {items.length === 0 ? (
        <p className="muted small">{empty}</p>
      ) : (
        <ol className="ranked">
          {items.map((it, i) => (
            <li key={it.name}>
              <span className="rank">{i + 1}</span>
              <div className="ranked-body">
                <div className="ranked-row">
                  <span>{it.name}</span>
                  <strong>{it.count}</strong>
                </div>
                <div className="bar-track">
                  <div className="bar" style={{ width: `${(it.count / max) * 100}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
