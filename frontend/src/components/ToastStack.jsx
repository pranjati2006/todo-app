const BellIcon = () => (
  <svg viewBox="0 0 24 24" fill="none">
    <path
      d="M12 3a5 5 0 00-5 5v3.2c0 .5-.18 1-.5 1.36L5 14.5a1 1 0 00.7 1.7h12.6a1 1 0 00.7-1.7l-1.5-1.94a2 2 0 01-.5-1.36V8a5 5 0 00-5-5z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M9.5 18.5a2.5 2.5 0 005 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const ToastStack = ({ toasts, onDismiss }) => {
  if (!toasts.length) return null;

  return (
    <div className="toast-stack">
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          <div className="toast-icon">
            <BellIcon />
          </div>
          <div>
            <div className="toast-title">Reminder: {t.title}</div>
            {t.desc && <div className="toast-desc">{t.desc}</div>}
          </div>
          <button className="toast-close" onClick={() => onDismiss(t.id)} aria-label="Dismiss">
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastStack;
