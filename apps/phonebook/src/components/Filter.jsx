// 2.9: the search field filters the list by name, case insensitively.
const Filter = ({ value, onChange }) => (
  <label className="field card" htmlFor="phonebook-filter">
    <span>filter shown with:</span>
    <input
      id="phonebook-filter"
      type="search"
      data-testid="filter-input"
      onChange={(event) => onChange(event.target.value)}
      value={value}
    />
  </label>
)

export default Filter
