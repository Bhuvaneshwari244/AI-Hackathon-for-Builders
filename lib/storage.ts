/**
 * Client-side storage for test history and saved sessions
 */

import { GenerationResult } from './types';

export interface HistoryEntry {
  id: string;
  timestamp: string;
  inputPreview: string;
  inputMode: string;
  language: string;
  framework: string;
  result: GenerationResult;
}

const HISTORY_KEY = 'testgen_history';
const MAX_HISTORY = 20;

export function saveToHistory(entry: Omit<HistoryEntry, 'id'>): HistoryEntry {
  const id = `hist_${Date.now()}`;
  const full: HistoryEntry = { id, ...entry };
  const existing = getHistory();
  const updated = [full, ...existing].slice(0, MAX_HISTORY);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // storage full — ignore
  }
  return full;
}

export function getHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function deleteHistoryEntry(id: string): void {
  const updated = getHistory().filter(e => e.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
}

export function clearHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}
