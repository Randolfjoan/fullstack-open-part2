// 2.18: the countries come from a REST API in a machine readable format.
//
// The service of restcountries is used with its current version (v3.1) and
// only the fields that the exercises ask for are requested.
//
// The global fetch is used on purpose: it is what the browser offers, and it
// is what the tests can replace.
const COUNTRIES_URL = 'https://restcountries.com/v3.1/name'
const WEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather'

const FIELDS = 'name,capital,area,flag,languages,population'

export const fetchCountries = async (name) => {
  const url = `${COUNTRIES_URL}/${encodeURIComponent(name)}?fields=${FIELDS}`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('the service of countries did not answer')
  }
  return response.json()
}

// 2.20: the weather of the capital.
//
// The key of OpenWeatherMap comes from the environment. Without a key the
// application still works: the weather is simply not shown, and the reason is
// shown instead of a broken panel.
export const weatherKey = () => import.meta.env.VITE_WEATHER_KEY || ''

export const fetchWeather = async (capital) => {
  const key = weatherKey()
  if (!key) {
    return { available: false, reason: 'the weather key is not set (VITE_WEATHER_KEY)' }
  }
  const url = `${WEATHER_URL}?q=${encodeURIComponent(capital)}&appid=${key}&units=metric`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('the weather service did not answer')
  }
  const data = await response.json()
  return {
    available: true,
    temperature: data.main?.temp,
    feelsLike: data.main?.feels_like,
    description: data.weather?.[0]?.description,
  }
}
