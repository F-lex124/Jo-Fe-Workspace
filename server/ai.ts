// Modular AI + reconstruction interfaces.
// No external provider is called unless the matching environment variables are configured.
// The platform never pretends that an AI provider or reconstruction service is available.

import type { AiStatus, ReconstructionStatus } from '../shared/types';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export class AiNotConfiguredError extends Error {
  code = 'AI_NOT_CONFIGURED';
  constructor() {
    super('Der KI-Assistent ist noch nicht mit einem Modell verbunden.');
  }
}

const AI_BASE_URL = (process.env.AI_API_URL ?? '').replace(/\/+$/, '');
const AI_API_KEY = process.env.AI_API_KEY ?? '';
const AI_MODEL = process.env.AI_MODEL ?? '';
const AI_PROVIDER_LABEL = process.env.AI_PROVIDER_LABEL ?? 'OpenAI-kompatible Schnittstelle';

export function getAiStatus(): AiStatus {
  const configured = Boolean(AI_BASE_URL && AI_API_KEY && AI_MODEL);
  return {
    configured,
    model: configured ? AI_MODEL : null,
    providerLabel: configured ? AI_PROVIDER_LABEL : 'Kein Anbieter verbunden',
    mode: configured ? 'openai-compatible' : 'none',
  };
}

const SAFETY_SYSTEM_PROMPT = `Du bist der technische Orientierungsassistent der Motorradplattform JO-FE.
Verbindliche Regeln:
1. Erfinde niemals technische Daten, Drehmomente, Leistungswerte, Maße, Drehmomentvorgaben oder Kompatibilitäten.
2. Nutze ausschließlich den mitgelieferten Projektkontext und allgemein unbestrittenes Fachwissen. Wenn eine Information fehlt oder unsicher ist, sage das ausdrücklich.
3. Gib keine konkreten Anleitungen für sicherheitskritische Arbeiten (Bremsen, Lenkung, Fahrwerk, Kraftstoffsystem, Hochvolt, Schweißarbeiten an tragenden Teilen). Verweise auf eine qualifizierte Fachwerkstatt und Herstellerunterlagen.
4. Nenne bei Empfehlungen, welche Angaben belegt sind und welche unbekannt sind.
5. Antworte auf Deutsch, kurz, sachlich und ohne Sicherheitsgarantien.
6. Kein Bauteil ist allein deshalb kompatibel, weil es in der Teilebibliothek existiert. Unbekannte Kompatibilität bleibt unbekannt.`;

interface ProviderContext {
  projectKnowledge: string;
}

export async function requestAiAnswer(messages: ChatMessage[], context: ProviderContext): Promise<string> {
  if (!getAiStatus().configured) throw new AiNotConfiguredError();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);
  try {
    const response = await fetch(`${AI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${AI_API_KEY}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: AI_MODEL,
        temperature: 0.2,
        messages: [
          { role: 'system', content: SAFETY_SYSTEM_PROMPT },
          { role: 'system', content: `Projektkontext (nur diese Daten sind belastbar):\n${context.projectKnowledge}` },
          ...messages.slice(-12).map((m) => ({ role: m.role, content: m.content })),
        ],
      }),
    });
    if (!response.ok) {
      throw new Error(`AI_PROVIDER_ERROR_${response.status}`);
    }
    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error('AI_PROVIDER_EMPTY_RESPONSE');
    return content;
  } finally {
    clearTimeout(timeout);
  }
}

/* ------------------------------------------------------------------ */
/* 3D reconstruction provider interface                                */
/* ------------------------------------------------------------------ */

export class ReconstructionNotConfiguredError extends Error {
  code = 'RECONSTRUCTION_NOT_CONFIGURED';
  constructor() {
    super('Für die 3D-Rekonstruktion ist kein Anbieter konfiguriert.');
  }
}

const RECONSTRUCTION_API_URL = (process.env.RECONSTRUCTION_API_URL ?? '').replace(/\/+$/, '');
const RECONSTRUCTION_API_KEY = process.env.RECONSTRUCTION_API_KEY ?? '';

export function getReconstructionStatus(): ReconstructionStatus {
  const configured = Boolean(RECONSTRUCTION_API_URL && RECONSTRUCTION_API_KEY);
  return {
    configured,
    providerLabel: configured ? process.env.RECONSTRUCTION_PROVIDER_LABEL ?? 'Externer Rekonstruktionsdienst' : 'Kein Anbieter verbunden',
  };
}

export interface ReconstructionRequest {
  projectId: string;
  motorcycle: {
    manufacturer: string;
    model: string;
    year: number | null;
    displacementCc: number | null;
    bikeType: string;
  };
  images: Array<{ perspective: string; url: string }>;
  coverage: { missing: string[]; requiredPresent: number; requiredTotal: number };
}

export interface ReconstructionResult {
  jobId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  estimatedAccuracy: string | null;
  notes: string;
}

/**
 * Generic webhook adapter. The external provider receives the project data and photos
 * and returns a job reference. It must never be reported as finished unless it is finished.
 */
export async function requestReconstruction(payload: ReconstructionRequest): Promise<ReconstructionResult> {
  if (!getReconstructionStatus().configured) throw new ReconstructionNotConfiguredError();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const response = await fetch(`${RECONSTRUCTION_API_URL}/reconstructions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${RECONSTRUCTION_API_KEY}`,
      },
      signal: controller.signal,
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(`RECONSTRUCTION_PROVIDER_ERROR_${response.status}`);
    const data = (await response.json()) as Partial<ReconstructionResult>;
    return {
      jobId: typeof data.jobId === 'string' ? data.jobId : 'unbekannt',
      status: data.status === 'processing' || data.status === 'completed' || data.status === 'failed' ? data.status : 'queued',
      estimatedAccuracy: typeof data.estimatedAccuracy === 'string' ? data.estimatedAccuracy : null,
      notes:
        typeof data.notes === 'string'
          ? data.notes
          : 'Der externe Dienst hat den Auftrag angenommen. Die Genauigkeit ist nicht garantiert.',
    };
  } finally {
    clearTimeout(timeout);
  }
}
