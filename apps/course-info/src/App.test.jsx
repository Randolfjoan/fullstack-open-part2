import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import App from './App'

describe('Exercises 2.1 to 2.5 (course information)', () => {
  it('renders every course with its name', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Half Stack application development' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Full Stack application development' })).toBeInTheDocument()
  })

  it('renders the parts of each course (2.1)', () => {
    render(<App />)
    expect(screen.getByText('Fundamentals of React')).toBeInTheDocument()
    expect(screen.getByText('Doing HTTP requests')).toBeInTheDocument()
  })

  it('computes the exercise total per course with reduce (2.2 and 2.3)', () => {
    render(<App />)
    // 10 + 7 + 14 = 31 and 12 + 5 = 17
    expect(screen.getByText('Number of exercises 31')).toBeInTheDocument()
    expect(screen.getByText('Number of exercises 17')).toBeInTheDocument()
  })

  it('supports an arbitrary number of courses (2.4)', () => {
    render(<App />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(2)
  })
})
