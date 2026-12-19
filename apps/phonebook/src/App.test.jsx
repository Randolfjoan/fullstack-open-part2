import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import App from './App'
import * as personsService from './services/persons'

vi.mock('./services/persons', () => ({
  getAll: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}))

const arto = { id: 1, name: 'Arto Hellas', number: '040-1234567', address: 'Katu 42' }
const mary = { id: 2, name: 'Mary Louder', number: '040-7654321', address: 'Katu 43' }

beforeEach(() => {
  vi.clearAllMocks()
  personsService.getAll.mockResolvedValue([arto, mary])
  personsService.create.mockResolvedValue({ id: 3, name: 'Carla Coder', number: '040-1', address: '' })
  personsService.update.mockResolvedValue({ ...arto, number: '040-999' })
  personsService.remove.mockResolvedValue(undefined)
  window.confirm = vi.fn(() => true)
})

describe('Exercises 2.6 to 2.17 (phonebook)', () => {
  it('loads the initial state from the server (2.11)', async () => {
    render(<App />)
    await waitFor(() => expect(screen.getByText('Arto Hellas')).toBeInTheDocument())
    expect(screen.getByText('Mary Louder')).toBeInTheDocument()
  })

  it('adds a person (2.6) and shows a success notification (2.16)', async () => {
    const user = userEvent.setup()
    render(<App />)
    await waitFor(() => expect(screen.getByText('Arto Hellas')).toBeInTheDocument())

    await user.type(screen.getByTestId('name-input'), 'Carla Coder')
    await user.type(screen.getByTestId('number-input'), '040-1')
    await user.click(screen.getByTestId('add-button'))

    expect(personsService.create).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Carla Coder', number: '040-1' })
    )
    await waitFor(() => expect(screen.getByTestId('notification')).toHaveTextContent('added Carla Coder'))
  })

  it('refuses a duplicate name when the number is the same (2.7)', async () => {
    const user = userEvent.setup()
    render(<App />)
    await waitFor(() => expect(screen.getByText('Arto Hellas')).toBeInTheDocument())

    await user.type(screen.getByTestId('name-input'), 'Arto Hellas')
    await user.type(screen.getByTestId('number-input'), '040-1234567')
    await user.click(screen.getByTestId('add-button'))

    expect(personsService.create).not.toHaveBeenCalled()
    expect(personsService.update).not.toHaveBeenCalled()
    expect(screen.getByTestId('form-error')).toHaveTextContent('already in the phonebook')
  })

  it('filters the list by name, case insensitively (2.9)', async () => {
    const user = userEvent.setup()
    render(<App />)
    await waitFor(() => expect(screen.getByText('Arto Hellas')).toBeInTheDocument())

    await user.type(screen.getByTestId('filter-input'), 'arto')
    expect(screen.getByText('Arto Hellas')).toBeInTheDocument()
    expect(screen.queryByText('Mary Louder')).not.toBeInTheDocument()
  })

  it('updates the number of an existing person (2.15)', async () => {
    const user = userEvent.setup()
    render(<App />)
    await waitFor(() => expect(screen.getByText('Arto Hellas')).toBeInTheDocument())

    await user.type(screen.getByTestId('name-input'), 'Arto Hellas')
    await user.type(screen.getByTestId('number-input'), '040-999')
    await user.click(screen.getByTestId('add-button'))

    expect(personsService.update).toHaveBeenCalledWith(1, expect.objectContaining({ number: '040-999' }))
  })

  it('deletes a person after confirmation (2.14)', async () => {
    const user = userEvent.setup()
    render(<App />)
    await waitFor(() => expect(screen.getByText('Arto Hellas')).toBeInTheDocument())

    await user.click(screen.getByTestId('delete-1'))
    expect(personsService.remove).toHaveBeenCalledWith(1)
    await waitFor(() => expect(screen.getByTestId('notification')).toHaveTextContent('deleted Arto Hellas'))
  })

  it('shows an error notification when the server call fails (2.17)', async () => {
    const user = userEvent.setup()
    personsService.remove.mockRejectedValue(new Error('404'))
    render(<App />)
    await waitFor(() => expect(screen.getByText('Arto Hellas')).toBeInTheDocument())

    await user.click(screen.getByTestId('delete-1'))
    await waitFor(() =>
      expect(screen.getByTestId('notification')).toHaveTextContent('Could not delete Arto Hellas')
    )
  })

  it('validates empty or whitespace-only name and number before calling create', async () => {
    const user = userEvent.setup()
    render(<App />)
    await waitFor(() => expect(screen.getByText('Arto Hellas')).toBeInTheDocument())

    await user.type(screen.getByTestId('name-input'), '   ')
    await user.type(screen.getByTestId('number-input'), '040-1')
    await user.click(screen.getByTestId('add-button'))

    expect(personsService.create).not.toHaveBeenCalled()
    expect(screen.getByTestId('form-error')).toHaveTextContent('Name is required')

    await user.clear(screen.getByTestId('name-input'))
    await user.type(screen.getByTestId('name-input'), 'Ada Lovelace')
    await user.clear(screen.getByTestId('number-input'))
    await user.click(screen.getByTestId('add-button'))

    expect(personsService.create).not.toHaveBeenCalled()
    expect(screen.getByTestId('form-error')).toHaveTextContent('Number is required')
  })

  it('removes a person locally when update returns 404 (2.17)', async () => {
    const user = userEvent.setup()
    personsService.update.mockRejectedValue({ response: { status: 404 } })
    render(<App />)
    await waitFor(() => expect(screen.getByText('Arto Hellas')).toBeInTheDocument())

    await user.type(screen.getByTestId('name-input'), 'Arto Hellas')
    await user.type(screen.getByTestId('number-input'), '040-999')
    await user.click(screen.getByTestId('add-button'))

    await waitFor(() =>
      expect(screen.getByTestId('notification')).toHaveTextContent('Could not change the number')
    )
    expect(screen.queryByText('Arto Hellas')).not.toBeInTheDocument()
  })
})
