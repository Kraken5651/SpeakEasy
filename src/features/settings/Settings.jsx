import { RotateCcw } from 'lucide-react';
import useUserStore from '../../stores/useUserStore';
import useGameStore from '../../stores/useGameStore';

export default function SettingsPage() {
  const user = useUserStore();
  const game = useGameStore();

  const handleReset = () => {
    if (window.confirm('Are you sure? This will reset ALL your progress, XP, badges, and streak. This cannot be undone.')) {
      if (window.confirm('Really really sure? LINGO will miss you...')) {
        user.resetProfile();
        game.resetGame();
      }
    }
  };

  return (
    <div className="main-content">
      <div className="section-title" style={{ marginTop: 0 }}>SETTINGS</div>

      {/* Profile */}
      <div className="card" style={{ marginBottom: '16px' }}>
        <h3 style={{ marginBottom: '16px' }}>Profile</h3>
        <div style={{ display: 'grid', gap: '12px' }}>
          <div>
            <div className="label" style={{ marginBottom: '4px' }}>Name</div>
            <input
              type="text"
              className="chat-input"
              style={{ width: '100%', borderRadius: 'var(--radius-md)' }}
              value={user.name}
              onChange={(e) => user.setName(e.target.value)}
            />
          </div>
          <div>
            <div className="label" style={{ marginBottom: '4px' }}>Native Language</div>
            <div className="text-sm">{user.nativeLanguage || 'Not set'}</div>
          </div>
          <div>
            <div className="label" style={{ marginBottom: '4px' }}>Goal</div>
            <div className="text-sm" style={{ textTransform: 'capitalize' }}>
              {user.goal?.replace('_', ' ') || 'Not set'}
            </div>
          </div>
        </div>
      </div>

      {/* Sarcasm Level */}
      <div className="card" style={{ marginBottom: '16px' }}>
        <h3 style={{ marginBottom: '12px' }}>Sarcasm Level</h3>
        <div className="sarcasm-selector">
          <button
            className={`sarcasm-option ${user.sarcasmLevel === 'mild' ? 'active mild' : ''}`}
            onClick={() => user.setSarcasmLevel('mild')}
          >
            😊 Mild
          </button>
          <button
            className={`sarcasm-option ${user.sarcasmLevel === 'roast' ? 'active roast' : ''}`}
            onClick={() => user.setSarcasmLevel('roast')}
          >
            🔥 Roast Mode
          </button>
          <button
            className={`sarcasm-option ${user.sarcasmLevel === 'gordon_ramsay' ? 'active gordon' : ''}`}
            onClick={() => user.setSarcasmLevel('gordon_ramsay')}
          >
            💀 Gordon Ramsay
          </button>
        </div>
      </div>

      {/* Session Duration */}
      <div className="card" style={{ marginBottom: '16px' }}>
        <h3 style={{ marginBottom: '12px' }}>Session Duration</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
          {[5, 15, 30].map((mins) => (
            <button
              key={mins}
              className={`sarcasm-option ${user.sessionDuration === mins ? 'active roast' : ''}`}
              onClick={() => user.setSessionDuration(mins)}
            >
              {mins} min
            </button>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card" style={{ marginBottom: '48px', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
        <h3 style={{ marginBottom: '8px', color: 'var(--accent-red)' }}>Danger Zone</h3>
        <p className="text-sm text-muted" style={{ marginBottom: '16px' }}>
          This will permanently delete all your progress, including XP, streak, badges, and history.
        </p>
        <button className="btn btn-primary" onClick={handleReset}>
          <RotateCcw size={14} /> Reset All Progress
        </button>
      </div>
    </div>
  );
}
