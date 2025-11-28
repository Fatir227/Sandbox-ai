import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const generateId = () =>
  (typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10));

export interface AiSuggestionResult {
  code: string;
  summary?: string;
}

export function parseAiSuggestion(response: string): AiSuggestionResult | null {
  if (!response?.trim()) {
    return null;
  }

  const codeRegex = /```[\w-]*\n?([\s\S]*?)```/;
  const match = response.match(codeRegex);

  if (!match) {
    return null;
  }

  const code = match[1].trim();
  const summary = response.replace(match[0], '').trim();

  if (!code) {
    return null;
  }

  return { code, summary };
}
