import { useState } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import useUserStore from '../../stores/useUserStore';

const NATIVE_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'zh', name: 'Mandarin', flag: '🇨🇳' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'pt', name: 'Portuguese', flag: '🇧🇷' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'other', name: 'Other', flag: '🌍' },
];

const GOALS = [
  { id: 'public_speaking', emoji: '🎤', title: 'Public Speaking', desc: 'Command any room' },
  { id: 'interview', emoji: '💼', title: 'Job Interviews', desc: 'Speak with confidence' },
  { id: 'language', emoji: '🌍', title: 'Language Learning', desc: 'New language, new me' },
  { id: 'general', emoji: '✨', title: 'Just Getting Better', desc: 'Overall improvement' },
];

const SARCASM_OPTIONS = [
  { id: 'mild', emoji: '😊', title: 'Mild', desc: 'Gentle encouragement with a side of humor', preview: '"That was... close. Like 97% of the way there."' },
  { id: 'roast', emoji: '🔥', title: 'Roast Mode', desc: 'Playfully savage but constructive', preview: '"Bold choice. Wrong, but bold."' },
  { id: 'gordon_ramsay', emoji: '💀', title: 'Gordon Ramsay', desc: 'Dramatically appalled, deeply caring', preview: '"This is a DISASTER. Let\'s fix it."' },
];

const DURATION_OPTIONS = [
  { mins: 5, emoji: '⚡', title: '5 min', desc: 'Quick practice' },
  { mins: 15, emoji: '🎯', title: '15 min', desc: 'Solid session' },
  { mins: 30, emoji: '💪', title: '30 min', desc: 'Deep dive' },
];

const STEPS = ['welcome', 'language', 'goal', 'sarcasm', 'duration'];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [nativeLanguage, setNativeLanguage] = useState('');
  const [goal, setGoal] = useState('');
  const [sarcasmLevel, setSarcasmLevel] = useState('roast');
  const [sessionDuration, setSessionDuration] = useState(15);
  const completeOnboarding = useUserStore((s) => s.completeOnboarding);

  const currentStep = STEPS[step];
  const canProceed = () => {
    switch (currentStep) {
      case 'welcome': return name.trim().length > 0;
      case 'language': return nativeLanguage !== '';
      case 'goal': return goal !== '';
      case 'sarcasm': return true;
      case 'duration': return true;
      default: return false;
    }
  };

  const handleComplete = () => {
    completeOnboarding({
      name,
      nativeLanguage,
      goal,
      sarcasmLevel,
      sessionDuration,
    });
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      handleComplete();
    }
  };

  return (
    <div className="onboarding-container">
      {/* Step indicator */}
      <div className="onboarding-step-indicator">
        {STEPS.map((s, i) => (
          <div
            key={s}
            className={`step-dot ${i === step ? 'active' : ''} ${i < step ? 'completed' : ''}`}
          />
        ))}
      </div>

      <div className="onboarding-card">
        {/* Welcome */}
        {currentStep === 'welcome' && (
          <div style={{ animation: 'fadeSlideIn 500ms ease' }}>
            <div style={{ fontSize: '3rem', textAlign: 'center', marginBottom: '16px' }}>🎙️</div>
            <h1 className="onboarding-title">
              I'm LING<span style={{ color: 'var(--accent-red)' }}>O</span>
            </h1>
            <p className="onboarding-subtitle">
              Your brutally honest speaking coach. Let's see what we're working with.
            </p>
            <div style={{ marginBottom: '24px' }}>
              <label className="label" style={{ display: 'block', marginBottom: '8px' }}>
                What should I call you?
              </label>
              <input
                type="text"
                className="chat-input"
                style={{ width: '100%', borderRadius: 'var(--radius-md)' }}
                placeholder="Your name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && canProceed() && handleNext()}
                autoFocus
              />
            </div>
          </div>
        )}

        {/* Native Language */}
        {currentStep === 'language' && (
          <div style={{ animation: 'fadeSlideIn 500ms ease' }}>
            <h2 className="onboarding-title">What's your native language?</h2>
            <p className="onboarding-subtitle">
              This helps me give accent-specific tips. No judgment.
            </p>
            <div className="option-grid cols-2">
              {NATIVE_LANGUAGES.map((lang) => (
                <div
                  key={lang.code}
                  className={`option-card ${nativeLanguage === lang.code ? 'selected' : ''}`}
                  onClick={() => setNativeLanguage(lang.code)}
                >
                  <div className="option-emoji">{lang.flag}</div>
                  <div className="option-title">{lang.name}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Goal */}
        {currentStep === 'goal' && (
          <div style={{ animation: 'fadeSlideIn 500ms ease' }}>
            <h2 className="onboarding-title">What's your goal?</h2>
            <p className="onboarding-subtitle">
              This shapes your practice sessions. Choose wisely.
            </p>
            <div className="option-grid">
              {GOALS.map((g) => (
                <div
                  key={g.id}
                  className={`option-card ${goal === g.id ? 'selected' : ''}`}
                  onClick={() => setGoal(g.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '1.5rem' }}>{g.emoji}</span>
                    <div style={{ textAlign: 'left' }}>
                      <div className="option-title">{g.title}</div>
                      <div className="option-desc">{g.desc}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sarcasm Level */}
        {currentStep === 'sarcasm' && (
          <div style={{ animation: 'fadeSlideIn 500ms ease' }}>
            <h2 className="onboarding-title">How savage should I be?</h2>
            <p className="onboarding-subtitle">
              You can change this anytime. But choose honestly.
            </p>
            <div className="option-grid">
              {SARCASM_OPTIONS.map((s) => (
                <div
                  key={s.id}
                  className={`option-card ${sarcasmLevel === s.id ? 'selected' : ''}`}
                  onClick={() => setSarcasmLevel(s.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '1.5rem' }}>{s.emoji}</span>
                    <div style={{ textAlign: 'left' }}>
                      <div className="option-title">{s.title}</div>
                      <div className="option-desc">{s.desc}</div>
                    </div>
                  </div>
                  <div className="quote-box" style={{ marginTop: '8px', fontSize: '0.75rem' }}>
                    {s.preview}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Duration */}
        {currentStep === 'duration' && (
          <div style={{ animation: 'fadeSlideIn 500ms ease' }}>
            <h2 className="onboarding-title">How long can you practice?</h2>
            <p className="onboarding-subtitle">
              Consistency beats marathon sessions. Pick what's sustainable.
            </p>
            <div className="option-grid cols-2" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {DURATION_OPTIONS.map((d) => (
                <div
                  key={d.mins}
                  className={`option-card ${sessionDuration === d.mins ? 'selected' : ''}`}
                  onClick={() => setSessionDuration(d.mins)}
                >
                  <div className="option-emoji">{d.emoji}</div>
                  <div className="option-title">{d.title}</div>
                  <div className="option-desc">{d.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px', gap: '12px' }}>
          {step > 0 ? (
            <button className="btn btn-ghost" onClick={() => setStep(step - 1)}>
              <ChevronLeft size={16} /> Back
            </button>
          ) : (
            <div />
          )}
          <button
            className="btn btn-primary btn-lg"
            onClick={handleNext}
            disabled={!canProceed()}
            style={{ opacity: canProceed() ? 1 : 0.5 }}
          >
            {step === STEPS.length - 1 ? "Let's Begin!" : 'Continue'}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
