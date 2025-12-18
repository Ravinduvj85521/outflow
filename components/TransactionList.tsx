import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { Search, Filter, Trash2, Pencil, Calendar, ChevronDown, ChevronUp, X as CloseIcon } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  types: string[];
  currency: string;
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions, types, currency, onDelete, onEdit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterMonth, setFilterMonth] = useState<string>('ALL');
  const [isFilterVisible, setIsFilterVisible] = useState(false);

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    transactions.forEach(t => {
      const dateStr = t.date.split('T')[0]; 
      if (dateStr.length >= 7) {
        months.add(dateStr.substring(0, 7));
      }
    });
    return Array.from(months).sort().reverse(); 
  }, [transactions]);

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleString('default', { month: 'short', year: 'numeric' });
  };

  const filtered = transactions.filter(t => {
    const matchesSearch = t.recipient.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'ALL' || t.type === filterType;
    const matchesMonth = filterMonth === 'ALL' || t.date.startsWith(filterMonth);
    return matchesSearch && matchesType && matchesMonth;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const activeFiltersCount = (searchTerm ? 1 : 0) + (filterType !== 'ALL' ? 1 : 0) + (filterMonth !== 'ALL' ? 1 : 0);

  return (
    <div className="pb-24">
      <div className="bg-slate-50 dark:bg-slate-950 sticky top-0 z-10 border-b border-slate-200 dark:border-slate-900 transition-colors">
        {/* Compact Header for Toggle */}
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">History</h3>
            {activeFiltersCount > 0 && (
              <span className="bg-emerald-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-black">
                {activeFiltersCount}
              </span>
            )}
          </div>
          <button 
            onClick={() => setIsFilterVisible(!isFilterVisible)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              isFilterVisible 
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200' 
                : 'text-slate-400 hover:text-emerald-500'
            }`}
          >
            <Search size={14} />
            {isFilterVisible ? 'Hide Search' : 'Search & Filter'}
            {isFilterVisible ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>

        {/* Collapsible Search/Filter Section */}
        {isFilterVisible && (
          <div className="px-4 pb-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
              <input 
                type="text" 
                placeholder="Search recipient or note..." 
                className="w-full pl-9 pr-10 py-2.5 bg-white dark:bg-slate-900 rounded-xl text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-400 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <CloseIcon size={14} />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <select 
                  className="w-full appearance-none bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 pl-9 pr-8 py-2 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-colors cursor-pointer"
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                >
                  <option value="ALL">All Time</option>
                  {availableMonths.map(m => (
                    <option key={m} value={m}>{formatMonth(m)}</option>
                  ))}
                </select>
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              </div>

              <div className="relative flex-1">
                <select 
                  className="w-full appearance-none bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 pl-9 pr-8 py-2 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-colors cursor-pointer"
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <option value="ALL">All Categories</option>
                  {types.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3 p-4">
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <Search className="mx-auto mb-3 opacity-20" size={48} />
            <p className="text-sm font-medium italic">No entries found matching filters</p>
            <button 
              onClick={() => {setSearchTerm(''); setFilterType('ALL'); setFilterMonth('ALL');}}
              className="mt-4 text-emerald-600 text-xs font-bold"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          filtered.map(t => (
            <div key={t.id} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm flex justify-between items-center group transition-all hover:border-emerald-200 dark:hover:border-emerald-900/50">
              <div className="flex-1 min-w-0 pr-4">
                <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 truncate">{t.recipient}</h4>
                    <span className="block font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        -{currency}{t.amount.toLocaleString()}
                    </span>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
                    <span className="truncate mr-2 italic">{t.description || 'No description'}</span>
                    <div className="flex items-center gap-2 shrink-0">
                         <span className="font-medium whitespace-nowrap">{new Date(t.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</span>
                         <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded text-[10px] uppercase font-bold border border-slate-200 dark:border-slate-700">
                            {t.type}
                        </span>
                    </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button onClick={() => onEdit(t)} className="text-slate-400 hover:text-blue-500 p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
                    <Pencil size={16} />
                </button>
                <button onClick={() => onDelete(t.id)} className="text-slate-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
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