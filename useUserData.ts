import React from 'react';

export function ProteinEssentials() {
  const proteins = ['Beef', 'Chicken', 'Pork', 'Beans', 'Eggs'];
  const dairy = ['Greek Yogurt', 'Milk', 'Cottage Cheese', 'Kefir'];

  return (
    <section>
      <div className="flex flex-col sm:flex-row gap-x-8 gap-y-4 items-center bg-brand-card shadow-sm border border-brand-border py-4 px-5 rounded-md">
        
        <div className="flex flex-wrap items-center gap-y-2 gap-x-4">
          {proteins.map((p, i) => (
            <React.Fragment key={p}>
              <span className="text-xs text-brand-text/90 tracking-widest uppercase font-medium">{p}</span>
              {i < proteins.length - 1 && <span className="text-brand-border mx-0">|</span>}
            </React.Fragment>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-y-2 gap-x-4">
          {dairy.map((p, i) => (
            <React.Fragment key={p}>
              <span className="text-xs text-brand-text/90 tracking-widest uppercase font-medium">{p}</span>
              {i < dairy.length - 1 && <span className="text-brand-border mx-0">|</span>}
            </React.Fragment>
          ))}
        </div>

      </div>
    </section>
  );
}
