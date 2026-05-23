import useGameStore from '../../stores/useGameStore';
import useUserStore from '../../stores/useUserStore';
import { getLevelProgress, LEVELS } from '../../utils/levels';
import { getAllBadges, getBadgeInfo } from '../../utils/badges';
import { getTopWeakSpots, hasWeakSpotData } from '../../utils/weakSpotTracker';

export default function Progress() {
  const { xp, streak, badges, skills, sessionsCompleted, completedTwisters, wordsLearned, challengesCompleted, history, weakSpotProfile } = useGameStore();
  const { name } = useUserStore();
  const levelProgress = getLevelProgress(xp);
  const allBadges = getAllBadges();
  const topSpots = getTopWeakSpots(weakSpotProfile, 8);
  const hasData = hasWeakSpotData(weakSpotProfile);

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
                <span className="skill-value">{Math.min(100, Math.max(0, skills?.[skill.key] || 0))}%</span>
              </div>
              <div className="progress-track">
                <div className={`progress-fill progress-fill-${skill.color}`} style={{ width: `${Math.min(100, Math.max(0, skills?.[skill.key] || 0))}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* LINGO's File on You — Weak Spot Memory */}
      <div className="section-title">LINGO'S FILE ON YOU</div>
      <div className="card" style={{ marginBottom: '16px' }}>
        {!hasData ? (
          <p className="text-sm text-muted" style={{ textAlign: 'center', padding: '12px 0' }}>
            LINGO hasn't found your weaknesses yet. Complete a few sessions and end them properly — the analysis will reveal your recurring struggles. 👀
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <p className="text-sm text-secondary" style={{ marginBottom: '4px' }}>
              Based on your past sessions, LINGO has identified these recurring struggles:
            </p>

            {/* Sound weak spots */}
            {Object.keys(weakSpotProfile?.sounds || {}).length > 0 && (
              <div>
                <div className="text-xs text-muted" style={{ marginBottom: '8px', fontWeight: '600' }}>SOUNDS</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {Object.entries(weakSpotProfile?.sounds || {})
                    ?.sort(([, a], [, b]) => b - a)
                    ?.slice(0, 6)
                    ?.map(([sound, freq]) => (
                      <div key={sound} className="weak-spot-badge weak-spot-sound">
                        <span className="weak-spot-name">/{sound}/</span>
                        <span className="weak-spot-freq">×{freq}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Word weak spots */}
            {Object.keys(weakSpotProfile?.words || {}).length > 0 && (
              <div>
                <div className="text-xs text-muted" style={{ marginBottom: '8px', fontWeight: '600' }}>WORDS</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {Object.entries(weakSpotProfile?.words || {})
                    ?.sort(([, a], [, b]) => b - a)
                    ?.slice(0, 6)
                    ?.map(([word, freq]) => (
                      <div key={word} className="weak-spot-badge weak-spot-word">
                        <span className="weak-spot-name">{word}</span>
                        <span className="weak-spot-freq">×{freq}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Level Roadmap */}
      <div className="section-title">LEVEL ROADMAP</div>
      <div className="card" style={{ marginBottom: '16px' }}>
        {LEVELS?.map((level, i) => {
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
          {allBadges?.map((badge) => {
            const earned = badges?.includes(badge.id);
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
