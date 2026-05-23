import { Home, BarChart3, Settings } from 'lucide-react';

export default function Header({ currentPage, onNavigate }) {
  return (
    <nav className="bottom-nav">
      <button
        className={`bottom-nav-tab ${currentPage === 'dashboard' ? 'active' : ''}`}
        onClick={() => onNavigate('dashboard')}
      >
        <Home size={22} />
        Home
      </button>
      <button
        className={`bottom-nav-tab ${currentPage === 'progress' ? 'active' : ''}`}
        onClick={() => onNavigate('progress')}
      >
        <BarChart3 size={22} />
        Progress
      </button>
      <button
        className={`bottom-nav-tab ${currentPage === 'settings' ? 'active' : ''}`}
        onClick={() => onNavigate('settings')}
      >
        <Settings size={22} />
        Settings
      </button>
    </nav>
  );
}
