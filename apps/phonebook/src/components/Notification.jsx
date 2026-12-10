// 2.16 and 2.17: the notification of a successful or failed operation.
const Notification = ({ message, type }) => {
  if (!message) return null

  return (
    <div
      data-testid="notification"
      className={`alert ${type === 'error' ? 'error' : 'success'}`}
      role="status"
    >
      {message}
    </div>
  )
}

export default Notification
