// 2.16 and 2.17: the notification of a successful or failed operation.
const Notification = ({ message, type }) => {
  if (!message) return null
  const style = {
    background: type === 'error' ? '#ffd6d6' : '#d6ffd6',
    border: '1px solid',
    padding: '6px',
    marginBottom: '10px',
  }

  return (
    <div data-testid="notification" style={style}>
      {message}
    </div>
  )
}

export default Notification
