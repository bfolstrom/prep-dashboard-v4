import React, { useState } from 'react';

export function CalculatorTools() {
  const [val, setVal] = useState('');

  const calculate = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Basic safe eval substitute using Function
      const result = new Function('return ' + val)();
      if (!isNaN(result)) setVal(String(result));
    } catch {
      setVal('Error');
    }
  };

  return (
    <div className="bg-brand-card shadow-sm border border-brand-border py-4 px-5 rounded-md flex flex-col hover:border-brand-dim transition-colors h-full">
      <h3 className="text-[10px] uppercase tracking-[0.2em] text-brand-dim font-medium m-0 mb-3">Quick Calc</h3>
      <form onSubmit={calculate} className="flex gap-2">
        <input 
          type="text" 
          placeholder="e.g. 500 / 4" 
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="flex-1 min-w-0 bg-brand-bg text-brand-text border border-brand-border px-3 py-2 text-sm rounded focus:outline-none focus:border-brand-accent-primary transition-colors font-mono"
        />
        <button type="submit" className="bg-brand-text text-brand-card px-3 text-xs font-medium rounded hover:bg-[#1a1a1a] transition-all whitespace-nowrap">
          =
        </button>
      </form>
    </div>
  );
}
