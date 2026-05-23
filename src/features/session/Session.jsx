import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, ArrowLeft, X, Zap, Volume2, VolumeX, Mic, MicOff } from 'lucide-react';
import useSessionStore from '../../stores/useSessionStore';
import useGameStore from '../../stores/useGameStore';
import useUserStore from '../../stores/useUserStore';
import useContentStore from '../../stores/useContentStore';
import { VOCABULARY } from '../../data/vocabulary';
import { sendMessage } from '../../services/ai';
import { buildSystemPrompt, buildActivityPrompt } from '../../services/prompts';
import { XP_REWARDS, getLevelFromXP } from '../../utils/levels';
import { detectFillers, mergeFillerCounts, formatFillerSummary } from '../../utils/fillerDetector';
import { scorePronunciation, buildPronunciationContext } from '../../utils/pronunciationScorer';
import { getTopWeakSpots, mergeWeakSpots } from '../../utils/weakSpotTracker';
import { analyzeSession } from '../../services/feedbackAnalyzer';
import FillerHUD from '../../components/FillerHUD';
import PronunciationRing from '../../components/PronunciationRing';
import SessionReport from './SessionReport';
import { speakText } from '../../utils/ttsHelper';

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

  // Filler word state
  const [liveFillerCounts, setLiveFillerCounts] = useState({});
  const [liveTotalFillers, setLiveTotalFillers] = useState(0);
  const sessionFillerCountsRef = useRef({});
  const sessionTotalWordsRef = useRef(0);

  // Pronunciation scoring state
  const [lastPronunciationScore, setLastPronunciationScore] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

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

  // Initialize Speech Recognition with interim results for filler detection
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;

      rec.onstart = () => {
        setIsListening(true);
        setLiveFillerCounts({});
        setLiveTotalFillers(0);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalTranscript += result[0].transcript;
          } else {
            interimTranscript += result[0].transcript;
          }
        }

        // Detect fillers on interim results (live updates)
        const combinedText = finalTranscript + ' ' + interimTranscript;
        if (combinedText.trim()) {
          const fillerResult = detectFillers(combinedText);
          setLiveFillerCounts(fillerResult.counts);
          setLiveTotalFillers(fillerResult.total);
        }

        // On final result, append to input and accumulate session filler counts
        if (finalTranscript) {
          setInput((prev) => {
            const spacing = prev.trim() ? ' ' : '';
            return prev + spacing + finalTranscript;
          });

          // Accumulate session-level filler counts
          const finalFillers = detectFillers(finalTranscript);
          sessionFillerCountsRef.current = mergeFillerCounts(
            sessionFillerCountsRef.current,
            finalFillers.counts
          );
          const wordCount = finalTranscript.trim().split(/\s+/).filter(Boolean).length;
          sessionTotalWordsRef.current += wordCount;
        }
      };

      rec.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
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
        activeAudioRef.current = null;
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch(e) {}
      }
    };
  }, []); // empty deps — runs cleanup ONCE on unmount only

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

    const doSpeak = () => {
      setTimeout(() => {
        const cleanText = text
          .replace(/\/[^/\s]+\//g, '') 
          .replace(/\*+/g, '') 
          .replace(/#+/g, '') 
          .replace(/[`_~]/g, '') 
          .replace(/\[[^\]]+\]/g, '') 
          .replace(/\([^)]+\)/g, '') 
          .replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, '') 
          .replace(/\s+/g, ' ')
          .replace(/\s+\./g, '.')
          .replace(/\s+,/g, ',')
          .replace(/\s+\?/g, '?')
          .replace(/\s+\!/g, '!')
          .trim();
          
        const utterance = new SpeechSynthesisUtterance(cleanText);
        const voices = window.speechSynthesis.getVoices();
        let selectedVoice = null;

        // Priority 1: Google natural voices (best quality on Chrome)
        const googlePriority = [
          'Google UK English Female',
          'Google US English',
          'Google UK English Male',
        ];
        for (const name of googlePriority) {
          selectedVoice = voices.find(v => v.name === name);
          if (selectedVoice) break;
        }

        // Priority 2: Microsoft Online Natural voices (best on Edge/Windows)
        if (!selectedVoice) {
          selectedVoice = voices.find(v => 
            v.name.includes('Online (Natural)') && v.lang.startsWith('en')
          );
        }

        // Priority 3: Named quality voices
        if (!selectedVoice) {
          const namedVoices = ['Samantha', 'Karen', 'Aria', 'Jenny', 'Sonia', 
                               'Zira', 'Hazel', 'Libby'];
          for (const name of namedVoices) {
            selectedVoice = voices.find(v => v.name.includes(name) 
                                          && v.lang.startsWith('en'));
            if (selectedVoice) break;
          }
        }

        // Priority 4: Any English female voice
        if (!selectedVoice) {
          selectedVoice = voices.find(v => 
            v.lang.startsWith('en') && 
            (v.name.toLowerCase().includes('female') || 
             v.name.toLowerCase().includes('woman'))
          );
        }

        // Priority 5: Any English voice
        if (!selectedVoice) {
          selectedVoice = voices.find(v => v.lang.startsWith('en'));
        }

        // Apply settings
        utterance.rate = 0.92;
        utterance.pitch = 1.05;
        utterance.volume = 1.0;
        if (selectedVoice) utterance.voice = selectedVoice;
        
        window.speechSynthesis.speak(utterance);
      }, 250);
    };

    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        doSpeak();
      };
    } else {
      doSpeak();
    }
  };

  const speak = async (text) => {
    if (!text || !isVoiceEnabled) return;

    // Cancel any ongoing speech first
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }

    // Always use browser SpeechSynthesis — it works without user
    // gesture on most browsers unlike Audio() which requires it.
    // Backend TTS via Audio() only works after first user tap.
    const hadUserInteraction = useSessionStore.getState()
      .chatHistory.filter(m => m.role === 'user').length > 0;

    if (hadUserInteraction) {
      // Safe to try backend TTS after user has interacted
      try {
        const API_URL = import.meta.env.VITE_API_URL 
          || 'http://localhost:3001';
        const response = await fetch(`${API_URL}/api/tts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        });
        if (!response.ok) throw new Error('TTS failed');
        const blob = await response.blob();
        const audioUrl = URL.createObjectURL(blob);
        const audio = new Audio(audioUrl);
        activeAudioRef.current = audio;
        await audio.play();
        return;
      } catch (e) {
        // Fall through to browser TTS
      }
    }

    // Welcome message and pre-interaction: use SpeechSynthesis
    // which does NOT require a prior user gesture
    fallbackSpeak(text);
  };

  const [auditWords] = useState(() => {
    if (useSessionStore.getState().currentActivity === 'audit') {
      const shuffled = [...VOCABULARY].sort(() => 0.5 - Math.random());
      return shuffled.slice(0, 3).map((w) => w.word);
    }
    return [];
  });

  const handleEndSession = async () => {
    // Stop listening if active
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }

    // Finalize filler stats
    const totalFillers = Object.values(sessionFillerCountsRef.current).reduce((a, b) => a + b, 0);
    const fillerRate = sessionTotalWordsRef.current > 0 ? totalFillers / sessionTotalWordsRef.current : 0;
    const finalFillerStats = {
      counts: sessionFillerCountsRef.current,
      total: totalFillers,
      rate: fillerRate,
    };
    useSessionStore.getState().updateFillerStats(finalFillerStats);

    const stats = useSessionStore.getState().endSession();

    // Complete session in game store history
    useGameStore.getState().completeSession({
      duration: stats.duration,
      xpEarned: stats.xpEarned,
      activitiesCompleted: stats.activitiesCompleted,
    });
    if (useSessionStore.getState().currentActivity === 'audit') {
      useGameStore.getState().completeAudit();
    }

    // Run end-of-session analysis (async, non-blocking for the report display)
    setIsAnalyzing(true);
    let feedbackAnalysis = null;
    try {
      const fillerSummary = formatFillerSummary(finalFillerStats);
      feedbackAnalysis = await analyzeSession(stats.messageLog, fillerSummary);

      // Save weak spots from analysis
      if (feedbackAnalysis) {
        const currentProfile = useGameStore.getState().weakSpotProfile;
        const updatedProfile = mergeWeakSpots(currentProfile, feedbackAnalysis);
        useGameStore.getState().updateWeakSpots(updatedProfile);
      }
    } catch (e) {
      console.warn('Session analysis failed:', e);
    }
    setIsAnalyzing(false);

    setReportStats({
      ...stats,
      feedbackAnalysis,
    });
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
    addToMessageLog,
    addPronunciationScore,
  } = useSessionStore();

  const { sarcasmLevel, nativeLanguage, goal, name } = useUserStore();
  const { xp, streak, awardXP, weakSpotProfile } = useGameStore();
  const { todaysWord, todaysTwister, todaysChallenge } = useContentStore();
  const levelInfo = getLevelFromXP(xp);

  // Get weak spots for prompt injection
  const topWeakSpots = getTopWeakSpots(weakSpotProfile, 3);

  const initializedRef = useRef(false);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // Send welcome message on mount
  useEffect(() => {
    if (chatHistory.length === 0 && !initializedRef.current) {
      initializedRef.current = true;
      sendWelcomeMessage();
    }
    inputRef.current?.focus();
  }, []);

  const getSystemPromptConfig = useCallback(() => {
    const fillerSummary = formatFillerSummary(useSessionStore.getState().fillerStats);
    return {
      sarcasmLevel,
      nativeLanguage,
      goal,
      streak,
      level: levelInfo.name,
      xp,
      fillerSummary: fillerSummary || undefined,
      weakSpots: topWeakSpots.length > 0 ? topWeakSpots : undefined,
    };
  }, [sarcasmLevel, nativeLanguage, goal, streak, levelInfo.name, xp, topWeakSpots]);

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

    const systemPrompt = buildSystemPrompt(getSystemPromptConfig());

    setStreaming(true);
    addMessage('lingo', '...');

    const response = await sendMessage(
      [{ role: 'user', content: welcomeContext }],
      systemPrompt,
      (partial) => updateLastLingoMessage(partial)
    );

    const finalResponse = response || "Oops, my brain is offline! It looks like your Gemini API quota is exceeded or invalid. Please check the backend console.";
    updateLastLingoMessage(finalResponse);
    setStreaming(false);
    addToMessageLog('lingo', finalResponse);
    setTimeout(() => {
      if (isVoiceEnabled) {
        fallbackSpeak(finalResponse);
      }
    }, 500);
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isStreaming) return;

    // Stop mic if active
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
    }

    setInput('');
    addMessage('user', text);
    addToMessageLog('user', text);

    // Check for pronunciation scoring (twister/vocab activities)
    let pronunciationContext = '';
    if (currentActivity === 'twister' && todaysTwister) {
      const scoreResult = scorePronunciation(todaysTwister.text, text);
      if (scoreResult.score > 0) {
        addPronunciationScore({ expected: todaysTwister.text, heard: text, ...scoreResult });
        setLastPronunciationScore(scoreResult);
        pronunciationContext = buildPronunciationContext(todaysTwister.text, text, scoreResult);
        // Clear score display after 8 seconds
        setTimeout(() => setLastPronunciationScore(null), 8000);
      }
    } else if (currentActivity === 'vocab' && todaysWord) {
      // For vocab, only score if the user's text contains the target word
      const hasWord = text.toLowerCase().includes(todaysWord.word.toLowerCase());
      if (hasWord) {
        const scoreResult = scorePronunciation(todaysWord.word, text);
        // For vocab, we mainly care about word usage, not full pronunciation scoring
      }
    }

    // Build context-aware messages
    const systemPrompt = buildSystemPrompt(getSystemPromptConfig());

    let activityData = {};
    switch (currentActivity) {
      case 'vocab': activityData = todaysWord || {}; break;
      case 'twister': activityData = { ...(todaysTwister || {}), pronunciationContext }; break;
      case 'challenge': activityData = todaysChallenge || {}; break;
      case 'audit': activityData = { words: auditWords }; break;
      default: break;
    }

    const activityPrompt = buildActivityPrompt(currentActivity, activityData);
    const fullSystemPrompt = systemPrompt + '\n\n' + activityPrompt;

    // Build message history for AI
    const aiMessages = chatHistory
      ?.filter((m) => m.content !== '...')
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

    const finalResponse = response || "Oops, my brain is offline! It looks like your Gemini API quota is exceeded or invalid. Please check the backend console.";
    updateLastLingoMessage(finalResponse);
    setStreaming(false);
    addToMessageLog('lingo', finalResponse);
    if (isVoiceEnabled) {
      speak(finalResponse);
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

  if (isAnalyzing) {
    return (
      <div className="main-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <div className="card-glass" style={{ textAlign: 'center', padding: 'var(--space-8)', maxWidth: '400px' }}>
          <div className="typing-indicator" style={{ justifyContent: 'center', marginBottom: 'var(--space-4)' }}>
            <div className="typing-dot" />
            <div className="typing-dot" />
            <div className="typing-dot" />
          </div>
          <h3 style={{ marginBottom: 'var(--space-2)' }}>LINGO is analyzing your session...</h3>
          <p className="text-sm text-muted">Preparing your brutally honest feedback report</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container session-fullscreen animate-slide-up" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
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
          padding: '16px 16px 16px',
          maxWidth: 'var(--max-width)',
          margin: '56px auto 0',
          width: '100%',
        }}
      >
        <div className="chat-container">
          {chatHistory?.map((msg, i) => (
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

          {/* Inline pronunciation score display */}
          {lastPronunciationScore && (
            <div className="score-message" style={{ animation: 'fadeSlideIn 300ms ease' }}>
              <PronunciationRing score={lastPronunciationScore.score} size={100} label="Your accuracy" />
              {lastPronunciationScore.missedWords.length > 0 && (
                <div style={{ marginTop: 'var(--space-3)' }}>
                  <div className="text-xs text-muted" style={{ marginBottom: 'var(--space-1)' }}>Missed words:</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {lastPronunciationScore.missedWords.slice(0, 8).map((word, i) => (
                      <span key={i} className="missed-word-chip">{word}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Filler Word HUD */}
      <FillerHUD
        isVisible={isListening}
        fillerCounts={liveFillerCounts}
        totalFillers={liveTotalFillers}
      />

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
            className={`btn btn-icon mic-button-large ${isListening ? 'animate-pulse listening' : ''}`}
            onClick={toggleListening}
            disabled={isStreaming}
            title={isListening ? "Listening... Click to stop" : "Speak into microphone"}
          >
            {isListening ? <MicOff size={32} /> : <Mic size={32} />}
          </button>
          <textarea
            ref={inputRef}
            className="chat-input auto-grow"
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
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            disabled={isStreaming || isListening}
            rows={1}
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
