import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '')
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(url && key)

let client: SupabaseClient | null = null

export function getSupabaseClient() {
  if (!isSupabaseConfigured || !url || !key) return null
  if (!client) {
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { 'x-application-name': 'eduvance-demo' } },
    })
  }
  return client
}

export interface SupabaseStatus {
  connected: boolean
  message: string
  latencyMs?: number
  catalog?: { skills: number; interests: number }
}

/**
 * Read-only health check through PostgREST. The browser only ever holds the
 * publishable key; RLS must stay enabled (see DECISIONS.md D-02).
 */
export async function checkSupabase(): Promise<SupabaseStatus> {
  if (!isSupabaseConfigured || !url || !key) {
    return { connected: false, message: 'Supabase URL/key belum dikonfigurasi.' }
  }
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 4000)
  const started = performance.now()
  try {
    const response = await fetch(`${url}/rest/v1/skills?select=id&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: controller.signal,
    })
    const latencyMs = Math.round(performance.now() - started)
    if (!response.ok) {
      return {
        connected: false,
        latencyMs,
        message:
          response.status === 404 || response.status === 401
            ? 'Tabel katalog belum tersedia / RLS menolak anon.'
            : `Supabase merespons ${response.status}.`,
      }
    }
    const rows = (await response.json()) as unknown[]
    return {
      connected: true,
      latencyMs,
      message: rows.length > 0 ? 'Katalog Supabase siap.' : 'Terhubung, katalog masih kosong.',
      catalog: { skills: rows.length, interests: 0 },
    }
  } catch (error) {
    return {
      connected: false,
      message: error instanceof Error && error.name === 'AbortError' ? 'Supabase timeout.' : 'Supabase tidak dapat dijangkau.',
    }
  } finally {
    clearTimeout(timeout)
  }
}
