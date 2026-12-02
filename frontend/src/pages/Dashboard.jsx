
import { useEffect, useState } from 'react'
import {
  ListTodo, Plus, Pencil, Trash2,
  Check, Clock, Layers, Sun, Moon,
  LogOut, Search, X, CheckCircle2
} from 'lucide-react'

import { supabase } from '../supabase'
import toast from 'react-hot-toast'

const emptyForm = {
  title: '',
  description: '',
  priority: 'media',
  due_date: ''
}

export default function Dashboard({
  session, dark, toggleTheme
}) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  async function loadTasks() {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })

    if (error) {
      toast.error(error.message)
    } else {
      setTasks(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadTasks()
  }, [session.user.id])

  function openAdd() {
    setEditing(null)
    setForm({ ...emptyForm })
    setModal(true)
  }

  function openEdit(task) {
    setEditing(task.id)

    setForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      due_date: task.due_date || ''
    })

    setModal(true)
  }

  async function saveTask(e) {
    e.preventDefault()

    if (!form.title.trim()) {
      return toast.error('Digite o nome da tarefa.')
    }

    setBusy(true)

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      due_date: form.due_date || null
    }

    try {
      const result = editing
        ? await supabase
            .from('tasks')
            .update(payload)
            .eq('id', editing)
            .eq('user_id', session.user.id)
            .select()
            .single()
        : await supabase
            .from('tasks')
            .insert({
              ...payload,
              user_id: session.user.id
            })
            .select()
            .single()

      if (result.error) throw result.error

      toast.success(
        editing ? 'Tarefa atualizada!' : 'Tarefa adicionada!'
      )

      setModal(false)
      await loadTasks()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function toggleTask(task) {
    setBusy(true)

    try {
      const { error } = await supabase
        .from('tasks')
        .update({ completed: !task.completed })
        .eq('id', task.id)
        .eq('user_id', session.user.id)
        .select()
        .single()

      if (error) throw error

      toast.success(
        task.completed
          ? 'Tarefa reaberta!'
          : 'Tarefa concluída!'
      )

      await loadTasks()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function deleteTask(id) {
    setBusy(true)

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id)
        .eq('user_id', session.user.id)
        .select()
        .single()

      if (error) throw error

      toast.success('Tarefa excluída!')
      await loadTasks()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      toast.error(error.message)
    }
  }

  const completed = tasks.filter(t => t.completed).length
  const pending = tasks.length - completed

  const progress = tasks.length
    ? Math.round(completed / tasks.length * 100)
    : 0

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesFilter =
      filter === 'all' ||
      (filter === 'pending' && !task.completed) ||
      (filter === 'completed' && task.completed)

    return matchesSearch && matchesFilter
  })

  return (
    <div className="dashboard">
      <header className="header">
        <div className="brand">
          <div className="brand-icon small">
            <ListTodo size={24} />
          </div>

          <h2>Task<span>Flow</span></h2>
        </div>

        <div className="header-actions">
          <button
            className="theme-button"
            onClick={toggleTheme}
            aria-label="Alternar tema"
          >
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <button
            className="secondary-button"
            onClick={logout}
          >
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </header>

      <main className="container">
        <section className="welcome">
          <div>
            <p className="eyebrow">SEU ESPAÇO DE PRODUTIVIDADE</p>
            <h1>Minhas tarefas</h1>
            <p className="subtitle">
              Organize suas atividades e acompanhe seu progresso.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={openAdd}
            disabled={busy}
          >
            <Plus size={21} />
            Adicionar tarefa
          </button>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">
              <Layers />
            </div>
            <p>Total de tarefas</p>
            <h2>{tasks.length}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Clock />
            </div>
            <p>Pendentes</p>
            <h2>{pending}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle2 />
            </div>
            <p>Concluídas</p>
            <h2>{completed}</h2>
          </div>
        </section>

        <section className="progress-card">
          <div className="progress-header">
            <h3>Seu progresso</h3>
            <strong>{progress}%</strong>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="subtitle">
            {completed} de {tasks.length} tarefas concluídas
          </p>
        </section>

        <section className="tasks-panel">
          <div className="tasks-toolbar">
            <h2>Atividades</h2>

            <div className="input-group search">
              <Search size={18} />
              <input
                placeholder="Pesquisar tarefas..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="filters">
            {[
              ['all', 'Todas'],
              ['pending', 'Pendentes'],
              ['completed', 'Concluídas']
            ].map(([value, label]) => (
              <button
                key={value}
                className={filter === value ? 'active' : ''}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>

          {loading && <p>Carregando tarefas...</p>}

          {!loading && filteredTasks.length === 0 && (
            <div className="empty-state">
              <ListTodo size={48} />
              <h3>Nenhuma tarefa encontrada</h3>
              <p>Adicione uma tarefa ou altere os filtros.</p>
            </div>
          )}

          <div className="task-list">
            {filteredTasks.map(task => (
              <article
                key={task.id}
                className={`task-card ${
                  task.completed ? 'completed' : ''
                }`}
              >
                <button
                  className={`check-button ${
                    task.completed ? 'checked' : ''
                  }`}
                  onClick={() => toggleTask(task)}
                  title={task.completed ? 'Reabrir' : 'Concluir'}
                  aria-label={
                    task.completed ? 'Reabrir tarefa' : 'Concluir tarefa'
                  }
                  aria-pressed={task.completed}
                  disabled={busy}
                >
                  {task.completed && <Check size={18} />}
                </button>

                <div className="task-content">
                  <h3>{task.title}</h3>

                  {task.description && (
                    <p>{task.description}</p>
                  )}

                  <div className="task-meta">
                    <span className={`priority ${task.priority}`}>
                      {task.priority === 'media'
                        ? 'Média'
                        : task.priority === 'alta'
                          ? 'Alta'
                          : 'Baixa'}
                    </span>

                    {task.due_date && (
                      <span>
                        {task.due_date.split('-').reverse().join('/')}
                      </span>
                    )}
                  </div>
                </div>

                <div className="task-actions">
                  <button
                    className="icon-button edit"
                    title="Editar"
                    aria-label="Editar tarefa"
                    onClick={() => openEdit(task)}
                    disabled={busy}
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    className="icon-button delete"
                    title="Excluir"
                    aria-label="Excluir tarefa"
                    onClick={() => deleteTask(task.id)}
                    disabled={busy}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {modal && (
        <div className="modal-overlay">
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="modal-header">
              <h2 id="modal-title">
                {editing ? 'Editar tarefa' : 'Nova tarefa'}
              </h2>

              <button
                className="icon-button"
                onClick={() => setModal(false)}
                aria-label="Fechar"
                disabled={busy}
              >
                <X />
              </button>
            </div>

            <form onSubmit={saveTask}>
              <label>Nome da tarefa</label>
              <input
                autoFocus
                placeholder="O que você precisa fazer?"
                value={form.title}
                onChange={e => setForm({
                  ...form, title: e.target.value
                })}
                maxLength={200}
                required
              />

              <label>Descrição</label>
              <textarea
                placeholder="Adicione detalhes..."
                value={form.description}
                onChange={e => setForm({
                  ...form, description: e.target.value
                })}
                rows={4}
              />

              <label>Prioridade</label>
              <select
                value={form.priority}
                onChange={e => setForm({
                  ...form, priority: e.target.value
                })}
              >
                <option value="baixa">Baixa</option>
                <option value="media">Média</option>
                <option value="alta">Alta</option>
              </select>

              <label>Data de entrega</label>
              <input
                type="date"
                value={form.due_date}
                onChange={e => setForm({
                  ...form, due_date: e.target.value
                })}
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setModal(false)}
                  disabled={busy}
                >
                  Cancelar
                </button>

                <button
                  className="primary-button"
                  disabled={busy}
                >
                  <Check size={18} />
                  {busy ? 'Salvando...' : 'Salvar tarefa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="footer">
        TaskFlow — Organização e produtividade.
      </footer>
    </div>
  )
}
