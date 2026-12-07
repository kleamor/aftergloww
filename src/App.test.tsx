import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe('Afterglow landing and setup', () => {
  it('opens the booth settings without requesting camera permission', () => {
    const mediaDevices = Object.getOwnPropertyDescriptor(navigator, 'mediaDevices')
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: undefined })
    render(<App />)
    expect(screen.getByRole('heading', { name: /hold on to/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /enter the booth/i }))
    expect(screen.getByRole('heading', { name: /make it yours/i })).toBeInTheDocument()
    expect(screen.getByText(/choose a format/i)).toBeInTheDocument()
    if (mediaDevices) Object.defineProperty(navigator, 'mediaDevices', mediaDevices)
  })

  it('changes the interface language without a page reload', async () => {
    render(<App />)
    const language = screen.getByRole('combobox', { name: 'Language' })
    fireEvent.change(language, { target: { value: 'RU' } })
    expect(
      await screen.findByText(/Маленькое аналоговое волшебство прямо в браузере/),
    ).toBeInTheDocument()
    fireEvent.change(language, { target: { value: 'EN' } })
  })
})
