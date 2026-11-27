import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Add it in Settings > Secrets.');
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

function mapAiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  console.error('[WebFolio AI Error]', raw);
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return { status: 400, message: raw };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return { status: 403, message: 'Gemini API key is invalid or unauthorized. Please check Settings > Secrets.' };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return { status: 429, message: 'AI quota exceeded temporarily. Please check your API key quota in Settings > Secrets or try again shortly.' };
  }
  return { status: 500, message: raw || 'AI processing failed. Please try again.' };
}

function safeParseModelJson<T>(raw: string | undefined): T {
  const cleaned = (raw ?? '{}')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned || '{}') as T;
}

async function generateWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0]
) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = msg.includes('429') || msg.includes('503') || msg.includes('RESOURCE_EXHAUSTED');
      if (!isTransient || attempt === 1) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/ai/parse-resume', async (req, res) => {
    try {
      const { rawText } = req.body as { rawText?: unknown };
      if (typeof rawText !== 'string' || rawText.trim().length < 20) {
        res.status(400).json({ error: 'Please provide at least a short bio, resume, or project notes (20+ characters).' });
        return;
      }
      if (rawText.length > 35000) {
        res.status(400).json({ error: 'Input text is too long. Please keep it under 35,000 characters.' });
        return;
      }

      const ai = getAiClient();
      const response = await generateWithRetry(ai, {
        model: 'gemini-4-hydrogen',
        contents: `Extract and structure a professional web portfolio draft from the following resume, bio, or project notes. Preserve real facts, projects, metrics, roles, tools, and links without inventing fake employers or exaggerated stats. If a narrative section like challenge/process/outcome is sparse, synthesize clear, honest professional framing directly grounded in the provided notes.\n\n---\n${rawText.trim()}\n---`,
        config: {
          systemInstruction:
            'You are a senior career strategist and portfolio editor. Extract accurate structured JSON for a professional portfolio website. Keep prose crisp, concrete, human, and free of buzzwords or clichés.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              profile: {
                type: Type.OBJECT,
                properties: {
                  fullName: { type: Type.STRING },
                  headline: { type: Type.STRING },
                  location: { type: Type.STRING },
                  availability: { type: Type.STRING },
                  bio: { type: Type.STRING },
                  email: { type: Type.STRING },
                },
              },
              projects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    role: { type: Type.STRING },
                    clientOrContext: { type: Type.STRING },
                    timeframe: { type: Type.STRING },
                    category: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    challenge: { type: Type.STRING },
                    process: { type: Type.STRING },
                    outcome: { type: Type.STRING },
                    tags: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    metrics: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          value: { type: Type.STRING },
                          label: { type: Type.STRING },
                        },
                      },
                    },
                    links: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          label: { type: Type.STRING },
                          url: { type: Type.STRING },
                        },
                      },
                    },
                  },
                },
              },
              experience: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    role: { type: Type.STRING },
                    organization: { type: Type.STRING },
                    period: { type: Type.STRING },
                    description: { type: Type.STRING },
                  },
                },
              },
              skillGroups: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    groupName: { type: Type.STRING },
                    items: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                },
              },
              socialLinks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    platform: { type: Type.STRING },
                    label: { type: Type.STRING },
                    url: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = safeParseModelJson<Record<string, unknown>>(response.text);
      res.json({ draft: parsed });
    } catch (error) {
      const { status, message } = mapAiError(error);
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/polish-copy', async (req, res) => {
    try {
      const { mode, tone, payload } = req.body as {
        mode?: string;
        tone?: string;
        payload?: Record<string, unknown>;
      };

      if (!mode || !payload || typeof payload !== 'object') {
        res.status(400).json({ error: 'Invalid polish request payload.' });
        return;
      }

      const toneGuide =
        tone === 'technical'
          ? 'Clear, precise, engineering-first language emphasizing architecture, constraints, and measurable results.'
          : tone === 'editorial'
            ? 'Warm, thoughtful, design-editorial prose with human rhythm and clear craft details.'
            : tone === 'concise'
              ? 'Ultra-tight, high-signal executive prose under strict word economy.'
              : 'Confident, outcome-driven professional prose focused on clarity and real impact.';

      const ai = getAiClient();

      if (mode === 'bio') {
        const response = await generateWithRetry(ai, {
          model: 'gemini-4-hydrogen',
          contents: `Polish this portfolio profile introduction.\n\nName: ${String(payload.fullName ?? '')}\nHeadline: ${String(payload.headline ?? '')}\nDraft Bio: ${String(payload.bio ?? '')}`,
          config: {
            systemInstruction: `Rewrite the headline (1 crisp line, max 12 words) and bio (2-3 natural sentences, 40-70 words) in this tone: ${toneGuide}. Preserve all factual claims; never invent titles or awards.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                headline: { type: Type.STRING },
                bio: { type: Type.STRING },
              },
            },
          },
        });
        const result = safeParseModelJson<Record<string, unknown>>(response.text);
        res.json({ polished: result });
        return;
      }

      if (mode === 'project') {
        const response = await generateWithRetry(ai, {
          model: 'gemini-4-hydrogen',
          contents: `Polish this portfolio project case study.\n\nTitle: ${String(payload.title ?? '')}\nRole: ${String(payload.role ?? '')}\nContext: ${String(payload.clientOrContext ?? '')}\nSummary: ${String(payload.summary ?? '')}\nChallenge: ${String(payload.challenge ?? '')}\nProcess: ${String(payload.process ?? '')}\nOutcome: ${String(payload.outcome ?? '')}`,
          config: {
            systemInstruction: `Refine each section of this case study in this tone: ${toneGuide}. Output a crisp 1-sentence summary, and 2-3 clear sentences each for challenge, process, and outcome. Keep every factual detail truthful to the input.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                challenge: { type: Type.STRING },
                process: { type: Type.STRING },
                outcome: { type: Type.STRING },
              },
            },
          },
        });
        const result = safeParseModelJson<Record<string, unknown>>(response.text);
        res.json({ polished: result });
        return;
      }

      if (mode === 'experience') {
        const response = await generateWithRetry(ai, {
          model: 'gemini-4-hydrogen',
          contents: `Polish this work experience description.\n\nRole: ${String(payload.role ?? '')}\nOrganization: ${String(payload.organization ?? '')}\nDescription: ${String(payload.description ?? '')}`,
          config: {
            systemInstruction: `Refine this experience summary into 1-2 crisp, impact-focused sentences in this tone: ${toneGuide}. Stay truthful to the input.`,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                description: { type: Type.STRING },
              },
            },
          },
        });
        const result = safeParseModelJson<Record<string, unknown>>(response.text);
        res.json({ polished: result });
        return;
      }

      res.status(400).json({ error: 'Unsupported polish mode.' });
    } catch (error) {
      const { status, message } = mapAiError(error);
      res.status(status).json({ error: message });
    }
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WebFolio server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start WebFolio server:', err);
  process.exit(1);
});
