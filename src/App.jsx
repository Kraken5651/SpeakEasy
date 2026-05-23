import { useState, useCallback } from 'react';
import useUserStore from './stores/useUserStore';
import useSessionStore from './stores/useSessionStore';
import Onboarding from './features/onboarding/Onboarding';
import Dashboard from './features/dashboard/Dashboard';
import Session from './features/session/Session';
import Progress from './features/progress/Progress';
import SettingsPage from './features/settings/Settings';
import Header from './components/Header';
import ToastContainer from './components/ToastContainer';
import BadgeCelebration from './components/BadgeCelebration';

export default function App() {
  const isOnboarded = useUserStore((s) => s.isOnboarded);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const { isActive, startSession, resetSession } = useSessionStore();

  const handleStartSession = useCallback((activity) => {
    startSession(activity);
    setCurrentPage('session');
  }, [startSession]);

  const handleEndSession = useCallback(() => {
    resetSession();
    setCurrentPage('dashboard');
  }, [resetSession]);

  // Show onboarding if not completed
  if (!isOnboarded) {
    return <Onboarding />;
  }

  // Active session — full screen chat
  if (currentPage === 'session' && isActive) {
    return (
      <>
        <ToastContainer />
        <BadgeCelebration />
        <Session onBack={handleEndSession} />
      </>
    );
  }

  return (
    <div className="app-container mobile-layout">
      {currentPage !== 'session' && <Header currentPage={currentPage} onNavigate={setCurrentPage} />}
      <ToastContainer />
      <BadgeCelebration />

      <div className="scroll-content" style={{ paddingBottom: '80px' }}>
        {currentPage === 'dashboard' && (
          <Dashboard onStartSession={handleStartSession} />
        )}
        {currentPage === 'progress' && <Progress />}
        {currentPage === 'settings' && <SettingsPage />}
      </div>
    </div>
  );
}
