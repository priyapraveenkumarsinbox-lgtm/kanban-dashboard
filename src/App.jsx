import { useState } from 'react'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Design dashboard', status: 'Todo', priority: 'High' },
    { id: 2, title: 'Create login page', status: 'In Progress', priority: 'Medium' },
    { id: 3, title: 'Test application', status: 'Done', priority: 'Low' },
  ])

  const [newTask, setNewTask] = useState('')

  const addTask = () => {
    if (!newTask.trim()) return
    setTasks([...tasks, {
      id: Date.now(),
      title: newTask,
      status: 'Todo',
      priority: 'Medium'
    }])
    setNewTask('')
  }

  const moveTask = (id, status) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, status } : task
    ))
  }

  const columns = ['Todo', 'In Progress', 'Done']

  return (
    <div className="app">
      <header>
        <h1>Kanban Dashboard</h1>
        <p>Manage your tasks and track your progress</p>
      </header>

      <div className="add-task">
        <input
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          placeholder="Enter a new task..."
        />
        <button onClick={addTask}>+ Add Task</button>
      </div>

      <main className="board">
        {columns.map(column => (
          <section className="column" key={column}>
            <h2>{column} ({tasks.filter(t => t.status === column).length})</h2>

            {tasks.filter(task => task.status === column).map(task => (
              <article className="task" key={task.id}>
                <h3>{task.title}</h3>
                <span className="priority">{task.priority} Priority</span>
                <div className="task-actions">
                  {columns.filter(c => c !== column).map(status => (
                    <button key={status} onClick={() => moveTask(task.id, status)}>
                      Move to {status}
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </section>
        ))}
      </main>
    </div>
  )
}

export default App