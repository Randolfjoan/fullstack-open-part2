// Exercises 2.6 to 2.17: the phonebook.
//
// The application state and all the event handlers live in the root
// component (2.10). The backend communication is delegated to the module
// services/persons.js (2.13).
import { useEffect, useRef, useState } from 'react'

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
  const notificationTimerRef = useRef(null)

  // 2.11: the initial state comes from the server.
  useEffect(() => {
    let active = true
    personsService
      .getAll()
      .then((initialPersons) => {
        if (active) setPersons(initialPersons)
      })
      .catch(() => {
        if (active) setError('Could not reach the server')
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => () => {
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current)
    }
  }, [])

  const scheduleNotification = (message, type) => {
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current)
    }
    setNotification({ message, type })
    notificationTimerRef.current = setTimeout(() => {
      setNotification(null)
      notificationTimerRef.current = null
    }, 3000)
  }

  const showNotification = (message) => scheduleNotification(message, 'success')

  const showError = (message) => scheduleNotification(message, 'error')

  const addPerson = async () => {
    setError(null)

    const person = { name: newName.trim(), number: newNumber.trim(), address: '' }

    try {
      const created = await personsService.create(person)
      setPersons((prev) => prev.concat(created))
      setNewName('')
      setNewNumber('')
      showNotification(`added ${created.name}`)
    } catch {
      showError('Could not add the person to the phonebook')
    }
  }

  // 2.15: adding a number for a person that already exists updates it.
  const updateExisting = async (person) => {
    const updated = { ...person, number: newNumber.trim() }
    try {
      const saved = await personsService.update(person.id, updated)
      setPersons((prev) => prev.map((p) => (p.id === saved.id ? saved : p)))
      setNewName('')
      setNewNumber('')
      showNotification(`changed the number of ${saved.name}`)
    } catch (err) {
      if (err?.response?.status === 404) {
        setPersons((prev) => prev.filter((p) => p.id !== person.id))
        showError(`Could not change the number: ${person.name} was already removed`)
        return
      }
      showError('Could not change the number')
    }
  }

  const addOrUpdate = () => {
    setError(null)

    const name = newName.trim()
    const number = newNumber.trim()
    if (!name) {
      setError('Name is required')
      return
    }
    if (!number) {
      setError('Number is required')
      return
    }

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
      setPersons((prev) => prev.filter((p) => p.id !== person.id))
      showNotification(`deleted ${person.name}`)
    } catch (err) {
      if (err?.response?.status === 404) {
        setPersons((prev) => prev.filter((p) => p.id !== person.id))
      }
      // 2.17: the resource may already be gone (deleted in another browser).
      showError(`Could not delete ${person.name}: it may have been deleted already`)
    }
  }

  // 2.9: the filter is case insensitive.
  const normalizedFilter = filter.trim().toLowerCase()
  const shown = normalizedFilter === ''
    ? persons
    : persons.filter((p) => p.name.toLowerCase().includes(normalizedFilter))

  const formState = { name: newName, number: newNumber, setName: setNewName, setNumber: setNewNumber }

  return (
    <main className="stack">
      <h1>Phonebook</h1>
      <Notification message={notification?.message} type={notification?.type} />
      <Filter value={filter} onChange={setFilter} />
      <h2>Add a new</h2>
      <AddForm onSubmit={addOrUpdate} error={error} formState={formState} />
      <h2>Numbers</h2>
      <PersonList persons={shown} onDelete={deletePerson} />
    </main>
  )
}

export default App
