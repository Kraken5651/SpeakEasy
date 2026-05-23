import { BarChart3, Settings, Home, Target } from 'lucide-react';

export default function BottomNav({ currentPage, onNavigate }) {
  return (
    <nav className="bottom-nav">
      <button
        className={`bottom-nav-item ${currentPage === 'dashboard' ? 'active' : ''}`}
        onClick={() => onNavigate('dashboard')}
      >
        <Home className="nav-icon" />
        <span className="nav-label">Home</span>
        {currentPage === 'dashboard' && <div className="nav-dot" />}
      </button>
      <button
        className={`bottom-nav-item ${currentPage === 'session' ? 'active' : ''}`}
        onClick={() => onNavigate('session')}
      >
        <Target className="nav-icon" />
        <span className="nav-label">Practice</span>
        {currentPage === 'session' && <div className="nav-dot" />}
      </button>
      <button
        className={`bottom-nav-item ${currentPage === 'progress' ? 'active' : ''}`}
        onClick={() => onNavigate('progress')}
      >
        <BarChart3 className="nav-icon" />
        <span className="nav-label">Progress</span>
        {currentPage === 'progress' && <div className="nav-dot" />}
      </button>
      <button
        className={`bottom-nav-item ${currentPage === 'settings' ? 'active' : ''}`}
        onClick={() => onNavigate('settings')}
      >
        <Settings className="nav-icon" />
        <span className="nav-label">Settings</span>
        {currentPage === 'settings' && <div className="nav-dot" />}
      </button>
    </nav>
  );
}
