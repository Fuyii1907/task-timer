import { useState, useEffect, useRef, useCallback } from 'react'
import api from './api'
import TaskCard from './components/TaskCard'
import AddTaskModal from './components/AddTaskModal'

function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16)
  })
}

const COLUMNS = [
  { key: 'todo',   label: 'TO DO',  statuses: ['todo'] },
  { key: 'active', label: 'AKTIV',  statuses: ['running', 'paused', 'expired'] },
  { key: 'done',   label: 'FERTIG', statuses: ['done'] },
]

export default function App() {
  const [tasks, setTasks]       = useState([])
  const [colIndex, setColIndex] = useState(0)
  const [showModal, setShowModal] = useState(false)
  const [pinned, setPinned]     = useState(false)
  const tasksRef = useRef([])

  useEffect(() => { tasksRef.current = tasks }, [tasks])

  useEffect(() => {
    api.read().then(data => setTasks(Array.isArray(data) ? data : []))
  }, [])

  // Timer tick
  useEffect(() => {
    const id = setInterval(() => {
      setTasks(prev => prev.map(t => {
        if (!t.timerRunning) return t
        const next = t.timeLeft - 1
        if (next <= 0) return { ...t, timeLeft: 0, timerRunning: false, status: 'expired' }
        return { ...t, timeLeft: next }
      }))
    }, 1000)
    return () => clearInterval(id)
  }, [])

  // Auto-save every 15s when timers running
  useEffect(() => {
    const id = setInterval(() => {
      if (tasksRef.current.some(t => t.timerRunning)) api.write(tasksRef.current)
    }, 15000)
    return () => clearInterval(id)
  }, [])

  const save = useCallback((updated) => {
    setTasks(updated)
    api.write(updated)
  }, [])

  const handleAdd = (form) => {
    const task = {
      id: uuid(), title: form.title, description: form.description,
      duration: form.duration, timeLeft: form.duration, dueDate: form.dueDate || null,
      status: 'todo', timerRunning: false, createdAt: new Date().toISOString(),
    }
    save([...tasks, task])
    setShowModal(false)
  }

  const handleStart    = (id) => { save(tasks.map(t => t.id === id ? { ...t, timerRunning: true, status: 'running' } : t)); setColIndex(1) }
  const handleStop     = (id) => save(tasks.map(t => t.id === id ? { ...t, timerRunning: false, status: 'paused'  } : t))
  const handleComplete = (id) => save(tasks.map(t => t.id === id ? { ...t, timerRunning: false, status: 'done'    } : t))
  const handleDelete   = (id) => save(tasks.filter(t => t.id !== id))
  const handleAddTime  = (id, secs) => save(tasks.map(t =>
    t.id === id ? { ...t, timeLeft: t.timeLeft + secs, timerRunning: true, status: 'running' } : t
  ))

  const handlePin = async () => {
    const next = await api.togglePin()
    setPinned(next)
  }

  const handleDock = () => api.dockRight()

  const col = COLUMNS[colIndex]
  const colTasks = tasks
    .filter(t => col.statuses.includes(t.status))
    .sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0
      if (!a.dueDate) return 1
      if (!b.dueDate) return -1
      return new Date(a.dueDate) - new Date(b.dueDate)
    })
  const cardProps = { onStart: handleStart, onStop: handleStop, onComplete: handleComplete, onDelete: handleDelete, onAddTime: handleAddTime }

  // Auto-switch to Aktiv when a timer expires (not when completing)
  const hasExpired = tasks.some(t => t.status === 'expired')
  useEffect(() => {
    if (hasExpired) setColIndex(1)
  }, [hasExpired])

  return (
    <>
      {/* Titlebar */}
      <div className="titlebar">
        <span className="tb-logo">◈</span>
        <span className="tb-title">TASK<span className="tb-accent">TIMER</span></span>
        <button className="tb-btn tb-dock" onClick={handleDock} title="An rechten Bildschirmrand docken">▶▌</button>
        <div className="tb-controls">
          <button className={`tb-btn tb-pin ${pinned ? 'pinned' : ''}`} onClick={handlePin} title={pinned ? 'Fixierung aufheben' : 'Im Vordergrund fixieren'}>
            {pinned ? '🔒' : '🔓'}
          </button>
          <button className="tb-btn" onClick={() => api.minimize()}>─</button>
          <button className="tb-btn tb-close" onClick={() => api.close()}>✕</button>
        </div>
      </div>

      {/* Column nav */}
      <div className="col-nav">
        <button className="nav-arrow" onClick={() => setColIndex(i => (i + 2) % 3)}>◄</button>
        <div className="col-label">
          <span className="col-bracket">[</span>
          <span className="col-name">{col.label}</span>
          <span className="col-count-badge">{colTasks.length.toString().padStart(2, '0')}</span>
          <span className="col-bracket">]</span>
        </div>
        <button className="nav-arrow" onClick={() => setColIndex(i => (i + 1) % 3)}>►</button>
      </div>

      {/* Dot indicators */}
      <div className="col-dots">
        {COLUMNS.map((c, i) => (
          <button key={c.key} className={`dot ${i === colIndex ? 'dot--active' : ''}`} onClick={() => setColIndex(i)} />
        ))}
      </div>

      {/* Cards */}
      <div className="cards-area">
        {colTasks.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">◌</span>
            <span>KEINE EINTRÄGE</span>
          </div>
        ) : (
          colTasks.map(t => <TaskCard key={t.id} task={t} {...cardProps} />)
        )}
      </div>

      {/* Footer */}
      <div className="footer">
        <button className="btn-new" onClick={() => setShowModal(true)}>
          <span className="plus-icon">+</span> AUFGABE
        </button>
        <span className="total-count">{tasks.filter(t => t.status !== 'done').length} OFFEN</span>
      </div>

      {showModal && <AddTaskModal onClose={() => setShowModal(false)} onAdd={handleAdd} />}
    </>
  )
}
