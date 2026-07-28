import { Anime } from '../types';

export interface AIAssistantRequest {
  action: 'recommend' | 'explain_ending' | 'character_qa' | 'watchlist' | 'hidden_gems' | 'summary';
  prompt: string;
  context?: Partial<Anime>;
  userProfile?: {
    favorites?: string[];
    watchlist?: string[];
    recentlyViewed?: string[];
  };
}

const aiResponseCache = new Map<string, string>();

export const aiService = {
  async askAssistant(req: AIAssistantRequest): Promise<string> {
    const cacheKey = JSON.stringify({ action: req.action, prompt: req.prompt, userProfile: req.userProfile });
    if (aiResponseCache.has(cacheKey)) {
      return aiResponseCache.get(cacheKey)!;
    }

    try {
      const response = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(req),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with status ${response.status}`);
      }

      const data = await response.json();
      const resultText = data.text || 'No response generated.';
      aiResponseCache.set(cacheKey, resultText);
      return resultText;
    } catch (err: any) {
      console.error('AI Service Error:', err);
      throw new Error(err.message || 'Failed to connect to AniVoid AI Assistant.');
    }
  },
};
