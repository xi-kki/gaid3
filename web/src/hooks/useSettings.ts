import { useCallback, useEffect, useState } from 'react';

// Same choices as api/persona.ts. The server re-checks every value, so this list is only for the form.
export const PERSONA_OPTIONS = [
  { id: 'guide', label: 'Calm guide', hint: 'Patient, one small step at a time' },
  { id: 'coach', label: 'Straight coach', hint: 'Direct, tells you what to do first' },
  { id: 'buddy', label: 'Friendly buddy', hint: 'Warm and casual' },
  { id: 'expert', label: 'Technical expert', hint: 'Precise, protocol details' },
] as const;
export const LEVEL_OPTIONS = [
  { id: 'newcomer', label: 'New to crypto' },
  { id: 'intermediate', label: 'I know the basics' },
  { id: 'advanced', label: 'Experienced' },
] as const;
export const LENGTH_OPTIONS = [
  { id: 'short', label: 'Short' },
  { id: 'normal', label: 'Normal' },
  { id: 'detailed', label: 'Detailed' },
] as const;
export const LANGUAGE_OPTIONS = [
  { id: 'en', label: 'English' },
  { id: 'pidgin', label: 'Nigerian Pidgin' },
  { id: 'yoruba', label: 'Yoruba' },
  { id: 'french', label: 'French' },
  { id: 'spanish', label: 'Spanish' },
  { id: 'portuguese', label: 'Portuguese' },
] as const;
export const TEXT_SIZES = [
  { id: 'small', label: 'Small', zoom: 0.92 },
  { id: 'normal', label: 'Normal', zoom: 1 },
  { id: 'large', label: 'Large', zoom: 1.12 },
] as const;

export interface GaidSettings {
  persona: (typeof PERSONA_OPTIONS)[number]['id'];
  level: (typeof LEVEL_OPTIONS)[number]['id'];
  length: (typeof LENGTH_OPTIONS)[number]['id'];
  language: (typeof LANGUAGE_OPTIONS)[number]['id'];
  note: string;
  textSize: (typeof TEXT_SIZES)[number]['id'];
}

export const DEFAULT_SETTINGS: GaidSettings = { persona: 'guide', level: 'newcomer', length: 'normal', language: 'en', note: '', textSize: 'normal' };
const KEY = 'gaid3_settings';

function load(): GaidSettings {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    const ok = <T extends { id: string }>(list: readonly T[], v: unknown, d: T['id']) => (list.some((o) => o.id === v) ? (v as T['id']) : d);
    return {
      persona: ok(PERSONA_OPTIONS, raw.persona, DEFAULT_SETTINGS.persona),
      level: ok(LEVEL_OPTIONS, raw.level, DEFAULT_SETTINGS.level),
      length: ok(LENGTH_OPTIONS, raw.length, DEFAULT_SETTINGS.length),
      language: ok(LANGUAGE_OPTIONS, raw.language, DEFAULT_SETTINGS.language),
      note: typeof raw.note === 'string' ? raw.note.slice(0, 300) : '',
      textSize: ok(TEXT_SIZES, raw.textSize, DEFAULT_SETTINGS.textSize),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<GaidSettings>(load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* private mode: lasts for this tab only */ }
  }, [settings]);
  const update = useCallback(<K extends keyof GaidSettings>(key: K, value: GaidSettings[K]) => setSettings((s) => ({ ...s, [key]: value })), []);
  const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), []);
  return { settings, update, reset };
}
