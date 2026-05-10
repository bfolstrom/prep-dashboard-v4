import React, { useState, useEffect } from 'react';

export function PantryNotepad({ initialNotes, onSave }: { initialNotes: string, onSave: (val: string) => void }) {
  const [localNotes, setLocalNotes] = useState(initialNotes);

  useEffect(() => {
    setLocalNotes(initialNotes);
  }, [initialNotes]);

  // Debounced save
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (localNotes !== initialNotes) {
        onSave(localNotes);
      }
    }, 1000);
    return () => clearTimeout(timeoutId);
  }, [localNotes, initialNotes, onSave]);

  return (
    <div className="bg-brand-card shadow-sm border border-brand-border py-4 px-5 rounded-md flex flex-col hover:border-brand-dim transition-colors h-full">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-[10px] uppercase tracking-[0.2em] text-brand-dim font-medium m-0">Pantry</h3>
      </div>
      <textarea
        className="w-full flex-1 min-h-[100px] bg-brand-bg text-brand-text border border-brand-border p-3 text-sm rounded focus:outline-none focus:border-brand-accent-primary transition-colors resize-none custom-scrollbar"
        placeholder="What's already in the pantry? What meals are we making?"
        value={localNotes}
        onChange={(e) => setLocalNotes(e.target.value)}
      />
    </div>
  );
}
