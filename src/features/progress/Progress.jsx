import useGameStore from '../../stores/useGameStore';
import useUserStore from '../../stores/useUserStore';
import { getLevelProgress, LEVELS } from '../../utils/levels';
import { getAllBadges, getBadgeInfo } from '../../utils/badges';

export default function Progress() {
  const { xp, streak, badges, skills, sessionsCompleted, completedTwisters, wordsLearned, challengesCompleted, history } = useGameStore();
  const { name } = useUserStore();
  const levelProgress = getLevelProgress(xp);
  const allBadges = getAllBadges();

  return (
    <div className="main-content">
      <div className="section-title" style={{ marginTop: 0 }}>PROGRESS OVERVIEW</div>

      {/* Profile Summary */}
      <div className="card" style={{ marginBottom: '16px', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '8px' }}>{levelProgress.current.icon}</div>
        <h2 style={{ marginBottom: '4px' }}>{name || 'Speaker'}</h2>
        <p className="text-sm text-secondary">Level: {levelProgress.current.name}</p>
        <div className="progress-container" style={{ marginTop: '16px' }}>
          <div className="progress-labels">
            <span>{levelProgress.current.name}</span>
            <span>{xp.toLocaleString()} / {(levelProgress.next?.minXP || xp).toLocaleString()} XP</span>
          </div>
          <div className="progress-track" style={{ height: '8px' }}>
            <div className="progress-fill progress-fill-blue" style={{ width: `${levelProgress.progress}%` }} />
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="stats-grid" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--accent-gold)' }}>{xp.toLocaleString()}</div>
          <div className="stat-label">Total XP</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">🔥 {streak}</div>
          <div className="stat-label">Day Streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{sessionsCompleted}</div>
          <div className="stat-label">Sessions</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{badges.length}</div>
          <div className="stat-label">Badges</div>
        </div>
      </div>

      {/* Activity Stats */}
      <div className="section-title">ACTIVITY BREAKDOWN</div>
      <div className="card" style={{ marginBottom: '16px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <div className="text-muted text-xs" style={{ marginBottom: '4px' }}>Tongue Twisters</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>{completedTwisters}</div>
          </div>
          <div>
            <div className="text-muted text-xs" style={{ marginBottom: '4px' }}>Words Learned</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>{wordsLearned}</div>
          </div>
          <div>
            <div className="text-muted text-xs" style={{ marginBottom: '4px' }}>Challenges Done</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>{challengesCompleted}</div>
          </div>
          <div>
            <div className="text-muted text-xs" style={{ marginBottom: '4px' }}>Total Sessions</div>
            <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>{sessionsCompleted}</div>
          </div>
        </div>
      </div>

      {/* Skill Progress */}
      <div className="section-title">SKILL PROGRESS</div>
      <div className="card" style={{ marginBottom: '16px' }}>
        <div className="skills-grid">
          {[
            { key: 'pronunciation', label: 'Pronunciation clarity', color: 'blue' },
            { key: 'vocabulary', label: 'Vocabulary range', color: 'green' },
            { key: 'pace', label: 'Pace & rhythm', color: 'gold' },
            { key: 'confidence', label: 'Confidence score', color: 'red' },
          ].map((skill) => (
            <div className="skill-item" key={skill.key}>
              <div className="skill-header">
                <span className="skill-name">{skill.label}</span>
                <span className="skill-value">{skills[skill.key]}%</span>
              </div>
              <div className="progress-track">
                <div className={`progress-fill progress-fill-${skill.color}`} style={{ width: `${skills[skill.key]}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Level Roadmap */}
      <div className="section-title">LEVEL ROADMAP</div>
      <div className="card" style={{ marginBottom: '16px' }}>
        {LEVELS.map((level, i) => {
          const isCompleted = xp >= level.minXP;
          const isCurrent = levelProgress.current.name === level.name;
          return (
            <div
              key={level.name}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 0',
                borderBottom: i < LEVELS.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                opacity: isCompleted ? 1 : 0.4,
              }}
            >
              <span style={{ fontSize: '1.25rem' }}>{level.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize: 'var(--text-sm)',
                  fontWeight: isCurrent ? '700' : '500',
                  color: isCurrent ? 'var(--accent-gold)' : isCompleted ? 'var(--text-primary)' : 'var(--text-muted)',
                }}>
                  {level.name} {isCurrent && '← You are here'}
                </div>
                <div className="text-xs text-muted">{level.minXP.toLocaleString()} XP required</div>
              </div>
              {isCompleted && <span style={{ color: 'var(--accent-green)' }}>✓</span>}
            </div>
          );
        })}
      </div>

      {/* All Badges */}
      <div className="section-title">BADGE COLLECTION</div>
      <div className="card" style={{ marginBottom: '48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          {allBadges.map((badge) => {
            const earned = badges.includes(badge.id);
            return (
              <div
                key={badge.id}
                style={{
                  padding: '12px',
                  background: earned ? 'var(--bg-tertiary)' : 'transparent',
                  border: `1px solid ${earned ? 'var(--border-medium)' : 'var(--border-subtle)'}`,
                  borderRadius: 'var(--radius-md)',
                  opacity: earned ? 1 : 0.35,
                  transition: 'all var(--transition-base)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '1.25rem' }}>{badge.icon}</span>
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: '600' }}>{badge.name}</span>
                </div>
                <div className="text-xs text-muted">{badge.description}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
