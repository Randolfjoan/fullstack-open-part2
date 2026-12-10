// Exercises 2.1 to 2.5.
//
// 2.1  A component that formats a single course.
// 2.2  The component also shows the total number of exercises.
// 2.3  The total is computed with the array method reduce.
// 2.4  The app supports an arbitrary number of courses.
// 2.5  Course lives in its own module and is imported by App.
//
// The course component and its subcomponents are in this same module.
const Part = ({ part }) => (
  <div>
    <span>{part.name}</span> <span>{part.exercises}</span>
  </div>
)

const Content = ({ parts }) => (
  <div>
    {parts.map((part) => (
      <Part key={part.name} part={part} />
    ))}
  </div>
)

const Total = ({ parts }) => {
  // 2.3: computed with reduce instead of a manual loop.
  const exercises = parts.reduce((sum, part) => sum + part.exercises, 0)

  return (
    <div>
      <p>Number of exercises {exercises}</p>
    </div>
  )
}

const Header = ({ course }) => <h1>{course}</h1>

const Course = ({ course }) => (
  <div>
    <Header course={course.name} />
    <Content parts={course.parts} />
    <Total parts={course.parts} />
  </div>
)

export default Course
