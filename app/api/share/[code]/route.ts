import { db, ensureSchema } from '../../db'

export const runtime = 'edge'

export async function GET(_request: Request, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params
  if (!/^[a-z0-9]{8}$/.test(code)) return Response.json({ error: 'bad_code' }, { status: 400 })

  const database = db()
  await ensureSchema(database)
  const row = await database
    .prepare('SELECT name, colours, created_at FROM palettes WHERE share_code = ?')
    .bind(code)
    .first<{ name: string; colours: string; created_at: number }>()

  if (!row) return Response.json({ error: 'not_found' }, { status: 404 })
  return Response.json({ name: row.name, colours: JSON.parse(row.colours) as string[], created_at: row.created_at })
}
