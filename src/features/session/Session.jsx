import { useState, useRef, useEffect } from 'react';
import { Send, ArrowLeft, X, Zap, Volume2, VolumeX, Mic, MicOff } from 'lucide-react';
import useSessionStore from '../../stores/useSessionStore';
import useGameStore from '../../stores/useGameStore';
import useUserStore from '../../stores/useUserStore';
import useContentStore from '../../stores/useContentStore';
import { VOCABULARY } from '../../data/vocabulary';
import { sendMessage } from '../../services/ai';
import { buildSystemPrompt, buildActivityPrompt } from '../../services/prompts';
import { XP_REWARDS, getLevelFromXP } from '../../utils/levels';
import SessionReport from './SessionReport';

export default function Session({ onBack }) {
  const [input, setInput] = useState('');
  const [reportStats, setReportStats] = useState(null);
  const [initialBadges] = useState(() => useGameStore.getState().badges);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const activeAudioRef = useRef(null);

  const getLangTag = (code) => {
    const tags = {
      ES: 'es-ES',
      FR: 'fr-FR',
      JP: 'ja-JP',
      IT: 'it-IT',
      CN: 'zh-CN',
      IN: 'hi-IN',
      DE: 'de-DE',
      PT: 'pt-PT',
      AR: 'ar-SA',
    };
    return tags[code] || 'en-US';
  };

  // Pre-load voices for SpeechSynthesis (Chrome/Opera load voices asynchronously)
  useEffect(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      const handleVoicesChanged = () => {
        window.speechSynthesis.getVoices();
      };
      window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      };
    }
  }, []);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => {
          const spacing = prev.trim() ? ' ' : '';
          return prev + spacing + transcript;
        });
      };

      recognitionRef.current = rec;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      // Update target language if practicing languages
      const targetLang = useUserStore.getState().targetLanguage;
      recognitionRef.current.lang =
        useSessionStore.getState().currentActivity === 'language' && targetLang
          ? getLangTag(targetLang)
          : 'en-US';
      recognitionRef.current.start();
    }
  };

  // Stop any speech when component unmounts
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
      if (recognitionRef.current && isListening) {
        recognitionRef.current.stop();
      }
    };
  }, [isListening]);

  // Stop speech immediately when muted
  useEffect(() => {
    if (!isVoiceEnabled) {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
    }
  }, [isVoiceEnabled]);

  const fallbackSpeak = (text) => {
    if (!window.speechSynthesis) return;
    
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.cancel();
    
    setTimeout(() => {
      const cleanText = text
        .replace(/\/[^/\s]+\//g, '') // remove phonetic slashes
        .replace(/\*+/g, '') // bold/italic
        .replace(/#+/g, '') // headers
        .replace(/[`_~]/g, '') // formatters
        .replace(/\[[^\]]+\]/g, '') // brackets
        .replace(/\([^)]+\)/g, '') // parenthesis
        .replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, '') // emojis
        .replace(/\s+/g, ' ')
        .replace(/\s+\./g, '.')
        .replace(/\s+,/g, ',')
        .replace(/\s+\?/g, '?')
        .replace(/\s+\!/g, '!')
        .trim();
        
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'en-US';
      
      const voices = window.speechSynthesis.getVoices();
      const searchTerms = [
        'Aria', 'Jenny', 'Google US English', 'Samantha', 'Hazel', 'Zira', 'Sonia', 'Libby'
      ];
      let selectedVoice = null;
      
      for (const term of searchTerms) {
        selectedVoice = voices.find(
          (v) => v.lang.startsWith('en') && v.name.includes(term)
        );
        if (selectedVoice) break;
      }
      
      if (!selectedVoice) {
        selectedVoice = voices.find((v) => v.lang.startsWith('en'));
      }

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      
      window.speechSynthesis.speak(utterance);
    }, 50);
  };

  const speak = async (text) => {
    if (!text) return;
    
    // Stop any currently playing audio
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await fetch(`${API_URL}/api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      
      if (!response.ok) {
        throw new Error('TTS fetch failed');
      }
      
      const blob = await response.blob();
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      activeAudioRef.current = audio;
      
      await audio.play();
    } catch (e) {
      console.warn('Backend TTS failed, falling back to browser SpeechSynthesis:', e);
      fallbackSpeak(text);
    }
  };

  const [auditWords] = useState(() => {
    if (useSessionStore.getState().currentActivity === 'audit') {
      const shuffled = [...VOCABULARY].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, 3).map((w) => w.word);
    }
    return [];
  });

  const handleEndSession = () => {
    const stats = useSessionStore.getState().endSession();
    // Complete session in game store history
    useGameStore.getState().completeSession({
      duration: stats.duration,
      xpEarned: stats.xpEarned,
      activitiesCompleted: stats.completedActivities.length,
    });
    if (useSessionStore.getState().currentActivity === 'audit') {
      useGameStore.getState().completeAudit();
    }
    setReportStats(stats);
  };

  const {
    chatHistory,
    currentActivity,
    sessionXP,
    isStreaming,
    addMessage,
    updateLastLingoMessage,
    setStreaming,
    addSessionXP,
    completeActivity,
  } = useSessionStore();

  const { sarcasmLevel, nativeLanguage, goal, name } = useUserStore();
  const { xp, streak, awardXP } = useGameStore();
  const { todaysWord, todaysTwister, todaysChallenge } = useContentStore();
  const levelInfo = getLevelFromXP(xp);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // Send welcome message on mount
  useEffect(() => {
    if (chatHistory.length === 0) {
      sendWelcomeMessage();
    }
    inputRef.current?.focus();
  }, []);

  const sendWelcomeMessage = async () => {
    let welcomeContext = '';
    
    switch (currentActivity) {
      case 'vocab':
        welcomeContext = todaysWord
          ? `The user wants to practice with today's word: "${todaysWord.word}" (${todaysWord.phonetic}). Meaning: ${todaysWord.definition}. Present the word and ask them to use it in a sentence.`
          : '';
        break;
      case 'twister':
        welcomeContext = todaysTwister
          ? `The user wants to practice the tongue twister: "${todaysTwister.text}". Focus sound: ${todaysTwister.focusSound}. Difficulty: ${todaysTwister.difficulty}. Present the twister and encourage them to try it 3 times.`
          : '';
        break;
      case 'challenge':
        welcomeContext = todaysChallenge
          ? `The user wants to do a speaking challenge: ${todaysChallenge.name}. Instructions: ${todaysChallenge.description}. Guide them through it.`
          : '';
        break;
      case 'language':
        welcomeContext = `The user wants to practice language pronunciation. Help them with phrases and pronunciation.`;
        break;
      case 'audit':
        welcomeContext = `The user is starting their Progress Audit session. Greet them with extra authority and sarcastically announce that they are being audited. Clearly list these 3 words they must use in a single paragraph: ${auditWords.join(', ')}. Demand they write a cohesive paragraph combining them.`;
        break;
      default:
        welcomeContext = `The user ${name ? `(${name}) ` : ''}is starting a free practice session. Day ${streak} streak, ${xp} XP, level "${levelInfo.name}". Greet them with energy and suggest what to work on today.`;
    }

    const systemPrompt = buildSystemPrompt({
      sarcasmLevel,
      nativeLanguage,
      goal,
      streak,
      level: levelInfo.name,
      xp,
    });

    setStreaming(true);
    addMessage('lingo', '...');

    const response = await sendMessage(
      [{ role: 'user', content: welcomeContext }],
      systemPrompt,
      (partial) => updateLastLingoMessage(partial)
    );

    updateLastLingoMessage(response);
    setStreaming(false);
    // Welcome message is text-only by default to avoid auto-play shock. User can tap the speaker bubble to hear it.
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isStreaming) return;

    setInput('');
    addMessage('user', text);

    // Build context-aware messages
    const systemPrompt = buildSystemPrompt({
      sarcasmLevel,
      nativeLanguage,
      goal,
      streak,
      level: levelInfo.name,
      xp,
    });

    let activityData = {};
    switch (currentActivity) {
      case 'vocab': activityData = todaysWord || {}; break;
      case 'twister': activityData = todaysTwister || {}; break;
      case 'challenge': activityData = todaysChallenge || {}; break;
      case 'audit': activityData = { words: auditWords }; break;
      default: break;
    }

    const activityPrompt = buildActivityPrompt(currentActivity, activityData);
    const fullSystemPrompt = systemPrompt + '\n\n' + activityPrompt;

    // Build message history for AI
    const aiMessages = chatHistory
      .filter((m) => m.content !== '...')
      .map((m) => ({
        role: m.role === 'lingo' ? 'assistant' : 'user',
        content: m.content,
      }))
      .concat([{ role: 'user', content: text }]);

    setStreaming(true);
    addMessage('lingo', '...');

    const response = await sendMessage(
      aiMessages,
      fullSystemPrompt,
      (partial) => updateLastLingoMessage(partial)
    );

    updateLastLingoMessage(response);
    setStreaming(false);
    if (isVoiceEnabled) {
      speak(response);
    }

    // Award XP for participation
    const xpAmount = currentActivity === 'free' ? 5 : currentActivity === 'audit' ? 20 : XP_REWARDS.HARD_ATTEMPT;
    awardXP(xpAmount, `${currentActivity || 'free'} practice`);
    addSessionXP(xpAmount);
  };

  const getActivityLabel = () => {
    switch (currentActivity) {
      case 'vocab': return `📖 Vocabulary: ${todaysWord?.word || ''}`;
      case 'twister': return '🌀 Tongue Twister';
      case 'challenge': return `🗣️ ${todaysChallenge?.name || 'Challenge'}`;
      case 'language': return '🌍 Language Practice';
      case 'audit': return '🚨 Progress Audit';
      default: return '💬 Free Practice';
    }
  };

  if (reportStats) {
    return <SessionReport stats={reportStats} initialBadges={initialBadges} onClose={onBack} />;
  }

  return (
    <div className="app-container" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Session Header */}
      <div
        className="header"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button className="btn btn-ghost btn-icon" onClick={onBack} title="Discard & Go Back">
            <ArrowLeft size={18} />
          </button>
          <div>
            <div style={{ fontSize: 'var(--text-sm)', fontWeight: '600' }}>{getActivityLabel()}</div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              Session XP: {sessionXP}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button 
            className="btn btn-ghost btn-icon"
            onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
            title={isVoiceEnabled ? "Mute LINGO voice" : "Unmute LINGO voice"}
            style={{ color: isVoiceEnabled ? 'var(--accent-gold)' : 'var(--text-muted)' }}
          >
            {isVoiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={handleEndSession} style={{ color: 'var(--accent-red)' }}>
            End Session
          </button>
        </div>
      </div>

      {/* Chat Area */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '80px 16px 16px',
          maxWidth: 'var(--max-width)',
          margin: '0 auto',
          width: '100%',
        }}
      >
        <div className="chat-container">
          {chatHistory.map((msg, i) => (
            <div 
              key={i} 
              className={`chat-bubble ${msg.role}`}
              style={{ 
                position: 'relative',
                paddingRight: msg.role === 'lingo' && msg.content !== '...' ? '36px' : 'var(--space-5)'
              }}
            >
              {msg.content === '...' ? (
                <div className="typing-indicator">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              ) : (
                <>
                  <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                  {msg.role === 'lingo' && (
                    <button 
                      onClick={() => speak(msg.content)}
                      className="btn btn-ghost btn-icon btn-sm"
                      style={{ 
                        position: 'absolute', 
                        right: '8px', 
                        bottom: '8px', 
                        padding: '4px',
                        opacity: 0.5,
                        color: 'var(--text-secondary)',
                        background: 'rgba(0,0,0,0.15)',
                        borderRadius: 'var(--radius-sm)',
                      }}
                      title="Listen"
                    >
                      <Volume2 size={12} />
                    </button>
                  )}
                </>
              )}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div
        style={{
          maxWidth: 'var(--max-width)',
          margin: '0 auto',
          width: '100%',
        }}
      >
        <div className="chat-input-container" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            className={`btn btn-icon ${isListening ? 'btn-primary animate-pulse' : 'btn-secondary'}`}
            onClick={toggleListening}
            disabled={isStreaming}
            style={{ 
              borderRadius: 'var(--radius-full)', 
              padding: '10px',
              background: isListening ? 'var(--accent-red)' : 'var(--bg-tertiary)',
              borderColor: isListening ? 'var(--accent-red)' : 'var(--border-strong)',
              boxShadow: isListening ? 'var(--shadow-glow-red)' : 'none',
              color: isListening ? 'white' : 'var(--text-secondary)'
            }}
            title={isListening ? "Listening... Click to stop" : "Speak into microphone"}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          <input
            ref={inputRef}
            type="text"
            className="chat-input"
            placeholder={
              isListening
                ? 'Listening... Speak now...'
                : currentActivity === 'vocab'
                ? 'Type or speak your sentence using today\'s word...'
                : currentActivity === 'twister'
                ? 'Tell LINGO how your attempt went...'
                : currentActivity === 'audit'
                ? 'Write your paragraph using the 3 words...'
                : 'Talk to LINGO...'
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isStreaming || isListening}
          />
          <button
            className="btn btn-primary btn-icon"
            onClick={handleSend}
            disabled={!input.trim() || isStreaming || isListening}
            style={{ borderRadius: 'var(--radius-full)', padding: '10px' }}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
