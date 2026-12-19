// 2.16 and 2.17: the notification of a successful or failed operation.
const Notification = ({ message, type }) => {
  if (!message) return null

  const isError = type === 'error'

  return (
    <div
      data-testid="notification"
      className={`alert ${isError ? 'error' : 'success'}`}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
    >
      {message}
    </div>
  )
}

export default Notification
