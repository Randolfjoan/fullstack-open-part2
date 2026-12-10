// Exercises 2.6 to 2.17: the phonebook.
//
// The application state and all the event handlers live in the root
// component (2.10). The backend communication is delegated to the module
// services/persons.js (2.13).
import { useEffect, useState } from 'react'

import AddForm from './components/AddForm'
import Filter from './components/Filter'
import Notification from './components/Notification'
import PersonList from './components/PersonList'
import * as personsService from './services/persons'

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [error, setError] = useState(null)
  const [notification, setNotification] = useState(null)

  // 2.11: the initial state comes from the server.
  useEffect(() => {
    personsService
      .getAll()
      .then(setPersons)
      .catch(() => setError('Could not reach the server'))
  }, [])

  const showNotification = (message) => {
    setNotification({ message, type: 'success' })
    setTimeout(() => setNotification(null), 3000)
  }

  const showError = (message) => {
    setNotification({ message, type: 'error' })
    setTimeout(() => setNotification(null), 3000)
  }

  const addPerson = async () => {
    setError(null)

    const person = { name: newName.trim(), number: newNumber.trim(), address: '' }

    try {
      const created = await personsService.create(person)
      setPersons(persons.concat(created))
      setNewName('')
      setNewNumber('')
      showNotification(`added ${created.name}`)
    } catch (err) {
      showError('Could not add the person to the phonebook')
    }
  }

  // 2.15: adding a number for a person that already exists updates it.
  const updateExisting = async (person) => {
    const updated = { ...person, number: newNumber.trim() }
    try {
      const saved = await personsService.update(person.id, updated)
      setPersons(persons.map((p) => (p.id === saved.id ? saved : p)))
      setNewNumber('')
      showNotification(`changed the number of ${saved.name}`)
    } catch (err) {
      showError('Could not change the number')
    }
  }

  const addOrUpdate = () => {
    setError(null)

    const name = newName.trim()
    const number = newNumber.trim()
    const existing = persons.find(
      (p) => p.name.toLowerCase() === name.toLowerCase()
    )

    // 2.7 and 2.15: a name that is already in the phonebook is never added
    // twice. If the number is different, the user is asked to confirm the
    // update; if it is the same, the application says so and changes nothing.
    if (existing && existing.number !== number) {
      if (!window.confirm(`Update the number of ${existing.name}?`)) {
        return
      }
      updateExisting(existing)
      return
    }

    if (existing) {
      setError(`${existing.name} is already in the phonebook and the number is the same`)
      return
    }

    addPerson()
  }

  // 2.14: delete an entry, asking for confirmation first.
  const deletePerson = async (person) => {
    if (!window.confirm(`Delete ${person.name}?`)) {
      return
    }
    try {
      await personsService.remove(person.id)
      setPersons(persons.filter((p) => p.id !== person.id))
      showNotification(`deleted ${person.name}`)
    } catch (err) {
      // 2.17: the resource may already be gone (deleted in another browser).
      showError(`Could not delete ${person.name}: it may have been deleted already`)
    }
  }

  // 2.9: the filter is case insensitive.
  const shown = filter === ''
    ? persons
    : persons.filter((p) => p.name.toLowerCase().includes(filter.toLowerCase()))

  const formState = { name: newName, number: newNumber, setName: setNewName, setNumber: setNewNumber }

  return (
    <div className="stack">
      <h2>Phonebook</h2>
      <Notification message={notification?.message} type={notification?.type} />
      <Filter value={filter} onChange={setFilter} />
      <h3>Add a new</h3>
      <AddForm onSubmit={addOrUpdate} error={error} formState={formState} />
      <h3>Numbers</h3>
      <PersonList persons={shown} onDelete={deletePerson} />
    </div>
  )
}

export default App
