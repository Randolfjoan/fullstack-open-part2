// 2.10: shows every person of the phonebook.
import PersonDetails from './PersonDetails'

const PersonList = ({ persons, onDelete }) => {
  if (persons.length === 0) {
    return <p className="card muted">No contacts found</p>
  }

  return (
    <div className="list card">
      {persons.map((person) => (
        <PersonDetails key={person.id} person={person} onDelete={onDelete} />
      ))}
    </div>
  )
}

export default PersonList
