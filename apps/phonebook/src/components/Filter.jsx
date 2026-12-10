// 2.9: the search field filters the list by name, case insensitively.
const Filter = ({ value, onChange }) => (
  <div>
    filter shown with:{' '}
    <input
      data-testid="filter-input"
      onChange={(event) => onChange(event.target.value)}
      value={value}
    />
  </div>
)

export default Filter
