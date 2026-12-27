import React, { useState } from 'react';
import { Pencil, Check, X } from 'lucide-react';
import { isTagLikeName } from '../lib/playerLookup';
import type { VillageSlot } from '../types/village';

interface VillageSelectorBarProps {
  villages: VillageSlot[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onRename: (index: number, newName: string) => void;
}

export const VillageSelectorBar: React.FC<VillageSelectorBarProps> = ({
  villages,
  activeIndex,
  onSelect,
  onRename,
}) => {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draftName, setDraftName] = useState('');

  const getDisplayName = (slot: VillageSlot) =>
    slot.rawJson?.tag && isTagLikeName(slot.name, slot.rawJson.tag)
      ? `القرية ${slot.id + 1}`
      : slot.name;

  const startEdit = (slot: VillageSlot, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingIndex(slot.id);
    setDraftName(getDisplayName(slot));
  };

  const commitEdit = () => {
    if (editingIndex === null) return;
    const cleaned = draftName.trim();
    if (cleaned) onRename(editingIndex, cleaned.slice(0, 24));
    setEditingIndex(null);
  };

  return (
    <div className="w-full overflow-x-auto no-scrollbar">
      <div className="flex items-center gap-2 min-w-max py-1">
        {villages.map((slot) => {
          const isActive = slot.id === activeIndex;
          const isEditing = editingIndex === slot.id;
          const hasData = Boolean(slot.rawJson);
          const displayName = getDisplayName(slot);
          const thEntry = hasData
            ? slot.rawJson?.buildings?.find((b) => Number(b.data) === 1000001)
            : null;

          if (isEditing) {
            return (
              <div
                key={slot.id}
                className="flex items-center gap-1 rounded-xl bg-[#131B2E] border border-[#38BDF8] px-2 h-[44px]"
              >
                <input
                  type="text"
                  autoFocus
                  value={draftName}
                  maxLength={24}
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitEdit();
                    if (e.key === 'Escape') setEditingIndex(null);
                  }}
                  className="w-28 bg-transparent text-sm font-bold text-[#F8FAFC] focus:outline-none"
                  aria-label="اسم القرية"
                />
                <button
                  type="button"
                  onClick={commitEdit}
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#38BDF8] hover:bg-[#38BDF8]/15"
                  aria-label="حفظ الاسم"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingIndex(null)}
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#94A3B8] hover:bg-white/5"
                  aria-label="إلغاء"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          }

          return (
            <div
              key={slot.id}
              onClick={() => onSelect(slot.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(slot.id);
                }
              }}
              className={`group min-h-[44px] flex items-center gap-2 rounded-xl px-3.5 py-2 border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-gradient-to-l from-[#38BDF8] to-[#6366F1] border-[#7DD3FC]/60 text-white shadow-sm shadow-[#38BDF8]/20'
                  : 'bg-[#131B2E] border-[#24324E] text-[#F8FAFC] hover:border-[#38BDF8]/50 hover:bg-[#18223A]'
              }`}
            >
              <span className="text-sm font-bold truncate max-w-[120px]">{displayName}</span>
              {thEntry ? (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isActive ? 'text-white/90 font-semibold' : 'text-[#38BDF8]'
                  }`}
                >
                  TH{thEntry.lvl}
                </span>
              ) : (
                <span
                  className={`text-xs ${isActive ? 'text-white/80' : 'text-[#64748B]'}`}
                >
                  فارغة
                </span>
              )}
              <button
                type="button"
                onClick={(e) => startEdit(slot, e)}
                className={`p-1 rounded-lg transition-colors ${
                  isActive
                    ? 'text-white/80 hover:text-white hover:bg-white/15'
                    : 'text-[#94A3B8]/70 hover:text-[#7DD3FC] hover:bg-white/5'
                }`}
                aria-label={`تعديل اسم ${displayName}`}
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
