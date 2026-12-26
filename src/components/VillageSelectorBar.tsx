import React, { useState } from 'react';
import { Pencil, Check, X } from 'lucide-react';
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

  const startEdit = (slot: VillageSlot, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingIndex(slot.id);
    setDraftName(slot.name);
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
          const thEntry = hasData
            ? slot.rawJson?.buildings?.find((b) => Number(b.data) === 1000001)
            : null;

          if (isEditing) {
            return (
              <div
                key={slot.id}
                className="flex items-center gap-1 rounded-xl bg-[#1B1713] border border-[#D4AF37] px-2 h-[44px]"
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
                  className="w-28 bg-transparent text-sm font-bold text-[#F5EFE0] focus:outline-none"
                  aria-label="اسم القرية"
                />
                <button
                  type="button"
                  onClick={commitEdit}
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#F0CE6E] hover:bg-[#D4AF37]/15"
                  aria-label="حفظ الاسم"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingIndex(null)}
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#B8A88A] hover:bg-white/5"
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
              className={`group min-h-[44px] flex items-center gap-2 rounded-xl px-3.5 py-2 border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#D4AF37] border-[#F0CE6E] text-[#090807]'
                  : 'bg-[#14110E] border-[#D4AF37]/15 text-[#F5EFE0] hover:border-[#D4AF37]/40'
              }`}
            >
              <span className="text-sm font-bold truncate max-w-[120px]">{slot.name}</span>
              {thEntry ? (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isActive ? 'text-[#090807]/75 font-semibold' : 'text-[#B8A88A]'
                  }`}
                >
                  TH{thEntry.lvl}
                </span>
              ) : (
                <span
                  className={`text-xs ${isActive ? 'text-[#090807]/65' : 'text-[#7A6E58]'}`}
                >
                  فارغة
                </span>
              )}
              <button
                type="button"
                onClick={(e) => startEdit(slot, e)}
                className={`p-1 rounded-lg transition-colors ${
                  isActive
                    ? 'text-[#090807]/70 hover:text-[#090807] hover:bg-black/10'
                    : 'text-[#B8A88A]/60 hover:text-[#F0CE6E] hover:bg-white/5'
                }`}
                aria-label={`تعديل اسم ${slot.name}`}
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
