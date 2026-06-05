function fmt(s) {
  const m = Math.floor(Math.abs(s) / 60).toString().padStart(2, '0')
  const sec = (Math.abs(s) % 60).toString().padStart(2, '0')
  return `${m}:${sec}`
}

function fmtDate(iso) {
  if (!iso) return null
  const [y, m, d] = iso.split('-')
  return `${d}.${m}.${y}`
}

function isOverdue(dueDate) {
  if (!dueDate) return false
  return new Date(dueDate) < new Date(new Date().toDateString())
}

export default function TaskCard({ task, onStart, onStop, onComplete, onDelete, onAddTime }) {
  const { id, title, description, timeLeft, timerRunning, status, dueDate, duration } = task
  const isExpired = status === 'expired'
  const isDone    = status === 'done'
  const overdue   = !isDone && isOverdue(dueDate)

  return (
    <div className={`card ${timerRunning ? 'card--run' : ''} ${isExpired ? 'card--exp' : ''} ${isDone ? 'card--done' : ''}`}>
      <div className="card-corner card-corner--tl" />
      <div className="card-corner card-corner--tr" />

      <div className="card-head">
        <span className="card-title">{title}</span>
        <span className={`card-timer ${timerRunning ? 'timer--run' : ''} ${isExpired ? 'timer--exp' : ''}`}>
          {fmt(timeLeft)}
        </span>
      </div>

      {dueDate && (
        <span className={`card-date ${overdue ? 'card-date--over' : ''}`}>
          {overdue ? '⚑ ' : '◷ '}{fmtDate(dueDate)}
        </span>
      )}

      {description && <p className="card-desc">{description}</p>}

      {timerRunning && (
        <div className="card-bar">
          <div className="card-bar-fill" style={{ width: `${Math.min(100, ((duration - timeLeft) / duration) * 100)}%` }} />
        </div>
      )}

      {isExpired ? (
        <div className="card-expired">
          <span className="exp-label">⚠ ZEIT ABGELAUFEN</span>
          <div className="exp-btns">
            <button className="btn-time" onClick={() => onAddTime(id, 300)}>+5 MIN</button>
            <button className="btn-time" onClick={() => onAddTime(id, 900)}>+15 MIN</button>
            <button className="btn-finish" onClick={() => onComplete(id)}>FERTIG</button>
          </div>
        </div>
      ) : !isDone ? (
        <div className="card-actions">
          {timerRunning
            ? <button className="btn-stop" onClick={() => onStop(id)}>⏸ PAUSE</button>
            : <button className="btn-start" onClick={() => onStart(id)}>▶ START</button>
          }
          <div className="card-right">
            {status !== 'todo' && (
              <button className="btn-done" onClick={() => onComplete(id)}>✓</button>
            )}
            <button className="btn-del" onClick={() => onDelete(id)}>✕</button>
          </div>
        </div>
      ) : (
        <div className="card-actions">
          <span className="done-tag">■ ABGESCHLOSSEN</span>
          <button className="btn-del" onClick={() => onDelete(id)}>✕</button>
        </div>
      )}
    </div>
  )
}
