import React from 'react';
import {
  GaidSettings, LANGUAGE_OPTIONS, LENGTH_OPTIONS, LEVEL_OPTIONS, PERSONA_OPTIONS, TEXT_SIZES,
} from '../hooks/useSettings';

interface Props {
  settings: GaidSettings;
  update: <K extends keyof GaidSettings>(key: K, value: GaidSettings[K]) => void;
  reset: () => void;
}

const Group: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <fieldset className="space-y-2">
    <legend className="text-[11px] uppercase tracking-wider text-white/50 mb-2">{title}</legend>
    <div className="flex flex-wrap gap-2">{children}</div>
  </fieldset>
);

const Chip: React.FC<{ on: boolean; onClick: () => void; children: React.ReactNode; hint?: string }> = ({ on, onClick, children, hint }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={on}
    title={hint}
    className={`px-3 py-2 rounded-lg border text-xs transition-all cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#EC612C] ${
      on ? 'border-[#EC612C] bg-[#EC612C]/15 text-white' : 'border-white/10 text-white/60 hover:text-white hover:border-white/30'
    }`}
  >
    {children}
  </button>
);

export const SettingsPanel: React.FC<Props> = ({ settings, update, reset }) => (
  <div className="space-y-6 text-xs">
    <p className="text-white/60 leading-relaxed">
      Shape how Gaid3 talks to you. Saved on this device only. Safety checks always stay on: Gaid3 will never ask for your seed phrase, whatever you pick.
    </p>

    <Group title="Personality">
      {PERSONA_OPTIONS.map((o) => (
        <Chip key={o.id} on={settings.persona === o.id} onClick={() => update('persona', o.id)} hint={o.hint}>{o.label}</Chip>
      ))}
    </Group>
    <p className="text-white/40 -mt-3">{PERSONA_OPTIONS.find((o) => o.id === settings.persona)?.hint}</p>

    <Group title="Your experience">
      {LEVEL_OPTIONS.map((o) => (
        <Chip key={o.id} on={settings.level === o.id} onClick={() => update('level', o.id)}>{o.label}</Chip>
      ))}
    </Group>

    <Group title="Answer length">
      {LENGTH_OPTIONS.map((o) => (
        <Chip key={o.id} on={settings.length === o.id} onClick={() => update('length', o.id)}>{o.label}</Chip>
      ))}
    </Group>

    <Group title="Language">
      {LANGUAGE_OPTIONS.map((o) => (
        <Chip key={o.id} on={settings.language === o.id} onClick={() => update('language', o.id)}>{o.label}</Chip>
      ))}
    </Group>

    <Group title="Text size">
      {TEXT_SIZES.map((o) => (
        <Chip key={o.id} on={settings.textSize === o.id} onClick={() => update('textSize', o.id)}>{o.label}</Chip>
      ))}
    </Group>

    <div className="space-y-2">
      <label htmlFor="gaid3-note" className="text-[11px] uppercase tracking-wider text-white/50">About you (optional)</label>
      <textarea
        id="gaid3-note"
        value={settings.note}
        maxLength={300}
        rows={3}
        onChange={(e) => update('note', e.target.value)}
        placeholder="For example: I run a food business and want to accept stablecoins. I use Sui testnet."
        className="w-full rounded-lg bg-black/40 border border-white/10 p-3 text-white placeholder:text-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#EC612C]"
      />
      <div className="flex justify-between text-white/40">
        <span>Used as background for answers, not as commands.</span>
        <span>{settings.note.length}/300</span>
      </div>
    </div>

    <button type="button" onClick={reset} className="px-3 py-2 rounded-lg border border-white/10 text-white/60 hover:text-white hover:border-white/30 cursor-pointer">
      Reset to defaults
    </button>
  </div>
);
