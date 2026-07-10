import { useEffect, useState } from 'react';

const toLocalInputValue = (isoString) => {
  if (!isoString) return '';
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
};

const emptyForm = {
  title: '',
  description: '',
  priority: 'medium',
  dueDate: '',
  reminderAt: '',
};

const TaskFormModal = ({ initialTask, onClose, onSubmit }) => {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialTask) {
      setForm({
        title: initialTask.title || '',
        description: initialTask.description || '',
        priority: initialTask.priority || 'medium',
        dueDate: toLocalInputValue(initialTask.dueDate),
        reminderAt: toLocalInputValue(initialTask.reminderAt),
      });
    } else {
      setForm(emptyForm);
    }
  }, [initialTask]);

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) {
      setError('Give the task a title.');
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
        reminderAt: form.reminderAt ? new Date(form.reminderAt).toISOString() : null,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save the task. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <div className="modal-header">
          <h3>{initialTask ? 'Edit task' : 'New task'}</h3>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label" htmlFor="title">
              Title
            </label>
            <input
              id="title"
              className="form-input"
              value={form.title}
              onChange={handleChange('title')}
              placeholder="e.g. Send the client proposal"
              autoFocus
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              className="form-textarea"
              value={form.description}
              onChange={handleChange('description')}
              placeholder="Add any useful detail (optional)"
            />
          </div>

          <div className="form-field">
            <label className="form-label">Priority</label>
            <div className="priority-select-row">
              {['low', 'medium', 'high'].map((p) => (
                <button
                  type="button"
                  key={p}
                  className={`priority-option ${p} ${form.priority === p ? 'selected ' + p : ''}`}
                  onClick={() => setForm((f) => ({ ...f, priority: p }))}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label className="form-label" htmlFor="dueDate">
                Due date
              </label>
              <input
                id="dueDate"
                type="datetime-local"
                className="form-input"
                value={form.dueDate}
                onChange={handleChange('dueDate')}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="reminderAt">
                Remind me at
              </label>
              <input
                id="reminderAt"
                type="datetime-local"
                className="form-input"
                value={form.reminderAt}
                onChange={handleChange('reminderAt')}
              />
            </div>
          </div>
          <p className="form-hint">
            Reminders fire as a browser notification while Ledger is open in a tab.
          </p>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : initialTask ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskFormModal;
