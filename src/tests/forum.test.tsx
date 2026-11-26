import { act, render, renderHook, screen, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/data/supabase', () => ({
  checkSupabase: () => new Promise(() => {}),
  isSupabaseConfigured: false,
  getSupabaseClient: () => null,
}))
import App from '@/App'
import { StoreProvider, useStore } from '@/lib/data/store'
import { DEMO_CREDENTIALS } from '@/lib/data/seed'

function wrapper({ children }: { children: ReactNode }) {
  return <StoreProvider>{children}</StoreProvider>
}

function visit(path: string) {
  window.history.pushState({}, '', path)
  render(<App />)
}

describe('guest browsing', () => {
  it('lets visitors browse projects, learning paths, and forum threads without login', async () => {
    visit('/explore/projects')
    expect(screen.getByRole('heading', { name: 'Jelajahi Proyek' })).toBeInTheDocument()
    expect(screen.getByText('Kampus Connect')).toBeInTheDocument()
    expect(screen.queryByText('Selamat datang kembali')).not.toBeInTheDocument()
  })

  it('shows learning content to guests and only asks for login on an action', async () => {
    visit('/explore/learn/lt_design')
    expect(screen.getByRole('heading', { name: 'Dasar Product Design' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Riset Pengguna Ringan' })).toBeInTheDocument()
    expect(screen.getByText('Masuk untuk menyimpan progres belajarmu.')).toBeInTheDocument()
  })

  it('shows forum content to guests', () => {
    visit('/explore/forum')
    expect(screen.getByRole('heading', { name: 'Forum Diskusi' })).toBeInTheDocument()
    expect(screen.getByText(/Perkenalan: saya Rani/)).toBeInTheDocument()
    expect(screen.getByText('Masuk untuk memulai diskusi')).toBeInTheDocument()
  })

  it('redirects protected routes to login and remembers the destination', async () => {
    visit('/dashboard')
    await waitFor(() => expect(screen.getByText('Selamat datang kembali')).toBeInTheDocument())
    expect(window.location.pathname).toBe('/login')
    expect(window.location.search).toContain('redirect=%2Fdashboard')
  })
})

describe('forum store actions', () => {
  it('blocks writing for guests', () => {
    const { result } = renderHook(() => useStore(), { wrapper })
    expect(result.current.createForumThread({ categoryId: 'fc_general', title: 'Halo', body: 'Test', tags: [] }).error?.code).toBe('UNAUTHENTICATED')
    expect(result.current.createForumReply('ft_1', 'Halo').error?.code).toBe('UNAUTHENTICATED')
    expect(result.current.toggleForumReplyLike('fr_1').error?.code).toBe('UNAUTHENTICATED')
  })

  it('lets signed-in users post, reply, and like', () => {
    const { result } = renderHook(() => useStore(), { wrapper })
    act(() => {
      expect(result.current.login(DEMO_CREDENTIALS.student.email, DEMO_CREDENTIALS.student.password).success).toBe(true)
    })

    let threadId = ''
    act(() => {
      const created = result.current.createForumThread({
        categoryId: 'fc_engineering', title: 'Tips debugging bareng', body: 'Bagikan trik kalian.', tags: ['debugging'],
      })
      expect(created.success).toBe(true)
      threadId = created.data!.id
    })
    expect(result.current.data.forumThreads.some((thread) => thread.id === threadId)).toBe(true)

    let replyId = ''
    act(() => {
      const replied = result.current.createForumReply(threadId, 'Coba log state-nya dulu.')
      expect(replied.success).toBe(true)
      replyId = replied.data!.id
    })
    act(() => {
      expect(result.current.toggleForumReplyLike(replyId).success).toBe(true)
    })
    expect(result.current.data.forumReplies.find((reply) => reply.id === replyId)?.likes).toContain(result.current.currentUser!.id)
  })
})
