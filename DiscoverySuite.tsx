import React, { useState } from 'react';

export interface ShoppingItem {
  id: string;
  item: string;
  category: string;
  isSelf: boolean;
}

interface MasterShoppingListProps {
  items: ShoppingItem[];
  onUpdateItems: (items: ShoppingItem[]) => void;
}

const CATEGORIES = ["Bakery", "Dairy", "Home", "Meat", "Pantry", "Produce"];
const STORES = [
  { name: "Instacart", url: "https://www.instacart.com/" },
  { name: "Costco", url: "https://www.costco.com/" },
  { name: "Sams", url: "https://www.samsclub.com/" },
  { name: "Target", url: "https://www.target.com/" },
  { name: "Walmart", url: "https://www.walmart.com/" }
];

export function MasterShoppingList({ items, onUpdateItems }: MasterShoppingListProps) {
  const [newItem, setNewItem] = useState('');
  const [newCat, setNewCat] = useState('Produce');
  const [isSelf, setIsSelf] = useState(false);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    
    const singleItem: ShoppingItem = {
      id: Math.random().toString(36).substring(2, 9),
      item: newItem.trim(),
      category: newCat,
      isSelf: isSelf
    };

    const updated = [...items, singleItem];
    updated.sort((a, b) => a.item.localeCompare(b.item));
    onUpdateItems(updated);
    
    setNewItem('');
  };

  const handleDelete = (id: string) => {
    onUpdateItems(items.filter(i => i.id !== id));
  };

  const copyToKeep = () => {
    if (items.length === 0) return;
    
    let text = `Shopping List\n\n`;

    CATEGORIES.forEach(cat => {
      const catItems = items.filter(i => i.category === cat).sort((a,b) => a.item.localeCompare(b.item));
      if (catItems.length > 0) {
        text += `--- ${cat} ---\n`;
        catItems.forEach(i => {
          text += `☐ ${i.item}\n`;
        });
        text += '\n';
      }
    });

    navigator.clipboard.writeText(text);
    window.open('https://keep.google.com/', '_blank');
  };

  return (
    <section>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-5 gap-3">
        <div className="flex flex-col">
          <h2 className="text-[10px] uppercase tracking-[0.2em] text-brand-dim font-medium m-0">
            Shopping List
          </h2>
          <span className="text-[10px] text-brand-dim mt-1 tracking-wide font-light">Pro tip: select recipes with overlapping ingredients.</span>
        </div>
        <div className="flex flex-wrap gap-4 text-[11px] tracking-widest text-brand-dim uppercase font-medium">
          {STORES.map((s, i) => (
            <React.Fragment key={s.name}>
              <a 
                href={s.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:text-brand-text transition-colors cursor-pointer text-inherit no-underline"
              >
                {s.name}
              </a>
              {i < STORES.length - 1 && <span className="opacity-30 select-none">/</span>}
            </React.Fragment>
          ))}
        </div>
      </div>
      
      <div className="bg-brand-card shadow-sm border border-brand-border rounded-md p-6 hover:border-brand-dim transition-colors">
        
        {/* Manual Add */}
        <form onSubmit={handleAddItem} className="flex flex-col sm:flex-row gap-3 mb-8">
          <input 
            type="text" 
            placeholder="Manual Entry..." 
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            className="flex-1 bg-brand-bg border border-brand-border px-4 py-2.5 rounded text-sm text-brand-text placeholder:text-brand-dim focus:outline-none focus:border-brand-accent-primary transition-colors"
          />
          <select 
            value={newCat} 
            onChange={(e) => setNewCat(e.target.value)}
            className="bg-brand-bg border border-brand-border px-4 py-2.5 rounded text-sm text-brand-text focus:outline-none focus:border-brand-accent-primary sm:w-32 cursor-pointer"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button 
            type="button" 
            onClick={() => setIsSelf(!isSelf)}
            className={`px-4 py-2.5 border rounded transition-all text-sm font-medium tracking-wide flex items-center justify-center gap-2 ${isSelf ? 'bg-brand-border border-brand-accent-secondary text-brand-text shadow-inner' : 'bg-brand-bg border-brand-border text-brand-dim hover:border-brand-dim'}`}
            title="Mark as Self"
          >
            🌿 Self
          </button>
          <button 
            type="submit" 
            className="bg-brand-text hover:bg-[#1a1a1a] border border-transparent text-brand-card px-6 py-2.5 rounded text-sm font-medium transition-colors tracking-wide shadow-sm"
          >
            Add Item
          </button>
        </form>

        {/* List Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
          {CATEGORIES.map((cat) => {
            const catItems = items.filter(i => i.category === cat);
            if (catItems.length === 0) return null; 

            return (
              <div key={cat} className="space-y-3">
                <h3 className="text-[10px] font-medium tracking-[0.2em] text-brand-dim uppercase border-b border-brand-border pb-2">
                  {cat}
                </h3>
                <ul className="space-y-2 m-0 p-0 list-none">
                  {catItems.map(item => (
                    <li key={item.id} className="flex justify-between items-center group py-1">
                      <div className="flex items-center gap-3 select-none">
                        <span className="text-sm tracking-wide text-brand-text font-light">
                          {item.item}
                        </span>
                      </div>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="text-brand-dim hover:text-[#d32f2f] opacity-0 group-hover:opacity-100 transition-colors p-1 text-[10px] uppercase tracking-widest font-medium"
                      >
                        REMOVE
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="flex justify-between items-center pt-5 border-t border-brand-border mt-2">
          {/* Custom inline confirmation instead of window.confirm */}
          <button
            onClick={() => {
              if (showConfirmClear) {
                onUpdateItems([]);
                setShowConfirmClear(false);
              } else {
                setShowConfirmClear(true);
                setTimeout(() => setShowConfirmClear(false), 3000);
              }
            }}
            disabled={items.length === 0}
            className={`text-[10px] uppercase font-medium tracking-widest transition-all disabled:opacity-30 disabled:cursor-not-allowed px-3 py-2 rounded ${
              showConfirmClear 
                ? 'font-bold text-[#9a0007] bg-red-50 hover:bg-red-100 border border-red-200' 
                : 'text-[#d32f2f] hover:text-[#9a0007] hover:bg-red-50/50'
            }`}
          >
            {showConfirmClear ? 'Click again to confirm' : 'Clear All'}
          </button>
          
          <button 
            onClick={copyToKeep}
            disabled={items.length === 0}
            className="bg-brand-text text-brand-card hover:bg-[#1a1a1a] text-sm font-medium px-8 py-3 rounded tracking-wide transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-sm flex items-center gap-2"
          >
            <span>Copy to Keep</span>
            <span className="opacity-60 text-base">↗</span>
          </button>
        </div>

      </div>
    </section>
  );
}
