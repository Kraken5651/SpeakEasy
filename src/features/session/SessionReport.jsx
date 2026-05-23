import { useEffect, useState } from 'react';
import { Award, Clock, MessageSquare, Shield, CheckCircle2, ArrowRight } from 'lucide-react';
import useGameStore from '../../stores/useGameStore';
import useUserStore from '../../stores/useUserStore';
import { getLevelProgress } from '../../utils/levels';
import { getBadgeInfo } from '../../utils/badges';

export default function SessionReport({ stats, initialBadges, onClose }) {
  const { xp, badges, checkAndUpdateStreak, streak } = useGameStore();
  const { name, sarcasmLevel } = useUserStore();
  const levelProgress = getLevelProgress(xp);

  // Find badges earned during this session
  const newBadges = (badges || []).filter(b => !(initialBadges || []).includes(b));

  // Determine LINGO's review quote based on performance and sarcasm level
  const [lingoQuote, setLingoQuote] = useState('');

  useEffect(() => {
    // Generate a witty quote from Lingo
    const getLingoReview = () => {
      const xpEarned = stats?.xpEarned || 0;
      
      const quotes = {
        mild: {
          low: `Not bad for a start, ${name || 'friend'}. We'll turn that whisper into a roar soon enough.`,
          mid: `Good job today! You're making noticeable strides. Keep this momentum going!`,
          high: `Phenomenal performance! You spoke with clarity and poise. I'm genuinely impressed!`,
        },
        roast: {
          low: `Well, ${name || 'there'}. You showed up, which is more than I can say for your articulation. Let's try actually moving our jaw next time?`,
          mid: `A solid effort. You stumbled a bit, but hey, Rome wasn't built in a day, and your eloquence won't be either.`,
          high: `Wow, look at you! You actually sounded like you knew what you were doing. Let's not let it get to our head, though.`,
        },
        gordon_ramsay: {
          low: `That was painful. Absolute rubbish! My grandmother speaks with more energy, and she's been dead for ten years! Wake up!`,
          mid: `Average. Boring. Mediocre. You're not going to change the world with that mumbling. Go wash your face and let's get serious!`,
          high: `Unbelievable! You actually nailed it! Brilliant articulation, superb pace. You've got fire in you! Don't you dare waste it!`,
        }
      };

      const level = xpEarned < 20 ? 'low' : xpEarned < 50 ? 'mid' : 'high';
      const sarcasmKey = sarcasmLevel === 'gordon_ramsay' ? 'gordon_ramsay' : sarcasmLevel === 'mild' ? 'mild' : 'roast';
      
      return quotes[sarcasmKey][level];
    };

    setLingoQuote(getLingoReview());

    // Update streak on successful session completion
    if (stats?.xpEarned > 0) {
      checkAndUpdateStreak();
    }
  }, [stats, name, sarcasmLevel, checkAndUpdateStreak]);

  return (
    <div className="main-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', animation: 'fadeIn 0.5s ease-out' }}>
      <div className="card-glass" style={{ width: '100%', maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', padding: 'var(--space-8)' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center' }}>
          <div className="pill pill-gold" style={{ marginBottom: 'var(--space-2)' }}>
            <Award size={14} style={{ marginRight: '4px' }} />
            SESSION COMPLETE
          </div>
          <h2>Performance Report</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-1)' }}>
            Here is how you did under LINGO's watchful eye
          </p>
        </div>

        {/* LINGO's Verdict */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <div className="label">LINGO's Verdict</div>
          <div className={`quote-box ${sarcasmLevel === 'gordon_ramsay' ? 'red' : sarcasmLevel === 'mild' ? 'green' : 'gold'}`}>
            "{lingoQuote}"
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--accent-gold)' }}>+{stats?.xpEarned || 0}</div>
            <div className="stat-label">XP Earned</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--accent-blue)' }}>{stats?.duration || 0}m</div>
            <div className="stat-label">Duration</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--accent-green)' }}>{stats?.activitiesCompleted || 0}</div>
            <div className="stat-label">Activities</div>
          </div>
        </div>

        {/* Level Up progress preview */}
        <div className="card" style={{ background: 'var(--bg-tertiary)', padding: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)', fontSize: 'var(--text-xs)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Current Level: <strong>{levelProgress.current.name}</strong></span>
            <span style={{ color: 'var(--text-muted)' }}>{xp} XP</span>
          </div>
          <div className="progress-track" style={{ height: '8px' }}>
            <div 
              className="progress-fill progress-fill-gold" 
              style={{ width: `${levelProgress.progress}%` }}
            />
          </div>
        </div>

        {/* New Badges Section */}
        {newBadges.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div className="label" style={{ color: 'var(--accent-gold)' }}>🏆 Badges Unlocked!</div>
            <div className="badge-grid" style={{ justifyContent: 'center' }}>
              {newBadges.map((badgeId) => {
                const badge = getBadgeInfo(badgeId);
                return (
                  <div key={badgeId} className="badge animate-pop" style={{ borderColor: 'var(--accent-gold)', color: 'var(--text-primary)', background: 'var(--accent-gold-dim)' }}>
                    <span>{badge?.icon || '🏅'}</span>
                    <strong>{badge?.name || badgeId}</strong>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Streak Celebration */}
        {stats.xpEarned > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--accent-green)', fontWeight: '600', fontSize: 'var(--text-sm)', background: 'var(--accent-green-dim)', padding: '8px', borderRadius: 'var(--radius-md)' }}>
            <span>🔥 Streak Active: Day {streak}! Keep the fire burning!</span>
          </div>
        )}

        {/* Action Button */}
        <button className="btn btn-primary btn-full btn-lg" onClick={onClose} style={{ marginTop: 'var(--space-2)' }}>
          Dismiss & Go to Dashboard <ArrowRight size={16} />
        </button>

      </div>
    </div>
  );
}
