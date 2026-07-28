import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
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

// AI Assistant Endpoint
app.post('/api/ai/assistant', async (req, res) => {
  try {
    const { action, prompt, context, userProfile } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY is not configured in environment secrets. Please ensure GEMINI_API_KEY is set.',
      });
    }

    let systemInstruction = `You are AniVoid AI, the ultimate anime concierge and expert guide built into the AniVoid streaming platform. You provide enthusiastic, deeply knowledgeable, accurate, and visually structured anime insights. Format output using clean Markdown with emojis, bold titles, clear headings, bullet points, and rating indicators. Always keep recommendations spoiler-free unless explicitly requested.`;

    if (action === 'recommend') {
      systemInstruction += ` Recommend 3 to 5 top-tier anime tailored to the user's requested mood, favorite genres, or prompt. For each recommendation include: Title, Score (e.g. ★ 8.8/10), Episode Count, Genres, Vibe, and 'Why You'll Love It' matching their preferences.`;
    } else if (action === 'explain_ending') {
      systemInstruction += ` Provide a clear, insightful explanation of the ending, underlying themes, symbolism, and character motivations. Tag clearly with ⚠️ SPOILER WARNING.`;
    } else if (action === 'character_qa') {
      systemInstruction += ` Focus on character lore, personality breakdown, abilities, voice actors, character growth, and matchups.`;
    } else if (action === 'watchlist') {
      systemInstruction += ` Create a thematic, beautifully structured anime watchlist with watch order, episode count, estimated binge duration, and vibe tags.`;
    } else if (action === 'hidden_gems') {
      systemInstruction += ` Focus on high quality, underappreciated, or underrated anime masterpieces (7.5+ score) that casual viewers miss.`;
    } else if (action === 'summary') {
      systemInstruction += ` Provide a compelling 3-bullet spoiler-free summary highlighting setting, stakes, and target audience.`;
    }

    let fullPrompt = '';
    if (userProfile) {
      fullPrompt += `[User Profile Context:\n`;
      if (userProfile.favorites?.length) fullPrompt += `- Liked Anime Titles: ${userProfile.favorites.join(', ')}\n`;
      if (userProfile.watchlist?.length) fullPrompt += `- Saved Watchlist Titles: ${userProfile.watchlist.join(', ')}\n`;
      if (userProfile.recentlyViewed?.length) fullPrompt += `- Recently Viewed History: ${userProfile.recentlyViewed.join(', ')}\n`;
      fullPrompt += `]\n\n`;
    }

    if (context) {
      fullPrompt += `[Anime Context: Title: ${context.title}, Genres: ${context.genres?.join(', ')}, Synopsis: ${context.synopsis?.slice(0, 300)}]\n\n`;
    }

    fullPrompt += `User Question: ${prompt}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return res.json({ text: response.text });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return res.status(500).json({
      error: error?.message || 'An error occurred while communicating with Gemini AI.',
    });
  }
});

// Start Server
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AniVoid server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
