'use client'

import { useEffect, useState } from 'react'

type Shared = { name: string; colours: string[]; created_at: number }

export const runtime = 'edge'

export default function PalettePage({ params }: { params: Promise<{ code: string }> }) {
  const [data, setData] = useState<Shared | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    void (async () => {
      const { code } = await params
      const res = await fetch(`/api/share/${code}`)
      if (!res.ok) {
        setError(true)
        return
      }
      setData((await res.json()) as Shared)
    })()
  }, [params])

  return (
    <div className="mx-auto w-full max-w-[900px] px-4 py-8">
      <p className="head text-[22px]">Tint</p>
      {error ? (
        <p className="mt-8 text-[13px]" style={{ color: 'var(--muted)' }}>
          This palette is not available.
        </p>
      ) : !data ? (
        <p className="mt-8 text-[13px]" style={{ color: 'var(--muted)' }}>
          Loading…
        </p>
      ) : (
        <>
          <h1 className="head mt-6 text-[28px]">{data.name}</h1>
          <section className="mt-4 grid grid-cols-2 gap-1 md:grid-cols-5">
            {data.colours.map((c, i) => (
              <div key={`${c}-${i}`} className="flex h-[140px] items-end p-3 md:h-[200px]" style={{ background: c }}>
                <span className="mono text-[11px] uppercase" style={{ color: '#fff', mixBlendMode: 'difference' }}>
                  {c}
                </span>
              </div>
            ))}
          </section>
          <p className="mono mt-4 text-[10.5px]" style={{ color: 'var(--muted)' }}>
            {new Date(data.created_at).toISOString().slice(0, 10)}
          </p>
        </>
      )}
    </div>
  )
}
