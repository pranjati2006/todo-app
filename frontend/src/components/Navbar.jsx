import { useAuth } from '../context/AuthContext.jsx';

const Navbar = () => {
  const { user, logout } = useAuth();
  const initial = user?.name?.charAt(0)?.toUpperCase() || '?';

  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M4 12l5 5 11-11" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div>
          <div className="brand-name">Ledger</div>
          <div className="brand-tagline">Tasks &amp; Reminders</div>
        </div>
      </div>

      {user && (
        <div className="topbar-right">
          <div className="user-chip">
            <span className="user-avatar">{initial}</span>
            <span>{user.name}</span>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={logout}>
            Sign out
          </button>
        </div>
      )}
    </header>
  );
};

export default Navbar;
