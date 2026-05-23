// AI service — communicates with the backend proxy for Gemini API
// In development mode, falls back to mock responses if no backend is running
import useGameStore from '../stores/useGameStore';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export async function sendMessage(messages, systemPrompt, onChunk) {
  try {
    const response = await fetch(`${API_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, systemPrompt }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    // Handle streaming response
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullText = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') break;
          try {
            const parsed = JSON.parse(data);
            if (parsed.text) {
              fullText += parsed.text;
              onChunk?.(fullText);
            }
          } catch {
            // Non-JSON data line, skip
          }
        }
      }
    }

    return fullText;
  } catch (error) {
    console.warn('AI API unavailable, using mock response:', error.message);
    const state = useGameStore.getState();
    useGameStore.setState({
      toasts: [...state.toasts, {
        id: Date.now(),
        type: 'error',
        title: 'Offline Mode',
        message: 'Coaching in offline mode',
        duration: 4000
      }]
    });
    return getMockResponse(messages);
  }
}

// Mock response system for when the API is unavailable
function getMockResponse(messages) {
  const lastMessage = messages[messages.length - 1]?.content || '';
  const lower = lastMessage.toLowerCase();

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('start')) {
    return `Welcome to the gauntlet! 🔥 I'm LINGO, your brutally honest speaking coach.

Let's see what we're working with today. You've got a **Word of the Day** waiting to be conquered, a **Tongue Twister** that wants to tie your tongue in knots, and a **Speaking Challenge** that'll push you out of your comfort zone.

Pick your poison — or should I say, pick your *practice*? 😏

What would you like to start with?`;
  }

  if (lower.includes('twister') || lower.includes('tongue')) {
    return `Ah, brave choice going for the tongue twister! 🌀

Let me hear your attempt. Just type out how you think you did — did you stumble? Did you nail it? Be honest, because I *will* know if you're lying.

Remember: **3 attempts minimum.** The first one is always a disaster. That's normal. The magic happens on attempt 2 and 3.

Go ahead, I'm listening... metaphorically. 👂`;
  }

  if (lower.includes('word') || lower.includes('sentence') || lower.includes('vocabulary')) {
    return `Let's see that sentence! Use today's word naturally — don't just shove it in there like a square peg in a round hole.

I'm looking for:
✅ Correct meaning and context
✅ Natural sentence structure  
✅ Bonus points for creativity

Show me what you've got! ✍️`;
  }

  if (lower.includes('challenge')) {
    return `Love the energy! 💪 

Here's the deal with today's challenge: it's designed to push you just past comfortable. That's where growth lives.

Follow the instructions step by step. When you're done, report back to me with:
1. How it felt
2. What was hardest
3. What surprised you

Don't rush it. Quality over speed, always. Now go! 🚀`;
  }

  // Default response
  return `Good effort! Here's what I noticed:

Your pronunciation is getting better — I can tell you've been practicing. But there's still room to sharpen up. The key sounds to focus on are the ones that feel most uncomfortable in your mouth. That discomfort? That's growth.

Here's your next move:
1. 🔁 Repeat the trouble sounds 5 times slowly
2. 🪞 Watch your mouth in a mirror while you do it
3. 🏎️ Gradually speed up only when the slow version is perfect

Keep going — you're building something here. Don't let one tough session convince you otherwise. 💪

What would you like to work on next?`;
}

export default { sendMessage };
