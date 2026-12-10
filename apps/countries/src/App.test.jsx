// The tests of the countries application (2.18 to 2.20).
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App.jsx'

const country = (common) => ({
  name: { common },
  capital: ['Capital of ' + common],
  area: 1000,
  population: 1000,
  flag: 'flag-of-' + common,
  languages: { eng: 'English' },
})

beforeEach(() => {
  globalThis.fetch = vi.fn(() =>
    Promise.resolve({ ok: true, json: () => Promise.resolve({}) })
  )
})

const mockCountries = (list) => {
  globalThis.fetch = vi.fn((url) => {
    if (String(url).includes('restcountries')) {
      return Promise.resolve({ ok: true, json: () => Promise.resolve(list) })
    }
    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({ main: { temp: 21, feels_like: 20 }, weather: [{ description: 'clear' }] }),
    })
  })
}

describe('Data for countries (2.18 to 2.20)', () => {
  it('asks to be more specific when there are too many matches (2.18)', async () => {
    mockCountries(Array.from({ length: 11 }, (_, index) => country('Country ' + index)))
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByTestId('country-input'), 'land')
    await user.click(screen.getByTestId('search'))

    expect(await screen.findByTestId('message')).toHaveTextContent('too many matches')
  })

  it('shows the details when exactly one country matches (2.18)', async () => {
    mockCountries([country('Finland')])
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByTestId('country-input'), 'finland')
    await user.click(screen.getByTestId('search'))

    expect(await screen.findByTestId('country-details')).toHaveTextContent('Finland')
    expect(screen.getByTestId('country-details')).toHaveTextContent('Capital of Finland')
  })

  it('shows a show button for every country of the list (2.19)', async () => {
    mockCountries([country('Finland'), country('Sweden')])
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByTestId('country-input'), 'fin')
    await user.click(screen.getByTestId('search'))

    expect(await screen.findByTestId('show-Finland')).toBeInTheDocument()
    expect(screen.getByTestId('show-Sweden')).toBeInTheDocument()
  })

  it('shows the details of the country of the show button (2.19)', async () => {
    mockCountries([country('Finland'), country('Sweden')])
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByTestId('country-input'), 'fin')
    await user.click(screen.getByTestId('search'))
    await user.click(await screen.findByTestId('show-Sweden'))

    expect(await screen.findByTestId('country-details')).toHaveTextContent('Sweden')
  })

  it('shows the weather of the capital (2.20)', async () => {
    vi.stubEnv('VITE_WEATHER_KEY', 'a-test-key')
    mockCountries([country('Finland')])
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByTestId('country-input'), 'finland')
    await user.click(screen.getByTestId('search'))

    expect(await screen.findByTestId('weather')).toHaveTextContent('weather in Capital of Finland')
    vi.unstubAllEnvs()
  })

  it('says that the weather is not available without a key (2.20)', async () => {
    vi.stubEnv('VITE_WEATHER_KEY', '')
    mockCountries([country('Finland')])
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByTestId('country-input'), 'finland')
    await user.click(screen.getByTestId('search'))

    expect(await screen.findByTestId('weather')).toHaveTextContent('the weather is not available')
    vi.unstubAllEnvs()
  })
})
