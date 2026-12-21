import React, { useState } from 'react';
import { X } from 'lucide-react';
import { EmoteId } from '../game/types';
import { EMOTE_LIST, EmoteDef } from '../game/avatarLogic';

interface EmoteWheelProps {
  open: boolean;
  activeEmote: EmoteId | null;
  onSelect: (emote: EmoteId) => void;
  onStop: () => void;
  onClose: () => void;
}

const CATEGORIES: Array<{ id: EmoteDef['category']; label: string }> = [
  { id: 'greeting', label: 'Greetings' },
  { id: 'reaction', label: 'Reactions' },
  { id: 'seasonal', label: 'Holiday' },
  { id: 'dance', label: 'Dances' },
];

export const EmoteWheel: React.FC<EmoteWheelProps> = ({ open, activeEmote, onSelect, onStop, onClose }) => {
  const [tab, setTab] = useState<EmoteDef['category']>('greeting');
  if (!open) return null;

  const items = EMOTE_LIST.filter((e) => e.category === tab);

  return (
    <div
      className="fixed right-4 bottom-24 z-30 w-80 max-w-[92vw] rounded-lg border-2 border-[#a77a45]/70 p-3.5 shadow-2xl"
      style={{ background: 'linear-gradient(180deg, #f8efe0 0%, #ede0c9 100%)' }}
      role="dialog"
      aria-label="Emotes and dances"
    >
      <div className="mb-2 flex items-center justify-between">
        <div>
          <div className="font-display text-lg font-semibold leading-tight text-[#391c22]">Emotes & Dances</div>
          <div className="text-[11px] text-[#664b3d]">Express yourself around Evermore (G)</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close emotes"
          className="rounded border border-[#a77a45]/40 p-1 text-[#391c22] hover:bg-[#e5d5ba]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-2.5 flex gap-1">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setTab(c.id)}
            className={`flex-1 rounded border px-1.5 py-1 text-[11px] font-semibold transition ${
              tab === c.id
                ? 'border-[#a77a45] bg-[#681d2a] text-[#f7eedf]'
                : 'border-[#a77a45]/35 bg-[#fbf5e9] text-[#391c22] hover:bg-[#efe3cd]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {items.map((em) => {
          const isActive = activeEmote === em.id;
          return (
            <button
              key={em.id}
              type="button"
              onClick={() => {
                onSelect(em.id);
                onClose();
              }}
              className={`flex items-center gap-2 rounded border px-2.5 py-2 text-left text-xs font-medium transition ${
                isActive
                  ? 'border-[#183b32] bg-[#183b32] text-[#f4ede0]'
                  : 'border-[#a77a45]/40 bg-[#fbf5e9] text-[#391c22] hover:bg-[#eadbc0]'
              }`}
            >
              <span className="text-base leading-none">{em.icon}</span>
              <span className="truncate">{em.label}</span>
            </button>
          );
        })}
      </div>

      {activeEmote && (
        <button
          type="button"
          onClick={onStop}
          className="mt-2.5 w-full rounded border border-[#681d2a]/40 bg-[#681d2a]/10 py-1 text-xs font-semibold text-[#681d2a] hover:bg-[#681d2a]/20"
        >
          Stop Emote / Dance
        </button>
      )}
    </div>
  );
};
