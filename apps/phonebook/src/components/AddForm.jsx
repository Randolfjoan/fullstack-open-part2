// 2.6 to 2.8: add a person with a name and a phone number.
// 2.7: a name that already exists is refused.
const AddForm = ({ onSubmit, formState, error }) => {
  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit(event)
  }

  return (
    <form onSubmit={handleSubmit} className="form card">
      <label className="field" htmlFor="person-name">
        <span>name:</span>
        <input
          id="person-name"
          type="text"
          autoComplete="name"
          data-testid="name-input"
          onChange={(event) => formState.setName(event.target.value)}
          value={formState.name}
        />
      </label>
      <label className="field" htmlFor="person-number">
        <span>number:</span>
        <input
          id="person-number"
          type="tel"
          autoComplete="tel"
          data-testid="number-input"
          onChange={(event) => formState.setNumber(event.target.value)}
          value={formState.number}
        />
      </label>
      <div className="actions">
        <button type="submit" data-testid="add-button">
          add
        </button>
      </div>
      {error ? (
        <p data-testid="form-error" className="alert error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  )
}

export default AddForm
