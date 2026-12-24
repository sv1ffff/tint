import { code, db, ensureSchema } from '../db'

export const runtime = 'edge'

type Palette = { id: string; name: string; colours: string[]; share_code: string; created_at: number }

export async function GET(request: Request) {
  const owner = request.headers.get('x-owner') ?? ''
  if (owner.length < 8) return Response.json({ error: 'missing_owner' }, { status: 400 })

  const database = db()
  await ensureSchema(database)
  const rows = await database
    .prepare('SELECT id, name, colours, share_code, created_at FROM palettes WHERE owner = ? ORDER BY created_at DESC LIMIT 60')
    .bind(owner)
    .all<{ id: string; name: string; colours: string; share_code: string; created_at: number }>()

  const palettes: Palette[] = (rows.results ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    colours: JSON.parse(row.colours) as string[],
    share_code: row.share_code,
    created_at: row.created_at
  }))

  return Response.json({ palettes })
}

export async function POST(request: Request) {
  const owner = request.headers.get('x-owner') ?? ''
  if (owner.length < 8) return Response.json({ error: 'missing_owner' }, { status: 400 })

  let payload: { name?: string; colours?: string[] } = {}
  try {
    payload = await request.json()
  } catch {
    return Response.json({ error: 'bad_json' }, { status: 400 })
  }

  const colours = (payload.colours ?? []).filter((c) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 8)
  if (!colours.length) return Response.json({ error: 'no_colours' }, { status: 400 })

  const database = db()
  await ensureSchema(database)

  const id = crypto.randomUUID()
  const shareCode = code()
  const now = Date.now()
  const name = (payload.name ?? 'Palette').slice(0, 80)

  await database
    .prepare('INSERT INTO palettes (id, owner, share_code, name, colours, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(id, owner, shareCode, name, JSON.stringify(colours), now)
    .run()

  return Response.json({ id, name, colours, share_code: shareCode, created_at: now })
}
