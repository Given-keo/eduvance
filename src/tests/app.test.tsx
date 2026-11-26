import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '@/App'

describe('app shell smoke test', () => {
  it('renders the landing page and toggles language and theme', async () => {
    render(<App />)

    expect(screen.getByText('Temukan proyek yang')).toBeInTheDocument()
    expect(screen.getByText('cocok dengan dirimu.')).toBeInTheDocument()

    fireEvent.click(screen.getByLabelText('Switch language'))
    await waitFor(() => expect(screen.getByText('Find projects that')).toBeInTheDocument())
    expect(screen.getByText('fit who you are.')).toBeInTheDocument()

    const wasDark = document.documentElement.classList.contains('dark')
    fireEvent.click(screen.getByLabelText('Toggle theme'))
    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(!wasDark))
  })
})
