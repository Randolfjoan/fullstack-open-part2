// 2.13: the code that talks to the backend lives in its own module.
//
// Every call returns a promise. The frontend never lets a failed request
// escape as an unhandled rejection (2.17): the caller decides what to show.
import axios from 'axios'

const client = axios.create({ baseURL: '/api' })

export const getAll = () => client.get('/persons').then((res) => res.data)

export const create = (person) => client.post('/persons', person).then((res) => res.data)

export const update = (id, person) => client.put(`/persons/${id}`, person).then((res) => res.data)

export const remove = (id) => client.delete(`/persons/${id}`).then(() => undefined)
