const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <path d="M4 12l5 5 11-11" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
    <path d="M12 7v5l3.5 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const BellSmallIcon = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <path
      d="M12 3a5 5 0 00-5 5v3.2c0 .5-.18 1-.5 1.36L5 14.5a1 1 0 00.7 1.7h12.6a1 1 0 00.7-1.7l-1.5-1.94a2 2 0 01-.5-1.36V8a5 5 0 00-5-5z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

const formatDateTime = (iso) => {
  if (!iso) return null;
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const TaskCard = ({ task, onToggle, onEdit, onDelete }) => {
  const isOverdue = task.dueDate && !task.completed && new Date(task.dueDate) < new Date();

  return (
    <div className={`task-card priority-${task.priority} ${task.completed ? 'completed' : ''}`}>
      <button
        className={`task-check ${task.completed ? 'checked' : ''}`}
        onClick={() => onToggle(task)}
        aria-label={task.completed ? 'Mark as not done' : 'Mark as done'}
      >
        <CheckIcon />
      </button>

      <div className="task-body">
        <div className="task-title-row">
          <span className={`task-title ${task.completed ? 'done' : ''}`}>{task.title}</span>
          <span className={`badge badge-${task.priority}`}>{task.priority}</span>
        </div>

        {task.description && <p className="task-desc">{task.description}</p>}

        <div className="task-meta">
          {task.dueDate && (
            <span className={`task-meta-item ${isOverdue ? 'overdue' : ''}`}>
              <ClockIcon />
              Due {formatDateTime(task.dueDate)}
            </span>
          )}
          {task.reminderAt && (
            <span className="task-meta-item">
              <BellSmallIcon />
              Reminder {formatDateTime(task.reminderAt)}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button className="btn btn-ghost btn-sm" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button className="btn btn-danger-ghost btn-sm" onClick={() => onDelete(task)}>
          Delete
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
