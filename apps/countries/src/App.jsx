// 2.18 to 2.20: the data of the countries.
//
// 2.18 the search finds the countries of the restcountries API. If more than
// ten match, the user is asked to be more specific. If exactly one matches,
// its details are shown.
// 2.19 when several countries match, a "show" button is added next to each of
// them, and it shows the details of that country.
// 2.20 the details include the weather of the capital.
import { useEffect, useRef, useState } from 'react'

import CountryDetails from './components/CountryDetails.jsx'
import CountryList from './components/CountryList.jsx'
import { fetchCountries } from './services/countries.js'

const TOO_MANY = 10

const App = () => {
  const [name, setName] = useState('')
  const [countries, setCountries] = useState([])
  const [selected, setSelected] = useState(null)
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const abortRef = useRef(null)
  const requestSeqRef = useRef(0)

  useEffect(() => () => {
    abortRef.current?.abort()
  }, [])

  const search = async (event) => {
    event.preventDefault()
    abortRef.current?.abort()
    const requestId = ++requestSeqRef.current

    setSelected(null)
    setError(null)
    setMessage(null)

    const query = name.trim()
    if (!query) {
      setCountries([])
      setLoading(false)
      setMessage('Type the name of a country')
      return
    }

    const controller = new AbortController()
    abortRef.current = controller
    setLoading(true)

    try {
      const found = await fetchCountries(query, { signal: controller.signal })
      if (requestId !== requestSeqRef.current) return

      if (found.length === 0) {
        setCountries([])
        setMessage('No matching countries found')
        return
      }
      if (found.length > TOO_MANY) {
        setCountries([])
        setMessage('too many matches, please be more specific')
        return
      }
      setCountries(found)
      if (found.length === 1) {
        setSelected(found[0])
      }
    } catch (err) {
      if (err?.name === 'AbortError' || requestId !== requestSeqRef.current) {
        return
      }
      setCountries([])
      setError('Could not reach the service of countries')
    } finally {
      if (requestId === requestSeqRef.current) {
        setLoading(false)
      }
    }
  }

  return (
    <main className="stack">
      <h1>Data for countries</h1>

      <form className="card stack" onSubmit={search} aria-busy={loading}>
        <label className="field" htmlFor="country-search">
          <span>find a country</span>
          <input
            id="country-search"
            type="search"
            name="country"
            data-testid="country-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <div className="actions">
          <button type="submit" data-testid="search">
            search
          </button>
        </div>
      </form>

      {error ? <p className="alert error" role="alert" data-testid="error">{error}</p> : null}
      {message ? <p className="alert" role="status" aria-live="polite" data-testid="message">{message}</p> : null}

      {selected ? (
        <CountryDetails country={selected} />
      ) : (
        <CountryList countries={countries} onShow={setSelected} />
      )}
    </main>
  )
}

export default App
