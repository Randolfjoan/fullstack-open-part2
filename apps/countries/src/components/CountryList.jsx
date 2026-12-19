// 2.19: the list of the countries that match the search, with the button that
// shows the details of each of them.
const CountryList = ({ countries, onShow }) => {
  if (countries.length === 0) return null

  return (
    <div className="card list">
      {countries.map((country) => (
        <div className="row" key={country.name.common}>
          <span className="row-label">{country.name.common}</span>
          <span className="row-value">
            <button
              type="button"
              aria-label={`Show details for ${country.name.common}`}
              data-testid={`show-${country.name.common}`}
              onClick={() => onShow(country)}
            >
              show
            </button>
          </span>
        </div>
      ))}
    </div>
  )
}

export default CountryList
