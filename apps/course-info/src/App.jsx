// 2.4: an arbitrary number of courses. 2.5: Course is imported as a module.
import Course from './Course'

const courses = [
  {
    name: 'Half Stack application development',
    parts: [
      { name: 'Fundamentals of React', exercises: 10 },
      { name: 'Using props to pass data', exercises: 7 },
      { name: 'State of a component', exercises: 14 },
    ],
  },
  {
    name: 'Full Stack application development',
    parts: [
      { name: 'Doing HTTP requests', exercises: 12 },
      { name: 'Storing data in a server', exercises: 5 },
    ],
  },
]

const App = () => (
  <main className="stack">
    {courses.map((course) => (
      <Course key={course.name} course={course} />
    ))}
  </main>
)

export default App
