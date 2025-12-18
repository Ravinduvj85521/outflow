import React, { useMemo } from 'react';
import { WishlistItem } from '../types';
import { Trash2, ExternalLink, Check, ShoppingBag } from 'lucide-react';

interface WishlistProps {
  items: WishlistItem[];
  currency: string;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

export const Wishlist: React.FC<WishlistProps> = ({ items, currency, onDelete, onToggle }) => {
  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      if (a.isAcquired === b.isAcquired) {
        // Sort by priority logic (High > Medium > Low)
        const pMap = { High: 3, Medium: 2, Low: 1 };
        return pMap[b.priority] - pMap[a.priority];
      }
      return a.isAcquired ? 1 : -1; // Acquired items at bottom
    });
  }, [items]);

  const totalValue = items.filter(i => !i.isAcquired).reduce((sum, i) => sum + i.price, 0);

  return (
    <div className="pb-24 space-y-6">
      {/* Summary Card */}
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-lg relative overflow-hidden">
         <div className="absolute right-0 top-0 w-32 h-32 bg-purple-500/10 rounded-bl-full -mr-4 -mt-4"></div>
         <div className="relative z-10">
            <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Total Wishlist Value</h3>
            <div className="text-3xl font-bold text-white flex items-baseline gap-1">
              {currency}{totalValue.toLocaleString()}
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {items.filter(i => !i.isAcquired).length} items to go
            </p>
         </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {sortedItems.length === 0 ? (
          <div className="text-center py-10 text-slate-600">
            <ShoppingBag className="mx-auto mb-2 opacity-20" size={48} />
            <p>Your wishlist is empty.</p>
          </div>
        ) : (
          sortedItems.map(item => (
            <div 
              key={item.id} 
              className={`bg-slate-900 p-4 rounded-xl border transition-all group ${
                item.isAcquired ? 'border-emerald-900/30 opacity-60' : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => onToggle(item.id)}
                  className={`mt-1 w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                    item.isAcquired 
                      ? 'bg-emerald-500 border-emerald-500 text-white' 
                      : 'border-slate-600 text-transparent hover:border-emerald-500'
                  }`}
                >
                  <Check size={14} strokeWidth={3} />
                </button>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <h4 className={`font-medium truncate ${item.isAcquired ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                      {item.name}
                    </h4>
                    <span className="font-semibold text-slate-300 whitespace-nowrap ml-2">
                      {currency}{item.price.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[10px] px-2 py-0.5 rounded font-medium uppercase border ${
                      item.priority === 'High' ? 'bg-red-900/20 text-red-400 border-red-900/30' :
                      item.priority === 'Medium' ? 'bg-blue-900/20 text-blue-400 border-blue-900/30' :
                      'bg-slate-800 text-slate-400 border-slate-700'
                    }`}>
                      {item.priority}
                    </span>
                    
                    {item.link && (
                      <a 
                        href={item.link} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-xs text-slate-500 hover:text-purple-400 flex items-center gap-1"
                      >
                        <ExternalLink size={12} />
                        Link
                      </a>
                    )}
                  </div>
                </div>

                <button 
                  onClick={() => onDelete(item.id)}
                  className="text-slate-600 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-800 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};