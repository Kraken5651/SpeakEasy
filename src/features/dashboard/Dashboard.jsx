import { useEffect, useState } from 'react';
import { Flame, Star, Trophy, Award, Pencil, Mic, Play, Sparkles, ArrowRight } from 'lucide-react';
import useGameStore from '../../stores/useGameStore';
import useUserStore from '../../stores/useUserStore';
import useContentStore from '../../stores/useContentStore';
import { getLevelProgress } from '../../utils/levels';
import { getBadgeInfo, getAllBadges } from '../../utils/badges';
import { LANGUAGES, LANGUAGE_PHRASES } from '../../data/languages';
import { CHALLENGE_TYPES } from '../../data/challenges';

export default function Dashboard({ onStartSession }) {
  const { xp, streak, badges, skills, sessionsCompleted, lastAuditedSession } = useGameStore();
  const { name, sarcasmLevel, targetLanguage } = useUserStore();

  const auditDue = sessionsCompleted > 0 && sessionsCompleted % 7 === 0 && lastAuditedSession !== sessionsCompleted;
  const setSarcasmLevel = useUserStore((s) => s.setSarcasmLevel);
  const setTargetLanguage = useUserStore((s) => s.setTargetLanguage);
  const {
    todaysWord,
    todaysTwister,
    todaysChallenge,
    selectedDifficulty,
    selectedChallengeType,
    loadDailyContent,
    setDifficulty,
    setSelectedChallengeType,
  } = useContentStore();
  const checkAndUpdateStreak = useGameStore((s) => s.checkAndUpdateStreak);

  const levelProgress = getLevelProgress(xp);

  // Swipeable cards state
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX);

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && activeCardIndex < 2) {
      setActiveCardIndex(prev => prev + 1);
    }
    if (isRightSwipe && activeCardIndex > 0) {
      setActiveCardIndex(prev => prev - 1);
    }
  };

  useEffect(() => {
    loadDailyContent();
    checkAndUpdateStreak();
  }, []);

  const difficultyOptions = [
    { key: 'beginner', label: 'Beginner', color: 'green' },
    { key: 'intermediate', label: 'Intermediate', color: 'gold' },
    { key: 'advanced', label: 'Advanced', color: 'red' },
    { key: 'nightmare', label: 'Nightmare 💀', color: 'purple' },
  ];

  const skillsList = [
    { key: 'pronunciation', label: 'Pronunciation clarity', color: 'blue' },
    { key: 'vocabulary', label: 'Vocabulary range', color: 'green' },
    { key: 'pace', label: 'Pace & rhythm', color: 'gold' },
    { key: 'confidence', label: 'Confidence score', color: 'red' },
  ];

  const selectedLang = LANGUAGES.find((l) => l.code === targetLanguage);
  const langData = targetLanguage
    ? LANGUAGE_PHRASES[targetLanguage]
    : null;

  return (
    <div className="main-content">
      {/* Brand & Greeting */}
      <div style={{ marginBottom: '24px' }}>
        <h1 className="brand-logo" style={{ fontSize: '1.75rem', marginBottom: '4px' }}>
          Speak<span>Easy</span>
        </h1>
        <p className="text-secondary text-sm">
          your brutally honest speaking coach — day {streak} of not being boring
        </p>
      </div>

      {/* Audit Banner */}
      {auditDue && (
        <div className="card-glass animate-pulse" style={{ marginBottom: '24px', border: '1px solid var(--accent-red)', boxShadow: 'var(--shadow-glow-red)', background: 'var(--accent-red-dim)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <span style={{ fontSize: '1.5rem' }}>🚨</span>
            <h3 style={{ color: 'var(--text-primary)', margin: 0 }}>Progress Audit Due!</h3>
          </div>
          <p className="text-sm text-secondary" style={{ marginBottom: '16px' }}>
            You've completed {sessionsCompleted} sessions. LINGO wants to audit your vocabulary retention before you can continue practicing. Let's see if you actually remember what you learned.
          </p>
          <button
            className="btn btn-primary btn-full"
            onClick={() => onStartSession('audit')}
            style={{ background: 'var(--accent-red)', borderColor: 'var(--accent-red)' }}
          >
            <Play size={14} /> Start Retention Audit <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="stats-grid" style={{ marginBottom: '16px' }}>
        <div className="stat-card">
          <div className="stat-value" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
            <span className="animate-fire" style={{ fontSize: '1.2rem' }}>🔥</span>
            {streak}
          </div>
          <div className="stat-label">day streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--accent-gold)' }}>{xp.toLocaleString()}</div>
          <div className="stat-label">total XP</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ fontSize: '1rem', fontWeight: '700' }}>{levelProgress.current.name}</div>
          <div className="stat-label">level</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--accent-purple)' }}>{badges.length}</div>
          <div className="stat-label">badges</div>
        </div>
      </div>

      {/* Level Progress Bar */}
      <div className="progress-container" style={{ marginBottom: '32px' }}>
        <div className="progress-labels">
          <span>{levelProgress.current.name} → {levelProgress.next?.name || 'MAX'}</span>
          <span>{xp.toLocaleString()} / {(levelProgress.next?.minXP || xp).toLocaleString()} XP</span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill progress-fill-blue"
            style={{ width: `${levelProgress.progress}%` }}
          />
        </div>
      </div>

      {/* Swipeable Daily Content */}
      <div className="section-title">DAILY CONTENT</div>
      <div 
        style={{ position: 'relative', overflow: 'hidden', paddingBottom: '16px' }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div style={{
          display: 'flex',
          transition: 'transform 300ms ease',
          transform: `translateX(-${activeCardIndex * 100}%)`,
          width: '300%'
        }}>
          {/* Card 0: Word of the Day */}
          <div style={{ width: '33.333%', padding: '0 8px', boxSizing: 'border-box' }}>
            {todaysWord ? (
              <div className="card">
                <div className="card-header">
                  <span className="text-sm text-secondary" style={{ fontWeight: '600' }}>Word of the Day</span>
                </div>
                <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '4px' }}>
                  {todaysWord.word}
                </h2>
                <div className="phonetic" style={{ marginBottom: '12px' }}>
                  {todaysWord.phonetic}
                </div>
                <p className="text-secondary text-sm" style={{ marginBottom: '12px' }}>
                  {todaysWord.definition}
                </p>
                <div className="quote-box" style={{ marginBottom: '16px' }}>
                  {todaysWord.etymology}
                </div>
                <button
                  className="btn btn-accent btn-full"
                  onClick={() => onStartSession('vocab')}
                  disabled={auditDue}
                  style={{ opacity: auditDue ? 0.5 : 1, cursor: auditDue ? 'not-allowed' : 'pointer' }}
                >
                  <Pencil size={14} /> Use it in a sentence <ArrowRight size={14} />
                </button>
              </div>
            ) : <div className="card">Loading...</div>}
          </div>

          {/* Card 1: Tongue Twister */}
          <div style={{ width: '33.333%', padding: '0 8px', boxSizing: 'border-box' }}>
            {todaysTwister ? (
              <div className="card">
                <div className="card-header">
                  <span className="text-sm text-secondary" style={{ fontWeight: '600' }}>Tongue Twister</span>
                  <span className="pill pill-red" style={{ fontSize: '0.7rem' }}>
                    🔴 {selectedDifficulty.charAt(0).toUpperCase() + selectedDifficulty.slice(1)}
                  </span>
                </div>
                <div className="difficulty-pills" style={{ marginBottom: '16px' }}>
                  {difficultyOptions.map((d) => (
                    <button
                      key={d.key}
                      className={`difficulty-pill ${selectedDifficulty === d.key ? `active ${d.color}` : ''}`}
                      onClick={() => setDifficulty(d.key)}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
                <div className="twister-text" style={{ marginBottom: '12px' }}>
                  "{todaysTwister.text}"
                </div>
                <p className="text-xs text-muted" style={{ marginBottom: '16px' }}>
                  Focus sound: <strong>{todaysTwister.focusSound}</strong> · Try 3 times
                </p>
                <button
                  className="btn btn-accent btn-full"
                  onClick={() => onStartSession('twister')}
                  disabled={auditDue}
                  style={{ opacity: auditDue ? 0.5 : 1, cursor: auditDue ? 'not-allowed' : 'pointer' }}
                >
                  <Mic size={14} /> Start twister <ArrowRight size={14} />
                </button>
              </div>
            ) : <div className="card">Loading...</div>}
          </div>

          {/* Card 2: Daily Challenge */}
          <div style={{ width: '33.333%', padding: '0 8px', boxSizing: 'border-box' }}>
            {todaysChallenge ? (
              <div className="card">
                <div className="card-header">
                  <span className="text-sm text-secondary" style={{ fontWeight: '600' }}>Speaking Challenge</span>
                </div>
                <div className="challenge-grid" style={{ marginBottom: '16px' }}>
                  {CHALLENGE_TYPES.slice(0, 4).map((ct) => (
                    <button
                      key={ct.type}
                      className={`challenge-type ${selectedChallengeType === ct.type ? 'active' : ''}`}
                      onClick={() => setSelectedChallengeType(ct.type)}
                    >
                      {ct.name}
                    </button>
                  ))}
                </div>
                <h4 style={{ marginBottom: '4px' }}>{todaysChallenge.name}</h4>
                <p className="text-sm text-secondary" style={{ marginBottom: '16px' }}>
                  {todaysChallenge.description}
                </p>
                <button
                  className="btn btn-accent btn-full"
                  onClick={() => onStartSession('challenge')}
                  disabled={auditDue}
                  style={{ opacity: auditDue ? 0.5 : 1, cursor: auditDue ? 'not-allowed' : 'pointer' }}
                >
                  <Play size={14} /> Begin challenge <ArrowRight size={14} />
                </button>
              </div>
            ) : <div className="card">Loading...</div>}
          </div>
        </div>
        
        {/* Pagination Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '12px' }}>
          {[0, 1, 2].map(idx => (
            <div 
              key={idx} 
              style={{ 
                width: '8px', height: '8px', borderRadius: '50%', 
                background: activeCardIndex === idx ? 'var(--accent-red)' : 'var(--bg-elevated)',
                transition: 'all var(--transition-fast)' 
              }} 
            />
          ))}
        </div>
      </div>

      {/* Language Mode */}
      <>
        <div className="section-title">LANGUAGE MODE</div>
        <div className="card">
          <div className="lang-grid" style={{ marginBottom: '16px' }}>
            {LANGUAGES.slice(0, 6).map((lang) => (
              <div
                key={lang.code}
                className={`lang-card ${targetLanguage === lang.code ? 'active' : ''}`}
                onClick={() => setTargetLanguage(lang.code)}
              >
                <div className="lang-code">{lang.code}</div>
                <div className="lang-name">{lang.name}</div>
              </div>
            ))}
          </div>
          {langData && (
            <div className="quote-box pink" style={{ marginBottom: '16px' }}>
              {langData.sarcasm}
            </div>
          )}
          <button
            className="btn btn-accent"
            onClick={() => onStartSession('language')}
            disabled={!targetLanguage || auditDue}
            style={{ opacity: !targetLanguage || auditDue ? 0.5 : 1, cursor: !targetLanguage || auditDue ? 'not-allowed' : 'pointer' }}
          >
            <Sparkles size={14} /> Practice {selectedLang?.name || 'a language'} <ArrowRight size={14} />
          </button>
        </div>
      </>

      {/* Sarcasm Level */}
      <>
        <div className="section-title">SARCASM LEVEL</div>
        <div className="card">
          <p className="text-sm text-secondary" style={{ marginBottom: '12px' }}>
            How savage should LINGO be with your mistakes?
          </p>
          <div className="sarcasm-selector">
            <button
              className={`sarcasm-option ${sarcasmLevel === 'mild' ? 'active mild' : ''}`}
              onClick={() => setSarcasmLevel('mild')}
            >
              😊 Mild
            </button>
            <button
              className={`sarcasm-option ${sarcasmLevel === 'roast' ? 'active roast' : ''}`}
              onClick={() => setSarcasmLevel('roast')}
            >
              🔥 Roast Mode
            </button>
            <button
              className={`sarcasm-option ${sarcasmLevel === 'gordon_ramsay' ? 'active gordon' : ''}`}
              onClick={() => setSarcasmLevel('gordon_ramsay')}
            >
              💀 Gordon Ramsay
            </button>
          </div>
        </div>
      </>

      {/* Skill Progress */}
      <>
        <div className="section-title">SKILL PROGRESS</div>
        <div className="card">
          <div className="skills-grid">
            {skillsList.map((skill) => (
              <div className="skill-item" key={skill.key}>
                <div className="skill-header">
                  <span className="skill-name">{skill.label}</span>
                  <span className="skill-value">{skills[skill.key]}%</span>
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill progress-fill-${skill.color}`}
                    style={{ width: `${skills[skill.key]}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </>

      {/* Earned Badges */}
      <>
        <div className="section-title">EARNED BADGES</div>
        <div className="card" style={{ marginBottom: '24px' }}>
          {badges.length === 0 ? (
            <p className="text-sm text-muted" style={{ textAlign: 'center', padding: '12px 0' }}>
              No badges yet. Start a session to earn your first! 🏅
            </p>
          ) : (
            <div className="badge-grid">
              {badges.map((badgeId) => {
                const badge = getBadgeInfo(badgeId);
                if (!badge) return null;
                return (
                  <span key={badgeId} className="badge">
                    {badge.icon} {badge.name}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </>

      {/* Begin Session CTA */}
      <button
        className="btn btn-primary btn-lg btn-full"
        style={{
          marginBottom: '48px',
          padding: '16px 32px',
          fontSize: '1rem',
          background: auditDue ? 'var(--bg-tertiary)' : 'linear-gradient(135deg, #ef4444, #dc2626)',
          borderColor: auditDue ? 'var(--border-subtle)' : 'var(--accent-red)',
          borderRadius: 'var(--radius-lg)',
          opacity: auditDue ? 0.5 : 1,
          cursor: auditDue ? 'not-allowed' : 'pointer',
        }}
        onClick={() => onStartSession('free')}
        disabled={auditDue}
      >
        <Play size={18} /> {auditDue ? 'Audit Pending...' : "Begin today's full session"} <ArrowRight size={18} />
      </button>
    </div>
  );
}
