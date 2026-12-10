// 2.10: shows the details of a single person.
const PersonDetails = ({ person, onDelete }) => (
  <div>
    <span style={{ paddingRight: '10px' }}>{person.name}</span>
    <span style={{ paddingRight: '10px' }}>{person.number}</span>
    <span style={{ paddingRight: '10px' }}>{person.address}</span>
    <button data-testid={`delete-${person.id}`} onClick={() => onDelete(person)}>
      delete
    </button>
  </div>
)

export default PersonDetails
