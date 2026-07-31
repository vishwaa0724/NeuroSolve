/**
 * gemmaService.ts
 * ───────────────
 * Frontend service that communicates with the StepWise Python FastAPI backend.
 * Backend URL: http://localhost:8000
 *
 * The Python backend handles:
 *  - Gemma/Ollama integration
 *  - Local Socratic rule engine fallback
 *  - Streaming (SSE) responses
 */

import { MisconceptionType, OllamaStatus, ChatMessage } from '../types';

const BACKEND_URL = 'http://localhost:8000';

// ── Status cache: 30s TTL ────────────────────────────────────────────────────
let _statusCache: { status: OllamaStatus; expiresAt: number } | null = null;

export class GemmaService {
  /**
   * Check backend + Gemma status (cached 30s)
   */
  public static async checkOllamaStatus(): Promise<OllamaStatus> {
    const now = Date.now();
    if (_statusCache && now < _statusCache.expiresAt) return _statusCache.status;

    try {
      const res = await fetch(`${BACKEND_URL}/api/status`, {
        signal: AbortSignal.timeout(4000),
      });
      if (!res.ok) throw new Error(`Backend HTTP ${res.status}`);
      const data = await res.json();
      const status: OllamaStatus = {
        isConnected: data.ollama_connected,
        modelName: data.model_name,
        latencyMs: 0,
        isSimulatedFallback: !data.ollama_connected,
      };
      _statusCache = { status, expiresAt: now + 30_000 };
      return status;
    } catch {
      // Backend itself is offline
      const status: OllamaStatus = {
        isConnected: false,
        modelName: 'rule engine (backend offline)',
        latencyMs: 0,
        isSimulatedFallback: true,
      };
      _statusCache = { status, expiresAt: now + 5_000 };
      return status;
    }
  }

  /**
   * Generate Socratic guidance — calls Python backend.
   * Supports optional streaming via onToken callback.
   */
  public static async generateSocraticGuidance(
    problemStatement: string,
    targetConcept: string,
    history: ChatMessage[],
    studentResponse: string,
    currentHintLevel: number = 0,
    consecutiveErrors: number = 0,
    onToken?: (token: string) => void
  ): Promise<{
    text: string;
    misconceptionType: MisconceptionType;
    misconceptionExplanation?: string;
    suggestedNudge?: string;
    isCorrect?: boolean;
    isFinalAnswerReached?: boolean;
    isUnsolvableQuestion?: boolean;
    source?: string;
  }> {
    const useStreaming = typeof onToken === 'function';
    const endpoint = useStreaming ? `${BACKEND_URL}/api/chat/stream` : `${BACKEND_URL}/api/chat`;

    const body = {
      problem_statement: problemStatement,
      student_response: studentResponse,
      history: history.map(m => ({ sender: m.sender, text: m.text })),
      hint_level: currentHintLevel,
      stream: useStreaming,
    };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(300_000), // 5 min timeout for initial large model loading
      });

      if (!res.ok) throw new Error(`Backend error ${res.status}`);

      // ── STREAMING (SSE) MODE ──────────────────────────────────────────────
      if (useStreaming && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let finalResult: any = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          for (const line of chunk.split('\n')) {
            if (!line.startsWith('data: ')) continue;
            const raw = line.slice(6).trim();
            if (raw === '[DONE]') break;
            try {
              const obj = JSON.parse(raw);
              if (obj.token) {
                onToken!(obj.token); // fire token callback for streaming UI
              }
              if (obj.done) {
                finalResult = obj; // last event has the full parsed result
              }
            } catch { /* partial JSON — skip */ }
          }
        }

        if (finalResult) {
          return this._mapResponse(finalResult);
        }
      }

      // ── NON-STREAMING MODE ────────────────────────────────────────────────
      const data = await res.json();
      return this._mapResponse(data);

    } catch (err) {
      console.warn('⚠️ Backend unreachable — using browser-side fallback:', err);
      // Last resort: in-browser rule engine (same logic as before)
      return this._browserFallback(problemStatement, studentResponse, history);
    }
  }

  /** Map snake_case backend response to camelCase frontend types */
  private static _mapResponse(data: any) {
    return {
      text: data.text || '',
      misconceptionType: (data.misconception_type || 'NONE') as MisconceptionType,
      misconceptionExplanation: data.misconception_explanation,
      suggestedNudge: data.suggested_nudge,
      isCorrect: data.is_correct,
      isFinalAnswerReached: data.is_final_answer_reached,
      isUnsolvableQuestion: data.is_unsolvable_question || false,
      source: data.source || 'unknown',
    };
  }

  /**
   * Emergency browser-side fallback if the Python backend itself is offline.
   * Classifies only the most common question types.
   */
  private static _browserFallback(
    problem: string,
    studentInput: string,
    history: ChatMessage[]
  ) {
    const inp = studentInput.toLowerCase();
    const isFirst = history.filter(m => m.sender === 'student').length === 0;

    if (isFirst) {
      if (/parallel|series|equiv.*resist/i.test(inp))
        return { text: "✅ **Resistance problem!**\n\n💡 For parallel: $\\frac{1}{R_{eq}} = \\frac{1}{R_1} + \\frac{1}{R_2}$\n\nSubstitute your values. What do you get?", misconceptionType: 'NONE' as MisconceptionType, isCorrect: false, isFinalAnswerReached: false };
      if (/circuit|mesh|nodal|kcl|kvl/i.test(inp))
        return { text: "✅ **Circuit analysis!**\n\nChoose:\n- **Option A** — Nodal Analysis (KCL)\n- **Option B** — Mesh Analysis (KVL)", misconceptionType: 'NONE' as MisconceptionType, isCorrect: false, isFinalAnswerReached: false };
      if (/velocity|suvat|kinematics|acceleration/i.test(inp))
        return { text: "✅ **Kinematics!**\n\nList your known SUVAT values (u, v, a, s, t) and pick the matching equation.", misconceptionType: 'NONE' as MisconceptionType, isCorrect: false, isFinalAnswerReached: false };
    }

    return {
      text: "⚡ **Note**: The StepWise backend is offline. Please start it with:\n```\ncd backend\npip install -r requirements.txt\nuvicorn main:app --reload --port 8000\n```",
      misconceptionType: 'NONE' as MisconceptionType,
      isCorrect: false,
      isFinalAnswerReached: false,
      source: 'browser_fallback',
    };
  }
}
