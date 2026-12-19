// 2.18: the details of a country.
//
// 2.20: the details also carry the weather of its capital.
import { useEffect, useState } from 'react'

import { fetchWeather } from '../services/countries.js'

const languagesOf = (country) => Object.values(country.languages || {}).join(', ')

const CountryDetails = ({ country }) => {
  const [weather, setWeather] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    const capital = country.capital?.[0]
    if (!capital) {
      setWeather({ available: false, reason: 'this country has no capital' })
      return () => {
        active = false
        controller.abort()
      }
    }

    setWeather(null)
    fetchWeather(capital, { signal: controller.signal })
      .then((result) => {
        if (active) setWeather(result)
      })
      .catch((err) => {
        if (active && err?.name !== 'AbortError') {
          setWeather({ available: false, reason: 'the weather service did not answer' })
        }
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [country])

  const capitalsText = country.capital?.length ? country.capital.join(', ') : 'unknown'

  return (
    <section className="card stack" data-testid="country-details">
      <h2>{country.name.common}</h2>
      <p className="muted">
        capital: {capitalsText} · area: {country.area} km2 · population:{' '}
        {country.population}
      </p>
      <p className="muted">languages: {languagesOf(country) || 'unknown'}</p>
      <p className="row-value" aria-label={`Flag of ${country.name.common}`}>{country.flag}</p>

      <div className="card" data-testid="weather" role="status" aria-live="polite">
        {weather === null ? <p className="muted">looking for the weather...</p> : null}
        {weather && weather.available ? (
          <p>
            <strong>weather in {country.capital?.[0]}</strong>: {weather.temperature ?? 'N/A'} C (
            {weather.description || 'clear'})
          </p>
        ) : null}
        {weather && !weather.available ? (
          <p className="muted">the weather is not available: {weather.reason}</p>
        ) : null}
      </div>
    </section>
  )
}

export default CountryDetails
