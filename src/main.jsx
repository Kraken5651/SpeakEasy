import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Add global haptic feedback for buttons and interactive cards
document.addEventListener('click', (e) => {
  const target = e.target.closest('button, .btn, .card, .option-card, .bottom-nav-item, .lang-card');
  if (target && navigator.vibrate) {
    // 8ms vibration for a subtle haptic tap
    navigator.vibrate(8);
  }
});
