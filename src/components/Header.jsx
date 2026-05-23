import { BarChart3, Settings, Home, MessageCircle } from 'lucide-react';

export default function Header({ currentPage, onNavigate }) {
  return (
    <header className="header">
      <div className="header-brand">
        <div className="brand-logo">
          LING<span>O</span>
        </div>
      </div>
      <nav className="header-nav">
        <button
          className={`btn btn-ghost btn-icon ${currentPage === 'dashboard' ? 'active' : ''}`}
          onClick={() => onNavigate('dashboard')}
          title="Dashboard"
        >
          <Home size={18} />
        </button>
        <button
          className={`btn btn-ghost btn-icon ${currentPage === 'session' ? 'active' : ''}`}
          onClick={() => onNavigate('session')}
          title="Session"
        >
          <MessageCircle size={18} />
        </button>
        <button
          className={`btn btn-ghost btn-icon ${currentPage === 'progress' ? 'active' : ''}`}
          onClick={() => onNavigate('progress')}
          title="Progress"
        >
          <BarChart3 size={18} />
        </button>
        <button
          className={`btn btn-ghost btn-icon ${currentPage === 'settings' ? 'active' : ''}`}
          onClick={() => onNavigate('settings')}
          title="Settings"
        >
          <Settings size={18} />
        </button>
      </nav>
    </header>
  );
}
