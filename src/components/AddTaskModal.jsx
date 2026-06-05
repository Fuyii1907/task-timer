import { useState } from 'react'

const today = () => new Date().toISOString().slice(0, 10)

export default function AddTaskModal({ onClose, onAdd }) {
  const [title, setTitle] = useState('')
  const [desc,  setDesc]  = useState('')
  const [mins,  setMins]  = useState('25')
  const [secs,  setSecs]  = useState('00')
  const [date,  setDate]  = useState(today())

  const submit = (e) => {
    e.preventDefault()
    const duration = (parseInt(mins) || 0) * 60 + (parseInt(secs) || 0)
    if (!title.trim() || duration <= 0) return
    onAdd({ title: title.trim(), description: desc.trim(), duration, dueDate: date || null })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-hud">
          <span className="modal-label">// NEUE AUFGABE</span>
          <button className="tb-btn tb-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={submit} className="modal-body">
          <div className="field">
            <label>BEZEICHNUNG *</label>
            <input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="Was soll erledigt werden?" />
          </div>
          <div className="field">
            <label>DETAILS</label>
            <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Optional..." />
          </div>
          <div className="field">
            <label>FÄLLIGKEITSDATUM</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="field">
            <label>ZEITLIMIT</label>
            <div className="time-row">
              <input type="number" min="0" max="999" value={mins} onChange={e => setMins(e.target.value)} />
              <span className="time-unit">MIN</span>
              <input type="number" min="0" max="59" value={secs} onChange={e => setSecs(e.target.value)} />
              <span className="time-unit">SEK</span>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>ABBRUCH</button>
            <button type="submit" className="btn-add">ERSTELLEN</button>
          </div>
        </form>
      </div>
    </div>
  )
}
