import { useCallback, useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navbar.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskFormModal from '../components/TaskFormModal.jsx';
import ToastStack from '../components/ToastStack.jsx';
import api from '../services/api.js';
import { requestPermission, fireBrowserNotification } from '../services/notifications.js';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
];

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [toasts, setToasts] = useState([]);
  const searchTimer = useRef(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (tab !== 'all') params.status = tab;
      if (search) params.search = search;
      const { data } = await api.get('/tasks', { params });
      setTasks(data.tasks);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [tab, search]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    requestPermission();
  }, []);

  // Poll for due reminders every 20 seconds while the dashboard is open.
  useEffect(() => {
    const checkReminders = async () => {
      try {
        const { data } = await api.get('/tasks/reminders/due');
        if (data.tasks?.length) {
          for (const t of data.tasks) {
            fireBrowserNotification(t.title, t.description || 'Reminder due');
            setToasts((prev) => [...prev, { id: t._id + Date.now(), title: t.title, desc: t.description }]);
            await api.patch(`/tasks/${t._id}/reminder-sent`);
          }
        }
      } catch (err) {
        // Silently ignore polling errors (e.g. brief network hiccup)
      }
    };

    checkReminders();
    const interval = setInterval(checkReminders, 20000);
    return () => clearInterval(interval);
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setSearch(value), 350);
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSubmit = async (payload) => {
    if (editingTask) {
      const { data } = await api.put(`/tasks/${editingTask._id}`, payload);
      setTasks((prev) => prev.map((t) => (t._id === data.task._id ? data.task : t)));
    } else {
      const { data } = await api.post('/tasks', payload);
      setTasks((prev) => [data.task, ...prev]);
    }
    setModalOpen(false);
  };

  const handleToggle = async (task) => {
    const { data } = await api.put(`/tasks/${task._id}`, { completed: !task.completed });
    setTasks((prev) => prev.map((t) => (t._id === task._id ? data.task : t)));
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This can't be undone.`)) return;
    await api.delete(`/tasks/${task._id}`);
    setTasks((prev) => prev.filter((t) => t._id !== task._id));
  };

  const dismissToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const pendingCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const overdueCount = tasks.filter((t) => !t.completed && t.dueDate && new Date(t.dueDate) < new Date()).length;

  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="app-shell">
      <Navbar />
      <div className="dashboard">
        <div className="dashboard-header">
          <div>
            <div className="dashboard-date">{today}</div>
            <h1 className="dashboard-title">Your tasks</h1>
          </div>

          <div className="stat-row">
            <div className="stat-pill">
              <div className="stat-pill-value">{pendingCount}</div>
              <div className="stat-pill-label">Pending</div>
            </div>
            <div className="stat-pill">
              <div className="stat-pill-value">{completedCount}</div>
              <div className="stat-pill-label">Done</div>
            </div>
            <div className="stat-pill">
              <div className="stat-pill-value">{overdueCount}</div>
              <div className="stat-pill-label">Overdue</div>
            </div>
          </div>
        </div>

        <div className="tab-row">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`tab-btn ${tab === t.key ? 'active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="toolbar">
          <input
            className="form-input search-input"
            placeholder="Search tasks…"
            onChange={handleSearchChange}
          />
          <button className="btn btn-primary" onClick={openCreateModal}>
            + New task
          </button>
        </div>

        {loading ? (
          <div className="loading-wrap">
            <span className="spinner" />
            Loading tasks...
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-title">Nothing here yet</div>
            <p>Add your first task and set a reminder so nothing slips through.</p>
          </div>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onToggle={handleToggle}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <TaskFormModal
          initialTask={editingTask}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSubmit}
        />
      )}

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export default Dashboard;
