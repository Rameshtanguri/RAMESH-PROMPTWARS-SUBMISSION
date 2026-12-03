import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < retries) {
        await new Promise((r) => setTimeout(r, 400 * (i + 1)));
      }
    }
  }
  throw lastError;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 503, message: 'AI Mentor requires GEMINI_API_KEY in Settings > Secrets.' };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return { status: 429, message: 'AI Mentor rate limit reached. Please wait a moment and try again.' };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return { status: 403, message: 'Gemini API key check failed. Verify your key in Settings > Secrets.' };
  }
  return { status: 500, message: raw || 'Unable to reach AI Mentor right now.' };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 1. AI Career Mentor Chat
  app.post('/api/mentor/chat', async (req, res) => {
    try {
      const { message, history = [], studentContext = {}, topic = 'general' } = req.body ?? {};
      if (!message || typeof message !== 'string' || message.trim().length === 0) {
        res.status(400).json({ error: 'Please enter a message for your AI Career Mentor.' });
        return;
      }

      const ai = getGeminiClient();
      const systemInstruction = [
        'You are the CareerOS AI Career Mentor — a supportive, sharp, practical Gen-Z mentor helping college students build discipline, master tech & communication skills, and land internships or placements.',
        'Tone: encouraging, grounded, modern, action-first, never preachy or shaming. Keep responses clear, structured with concise bullet points when giving roadmaps or resume feedback, and end with one immediate 15-minute next action.',
        `Active Topic Focus: ${String(topic)}.`,
        `Student Context: Name=${studentContext.displayName || 'Student'}, Major=${studentContext.major || 'Computer Science'}, TargetRole=${studentContext.targetRole || 'Software Engineer'}, Interests=${(studentContext.careerInterests || []).join(', ') || 'Full-stack, AI'}, CurrentSkills=${(studentContext.skills || []).join(', ') || 'Foundations'}, Streak=${studentContext.streak ?? 0} days, Punctuality=${studentContext.punctualityScore ?? 85}%, Level=${studentContext.level ?? 1}.`,
      ].join('\n');

      const formattedHistory = Array.isArray(history)
        ? history.slice(-10).map((m: { role?: string; content?: string }) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: String(m.content || '').slice(0, 3000) }],
          }))
        : [];

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: [
            ...formattedHistory,
            { role: 'user', parts: [{ text: message.trim().slice(0, 4000) }] },
          ],
          config: {
            systemInstruction,
          },
        })
      );

      res.json({
        reply: response.text || 'I hear you. Let us break your next step into a 25-minute focused sprint right now.',
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 2. AI Career Roadmap & Project Blueprint Generator
  app.post('/api/mentor/blueprint', async (req, res) => {
    try {
      const { targetRole, skillLevel = 'intermediate', interests = [], currentSkills = [] } = req.body ?? {};
      const ai = getGeminiClient();

      const prompt = `Create a personalized career execution blueprint for a Gen-Z student aiming for "${targetRole || 'Software Engineer'}" at "${skillLevel}" level. Interests: ${(interests as string[]).join(', ') || 'AI, Web Dev'}. Current skills: ${(currentSkills as string[]).join(', ') || 'Basic programming'}. Provide 3 recommended career paths, 4 priority skills to learn in order, 3 portfolio projects matched to their skill level, 3 resume bullet upgrades, and 3 interview prep focus topics.`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction: 'Return crisp, realistic, student-friendly internship & placement recommendations.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                careerPaths: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      fitReason: { type: Type.STRING },
                      salaryOrDemandNote: { type: Type.STRING },
                    },
                  },
                },
                skillRoadmap: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      skill: { type: Type.STRING },
                      weekTarget: { type: Type.STRING },
                      outcome: { type: Type.STRING },
                    },
                  },
                },
                projectIdeas: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      stack: { type: Type.STRING },
                      impact: { type: Type.STRING },
                    },
                  },
                },
                resumeTips: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                interviewFocus: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 3. AI Motivation Engine
  app.post('/api/motivation/daily', async (req, res) => {
    try {
      const { displayName, streak = 0, punctualityScore = 85, completedToday = 0, totalToday = 0, studyMinutesToday = 0, missedTasks = 0 } = req.body ?? {};
      const ai = getGeminiClient();

      const prompt = `Student ${displayName || 'there'} has a ${streak}-day streak, ${punctualityScore}% punctuality score, completed ${completedToday}/${totalToday} tasks today, studied ${studyMinutesToday} minutes today, and has ${missedTasks} overdue/missed tasks. Generate:
1. A punchy personalized encouragement note (max 2 sentences, never shaming if tasks were missed — encourage restarting with dignity).
2. A concrete 15-minute comeback or momentum action for right now.
3. A short weekly outlook insight.`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction: 'You are the CareerOS Motivation Engine. Speak directly, warmly, and practically to Gen-Z students.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                encouragement: { type: Type.STRING },
                nextAction: { type: Type.STRING },
                weeklyOutlook: { type: Type.STRING },
              },
            },
          },
        })
      );

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
