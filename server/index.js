import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Setup paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env from root directory
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 3001;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', model: GEMINI_MODEL, keyConfigured: !!GEMINI_API_KEY });
});

// Chat completion proxy with SSE streaming
app.post('/api/chat', async (req, res) => {
  const { messages, systemPrompt } = req.body;

  if (!GEMINI_API_KEY) {
    console.error('GEMINI_API_KEY is not configured in .env');
    return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid messages array.' });
  }

  // Format messages for Gemini api: role must be 'user' or 'model'
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  // Build the request body
  const requestBody = {
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 1500,
    },
  };

  if (systemPrompt) {
    requestBody.systemInstruction = {
      parts: [{ text: systemPrompt }],
    };
  }

  // Set up SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent?key=${GEMINI_API_KEY}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API returned ${response.status}: ${errText}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      
      // Gemini stream returns JSON objects that might be chunks of a larger JSON array.
      // E.g., it can look like:
      // [
      //   { "candidates": [...] }
      //   ,
      //   { "candidates": [...] }
      // ]
      // Let's extract candidate parts text robustly.
      
      // Try to extract JSON objects.
      // Since it's a stream, we can look for complete JSON structures or search for text fields.
      // A safe way is to parse the chunks of array as they arrive.
      // Gemini's stream response is usually a single JSON array or a set of objects.
      // Let's parse objects by splitting on brackets and commas, or by matching brackets.
      // Let's write a robust text extraction parser:
      
      let match;
      // We search for `"text": "..."` in the buffer, but to handle escapes properly,
      // let's parse actual JSON chunks.
      // Gemini stream format is:
      // [
      //   {
      //     "candidates": [
      //       {
      //         "content": {
      //           "parts": [
      //             {
      //               "text": "..."
      //             }
      //           ]
      //         }
      //       }
      //     ]
      //   }
      // ]
      
      // Let's find complete JSON structures.
      // Since the stream starts with '[' and objects are separated by ',',
      // we can clean up the buffer to parse individual candidate objects.
      let cleanBuffer = buffer.trim();
      if (cleanBuffer.startsWith('[')) {
        cleanBuffer = cleanBuffer.slice(1);
      }
      if (cleanBuffer.startsWith(',')) {
        cleanBuffer = cleanBuffer.slice(1);
      }
      
      // We can try to parse the buffer as a series of JSON objects.
      // Find matching braces:
      let braceCount = 0;
      let inString = false;
      let startIdx = 0;
      
      for (let i = 0; i < cleanBuffer.length; i++) {
        const char = cleanBuffer[i];
        if (char === '"' && cleanBuffer[i - 1] !== '\\') {
          inString = !inString;
        }
        if (!inString) {
          if (char === '{') {
            if (braceCount === 0) startIdx = i;
            braceCount++;
          } else if (char === '}') {
            braceCount--;
            if (braceCount === 0) {
              const objStr = cleanBuffer.slice(startIdx, i + 1);
              try {
                const chunkObj = JSON.parse(objStr);
                const text = chunkObj.candidates?.[0]?.content?.parts?.[0]?.text;
                if (text) {
                  res.write(`data: ${JSON.stringify({ text })}\n\n`);
                }
              } catch (e) {
                // Parsing failed, might be incomplete or bad syntax
              }
              // Advance buffer pointer
              buffer = cleanBuffer.slice(i + 1);
            }
          }
        }
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    console.error('Error in proxy stream:', error);
    res.write(`data: ${JSON.stringify({ error: error.message || 'Stream error' })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
});

// Non-streaming chat completion — for one-shot analysis calls (e.g., session feedback)
app.post('/api/chat-sync', async (req, res) => {
  const { messages, systemPrompt } = req.body;

  if (!GEMINI_API_KEY) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
  }

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid messages array.' });
  }

  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const requestBody = {
    contents,
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 2000,
    },
  };

  if (systemPrompt) {
    requestBody.systemInstruction = {
      parts: [{ text: systemPrompt }],
    };
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API returned ${response.status}: ${errText}`);
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    res.json({ text });
  } catch (error) {
    console.error('Sync chat error:', error);
    res.status(500).json({ error: error.message || 'Chat sync error' });
  }
});

function cleanTextForSpeech(text) {
  return text
    // 1. Remove phonetic spellings enclosed in slashes, e.g., /ləˈkweɪ.ʃəs/ or /loo·kwei·ʃəs/
    .replace(/\/[^/\s]+\//g, '')
    // 2. Remove markdown formatting
    .replace(/\*+/g, '') // bold/italic asterisks
    .replace(/#+/g, '')  // headers
    .replace(/[`_~]/g, '') // code backticks, underscores, strikethroughs
    // 3. Remove bracketed translations/pronunciations
    .replace(/\[[^\]]+\]/g, '')
    .replace(/\([^)]+\)/g, '')
    // 4. Remove emojis and special Unicode symbols
    .replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, '')
    // 5. Clean up extra spaces and dangling punctuation
    .replace(/\s+/g, ' ')
    .replace(/\s+\./g, '.')
    .replace(/\s+,/g, ',')
    .replace(/\s+\?/g, '?')
    .replace(/\s+\!/g, '!')
    .trim();
}

// POST /api/tts
app.post('/api/tts', async (req, res) => {
  const { text: rawText } = req.body;

  if (!rawText) {
    return res.status(400).json({ error: 'Text parameter is required.' });
  }

  const text = cleanTextForSpeech(rawText);
  if (!text) {
    // If text was only emojis or slashes, fall back to simple check
    return res.status(400).json({ error: 'Cleaned text is empty.' });
  }

  // 1. Try OpenAI TTS if API key is present
  if (process.env.OPENAI_API_KEY) {
    try {
      const response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'tts-1',
          input: text,
          voice: 'nova', // clear female voice
        }),
      });

      if (response.ok) {
        res.setHeader('Content-Type', 'audio/mpeg');
        const buffer = await response.arrayBuffer();
        return res.send(Buffer.from(buffer));
      } else {
        const errText = await response.text();
        console.warn(`OpenAI TTS returned ${response.status}: ${errText}`);
      }
    } catch (e) {
      console.error('OpenAI TTS error, falling back:', e);
    }
  }

  // 2. Try ElevenLabs TTS if xi-api-key is present
  if (process.env.ELEVENLABS_API_KEY) {
    try {
      const voiceId = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM'; // Rachel voice
      const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: 'POST',
        headers: {
          'xi-api-key': process.env.ELEVENLABS_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
      });

      if (response.ok) {
        res.setHeader('Content-Type', 'audio/mpeg');
        const buffer = await response.arrayBuffer();
        return res.send(Buffer.from(buffer));
      } else {
        const errText = await response.text();
        console.warn(`ElevenLabs TTS returned ${response.status}: ${errText}`);
      }
    } catch (e) {
      console.error('ElevenLabs TTS error, falling back:', e);
    }
  }

  // 3. Fallback: Google Translate TTS proxy (100% free high-quality online female voice)
  try {
    // Split text into chunks of max 180 chars to avoid Google Translate TTS 200 char limit
    const chunks = [];
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    let currentChunk = '';
    
    for (const sentence of sentences) {
      if ((currentChunk + sentence).length < 180) {
        currentChunk += sentence;
      } else {
        if (currentChunk) chunks.push(currentChunk.trim());
        currentChunk = sentence;
      }
    }
    if (currentChunk) chunks.push(currentChunk.trim());

    // Fetch and concat all audio chunks
    const buffers = [];
    for (const chunk of chunks) {
      const chunkText = encodeURIComponent(chunk);
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=en&client=tw-ob&q=${chunkText}`;
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        },
      });
      if (response.ok) {
        const arrayBuffer = await response.arrayBuffer();
        buffers.push(Buffer.from(arrayBuffer));
      }
    }

    if (buffers.length > 0) {
      res.setHeader('Content-Type', 'audio/mpeg');
      return res.send(Buffer.concat(buffers));
    }
  } catch (e) {
    console.error('Google Translate TTS fallback error:', e);
  }

  res.status(500).json({ error: 'No TTS service succeeded' });
});

app.listen(PORT, () => {
  console.log(`SpeakEasy proxy server running on http://localhost:${PORT}`);
});
