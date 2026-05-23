import { useState, useEffect } from 'react';
import { Sparkles, Trophy, X } from 'lucide-react';
import useGameStore from '../stores/useGameStore';
import { getBadgeInfo } from '../utils/badges';

export default function BadgeCelebration() {
  const currentBadges = useGameStore((s) => s.badges);
  const [seenBadges, setSeenBadges] = useState(() => new Set(useGameStore.getState().badges));
  const [activeBadgeId, setActiveBadgeId] = useState(null);

  useEffect(() => {
    // Look for any badge that we haven't seen yet
    const unseenBadge = currentBadges.find((b) => !seenBadges.has(b));
    if (unseenBadge) {
      setActiveBadgeId(unseenBadge);
      setSeenBadges((prev) => {
        const next = new Set(prev);
        next.add(unseenBadge);
        return next;
      });
    }
  }, [currentBadges, seenBadges]);

  if (!activeBadgeId) return null;

  const badge = getBadgeInfo(activeBadgeId);
  if (!badge) return null;

  const getLingoRoast = (id) => {
    const roasts = {
      silver_tongue: "5 tongue twisters completed. You stumbled slightly less than usual. Keep moving that jaw.",
      vocab_vampire: "20 words learned. Reading dictionary entries? How sophisticated of you.",
      the_unbothered: "Failing twice didn't stop you. I suppose stubbornness is a virtue in language learning.",
      polyglot_baby: "First steps in a foreign tongue. Try not to chew your own lips off.",
      consistency_ruler: "7 days of not giving up. Impressive. Don't you dare break the streak tomorrow.",
      first_blood: "One session completed. The journey of a thousand miles begins with a single... mumbling attempt.",
      word_warrior: "10 words used correctly. Using big words now, are we? Let's hope they actually fit the context.",
      streak_starter: "3 days. A tiny spark, but don't get ahead of yourself. It's not a fire yet.",
      two_week_titan: "14 days. You're starting to make this a habit. I might actually have to start respecting you.",
      monthly_master: "30 days! Outstanding discipline! You've officially proven me wrong about your dedication.",
    };
    return roasts[id] || "You earned a badge. Let's see if you can earn another without crying.";
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(10, 10, 12, 0.85)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        padding: '24px',
        animation: 'fadeIn var(--transition-base)',
      }}
    >
      {/* Floating Particles or Glow */}
      <div
        style={{
          position: 'absolute',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, var(--accent-gold-dim) 0%, transparent 70%)',
          borderRadius: '50%',
          filter: 'blur(20px)',
          animation: 'pulse 3s infinite alternate',
          pointerEvents: 'none',
        }}
      />

      {/* Main Card */}
      <div
        className="card-glass"
        style={{
          width: '100%',
          maxWidth: '440px',
          textAlign: 'center',
          padding: 'var(--space-8)',
          boxShadow: 'var(--shadow-glow-gold)',
          border: '1px solid rgba(245, 158, 11, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--space-5)',
          position: 'relative',
          animation: 'scaleIn var(--transition-spring)',
        }}
      >
        <button
          className="btn btn-ghost btn-icon"
          onClick={() => setActiveBadgeId(null)}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            color: 'var(--text-muted)',
          }}
        >
          <X size={18} />
        </button>

        {/* Animated Icon Container */}
        <div
          style={{
            width: '96px',
            height: '96px',
            borderRadius: '50%',
            background: 'var(--accent-gold-dim)',
            border: '2px solid var(--accent-gold)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '3rem',
            boxShadow: '0 0 30px rgba(245, 158, 11, 0.4)',
            animation: 'float 3s ease-in-out infinite',
          }}
        >
          {badge.icon}
        </div>

        {/* Title */}
        <div>
          <div
            className="pill pill-gold"
            style={{
              fontSize: 'var(--text-xs)',
              marginBottom: 'var(--space-2)',
              textTransform: 'uppercase',
            }}
          >
            <Sparkles size={12} style={{ marginRight: '4px' }} />
            Badge Unlocked!
          </div>
          <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: '800' }}>{badge.name}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-2)' }}>
            "{badge.description}"
          </p>
        </div>

        {/* LINGO's Roast */}
        <div style={{ width: '100%' }}>
          <div className="label" style={{ marginBottom: '8px', textAlign: 'left' }}>
            Lingo's Commentary
          </div>
          <div className="quote-box gold" style={{ textAlign: 'left', fontStyle: 'italic' }}>
            "{getLingoRoast(badge.id)}"
          </div>
        </div>

        {/* Action Button */}
        <button
          className="btn btn-primary btn-full btn-lg"
          onClick={() => setActiveBadgeId(null)}
          style={{
            background: 'linear-gradient(90deg, var(--accent-gold), var(--accent-orange))',
            borderColor: 'var(--accent-gold)',
            color: 'var(--text-inverse)',
            boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)',
          }}
        >
          <Trophy size={16} /> Claim Achievement
        </button>
      </div>
    </div>
  );
}
