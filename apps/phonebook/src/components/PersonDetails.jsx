// 2.10: shows the details of a single person.
const PersonDetails = ({ person, onDelete }) => (
  <div className="row">
    <span className="row-label">{person.name}</span>
    <span className="row-value">{person.number}</span>
    {person.address ? <span className="row-value">{person.address}</span> : null}
    <button
      type="button"
      className="danger"
      aria-label={`Delete ${person.name}`}
      data-testid={`delete-${person.id}`}
      onClick={() => onDelete(person)}
    >
      delete
    </button>
  </div>
)

export default PersonDetails
