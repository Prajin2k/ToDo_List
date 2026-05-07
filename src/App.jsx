import React, { useState, useEffect } from 'react';
import './App.css';


const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

const FILTERS = ['All', 'Active', 'Completed'];

const PRIORITIES = ['Low', 'Medium', 'High'];

export default function App() {
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem('prajin-todos');
    return saved ? JSON.parse(saved) : [
      { id: genId(), text: 'Buy protein powder 💪', priority: 'High', completed: false, createdAt: new Date().toISOString() },
      { id: genId(), text: 'Morning run 5km 🏃', priority: 'Medium', completed: true, createdAt: new Date().toISOString() },
      { id: genId(), text: 'Update website product list', priority: 'Low', completed: false, createdAt: new Date().toISOString() },
    ];
  });

  const [inputText, setInputText] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [filter, setFilter] = useState('All');
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState('');
  const [editPriority, setEditPriority] = useState('Medium');
  const [search, setSearch] = useState('');

  
  useEffect(() => {
    localStorage.setItem('prajin-todos', JSON.stringify(todos));
  }, [todos]);

  
  const addTodo = () => {
    if (!inputText.trim()) return;
    const newTodo = {
      id: genId(),
      text: inputText.trim(),
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTodos(prev => [newTodo, ...prev]);
    setInputText('');
    setPriority('Medium');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') addTodo();
  };

  
  const filtered = todos.filter(todo => {
    const matchFilter =
      filter === 'All' ? true :
      filter === 'Active' ? !todo.completed :
      todo.completed;
    const matchSearch = todo.text.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  
  const toggleComplete = (id) => {
    setTodos(prev =>
      prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
    );
  };

  
  const startEdit = (todo) => {
    setEditId(todo.id);
    setEditText(todo.text);
    setEditPriority(todo.priority);
  };

  
  const saveEdit = (id) => {
    if (!editText.trim()) return;
    setTodos(prev =>
      prev.map(t => t.id === id ? { ...t, text: editText.trim(), priority: editPriority } : t)
    );
    setEditId(null);
    setEditText('');
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditText('');
  };

  
  const deleteTodo = (id) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  
  const clearCompleted = () => {
    setTodos(prev => prev.filter(t => !t.completed));
  };

  
  const totalCount = todos.length;
  const completedCount = todos.filter(t => t.completed).length;
  const activeCount = totalCount - completedCount;

  const priorityColor = (p) => {
    if (p === 'High') return '#ff4d4d';
    if (p === 'Medium') return '#f5a623';
    return '#4cd966';
  };

  return (
    <div className="app">
    
      <header className="header">
        <div className="header__inner">
          <div className="header__title">
            <span className="header__icon">✓</span>
            <h1>TaskFlow</h1>
          </div>
          <p className="header__sub">Stay focused. Get things done.</p>
        </div>
      </header>

      <main className="main">
   
        <div className="stats">
          <div className="stat">
            <span className="stat__num">{totalCount}</span>
            <span className="stat__lbl">Total</span>
          </div>
          <div className="stat">
            <span className="stat__num" style={{ color: '#4cd964' }}>{completedCount}</span>
            <span className="stat__lbl">Done</span>
          </div>
          <div className="stat">
            <span className="stat__num" style={{ color: '#f5a623' }}>{activeCount}</span>
            <span className="stat__lbl">Pending</span>
          </div>
          <div className="stat stat--progress">
            <div className="progress-bar">
              <div
                className="progress-bar__fill"
                style={{ width: totalCount ? `${(completedCount / totalCount) * 100}%` : '0%' }}
              />
            </div>
            <span className="stat__lbl">
              {totalCount ? Math.round((completedCount / totalCount) * 100) : 0}% complete
            </span>
          </div>
        </div>

        <div className="add-section">
          <div className="add-row">
            <input
              className="add-input"
              type="text"
              placeholder="Add a new task..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <select
              className="priority-select"
              value={priority}
              onChange={e => setPriority(e.target.value)}
            >
              {PRIORITIES.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <button className="add-btn" onClick={addTodo}>
              + Add
            </button>
          </div>
        </div>

        <div className="controls">
          <input
            className="search-input"
            type="text"
            placeholder="🔍  Search tasks..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <div className="filters">
            {FILTERS.map(f => (
              <button
                key={f}
                className={`filter-btn ${filter === f ? 'filter-btn--active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        
        <div className="todo-list">
          {filtered.length === 0 ? (
            <div className="empty">
              <div className="empty__icon">📭</div>
              <p>No tasks found</p>
              <span>Add a new task above to get started!</span>
            </div>
          ) : (
            filtered.map(todo => (
              <div
                key={todo.id}
                className={`todo-item ${todo.completed ? 'todo-item--done' : ''}`}
              >
                {editId === todo.id ? (
                  /* EDIT MODE */
                  <div className="todo-item__edit">
                    <input
                      className="edit-input"
                      value={editText}
                      onChange={e => setEditText(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && saveEdit(todo.id)}
                      autoFocus
                    />
                    <select
                      className="priority-select priority-select--sm"
                      value={editPriority}
                      onChange={e => setEditPriority(e.target.value)}
                    >
                      {PRIORITIES.map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                    <button className="btn-save" onClick={() => saveEdit(todo.id)}>Save</button>
                    <button className="btn-cancel" onClick={cancelEdit}>Cancel</button>
                  </div>
                ) : (
                 
                  <div className="todo-item__view">
                    <button
                      className={`todo-check ${todo.completed ? 'todo-check--done' : ''}`}
                      onClick={() => toggleComplete(todo.id)}
                      aria-label="Toggle complete"
                    >
                      {todo.completed ? '✓' : ''}
                    </button>

                    <div className="todo-item__content">
                      <span className="todo-item__text">{todo.text}</span>
                      <div className="todo-item__meta">
                        <span
                          className="priority-badge"
                          style={{ background: priorityColor(todo.priority) + '22', color: priorityColor(todo.priority) }}
                        >
                          {todo.priority}
                        </span>
                        <span className="todo-item__date">
                          {new Date(todo.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                    </div>

                    <div className="todo-item__actions">
                      <button
                        className="action-btn action-btn--edit"
                        onClick={() => startEdit(todo)}
                        aria-label="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="action-btn action-btn--delete"
                        onClick={() => deleteTodo(todo.id)}
                        aria-label="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {completedCount > 0 && (
          <div className="list-footer">
            <span>{completedCount} task{completedCount > 1 ? 's' : ''} completed</span>
            <button className="clear-btn" onClick={clearCompleted}>
              Clear Completed
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
