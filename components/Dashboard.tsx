import React, { useMemo, useState } from 'react';
import { Transaction } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { ArrowUpRight, TrendingUp, Calendar, User, ChevronRight, X, Clock, Tag } from 'lucide-react';

interface DashboardProps {
  transactions: Transaction[];
  currency: string;
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'];
const AVATAR_COLORS = [
    'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
    'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
    'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400',
    'bg-cyan-100 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400',
];

interface TransactionsDetailModalProps {
  title: string;
  type: 'recipient' | 'category';
  transactions: Transaction[];
  currency: string;
  onClose: () => void;
}

const TransactionsDetailModal: React.FC<TransactionsDetailModalProps> = ({ title, type, transactions, currency, onClose }) => {
  const filtered = transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const total = filtered.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4 sm:p-0 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[85vh] transition-colors">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${type === 'recipient' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'}`}>
              {type === 'recipient' ? <User size={14} /> : <Tag size={14} />}
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 leading-tight">{title}</h3>
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Entries for this {type}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X size={20} />
          </button>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950 p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Value</span>
          <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">{currency}{total.toLocaleString()}</span>
        </div>

        <div className="overflow-y-auto p-4 space-y-3 no-scrollbar flex-1 bg-white dark:bg-slate-900 transition-colors">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-slate-400 italic text-sm">No transactions found.</div>
          ) : (
            filtered.map(t => (
              <div key={t.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <div className="min-w-0 pr-4">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    {type === 'category' && <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 truncate">{t.recipient}</span>}
                    {type === 'recipient' && <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-tight">{t.type}</span>}
                  </div>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{t.description || 'No description'}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock size={10} className="text-slate-400" />
                    <span className="text-[10px] text-slate-400 font-medium">
                      {new Date(t.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-slate-900 dark:text-white">-{currency}{t.amount.toLocaleString()}</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
          <button 
            onClick={onClose}
            className="w-full py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-sm font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export const Dashboard: React.FC<DashboardProps> = ({ transactions, currency }) => {
  const [filterMonth, setFilterMonth] = useState<string>('ALL');
  const [selectedRecipient, setSelectedRecipient] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    transactions.forEach(t => {
      const dateStr = t.date.split('T')[0];
      if (dateStr.length >= 7) {
        months.add(dateStr.substring(0, 7)); // YYYY-MM
      }
    });
    return Array.from(months).sort().reverse();
  }, [transactions]);

  const formatMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleString('default', { month: 'short', year: 'numeric' });
  };

  const filteredTransactions = useMemo(() => {
    if (filterMonth === 'ALL') return transactions;
    return transactions.filter(t => t.date.startsWith(filterMonth));
  }, [transactions, filterMonth]);

  const summary = useMemo(() => {
    const data = filteredTransactions;
    const totalGiven = data.reduce((sum, t) => sum + t.amount, 0);
    const count = data.length;
    
    const byTypeRaw = data.reduce((acc, t) => {
      acc[t.type] = (acc[t.type] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

    const byTypeData = Object.keys(byTypeRaw).map(key => ({
      name: key,
      value: byTypeRaw[key]
    }));

    const byRecipientRaw = data.reduce((acc, t) => {
      acc[t.recipient] = (acc[t.recipient] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);
    
    const topRecipients = Object.entries(byRecipientRaw)
      .sort((a, b) => (b[1] as number) - (a[1] as number))
      .slice(0, 5)
      .map(([name, value]) => ({ name, value }));

    return { totalGiven, count, byTypeData, topRecipients };
  }, [filteredTransactions]);

  const maxRecipientValue = useMemo(() => {
    if (summary.topRecipients.length === 0) return 0;
    return Math.max(...summary.topRecipients.map(r => r.value));
  }, [summary.topRecipients]);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <h2 className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-widest">
          {filterMonth === 'ALL' ? 'Total Portfolio' : `${formatMonth(filterMonth)} Statistics`}
        </h2>
        <div className="relative group">
          <select 
            className="appearance-none bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 pl-9 pr-8 py-2 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all cursor-pointer shadow-sm hover:border-slate-300 dark:hover:border-slate-700"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
          >
            <option value="ALL">All Time</option>
            {availableMonths.map(m => (
              <option key={m} value={m}>{formatMonth(m)}</option>
            ))}
          </select>
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-hover:text-emerald-500 transition-colors" size={14} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group transition-all">
          <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 mb-2 relative z-10">
            <ArrowUpRight size={18} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Given</span>
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white relative z-10 tracking-tight">
            <span className="text-lg font-medium mr-1 text-slate-400">{currency}</span>
            {summary.totalGiven.toLocaleString()}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group transition-all">
          <div className="absolute right-0 top-0 w-24 h-24 bg-blue-500/5 dark:bg-blue-500/10 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
          <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 mb-2 relative z-10">
            <TrendingUp size={18} />
            <span className="text-[10px] font-bold uppercase tracking-wider">Entries</span>
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-white relative z-10 tracking-tight">
            {summary.count}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Donut Chart - Left Column */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col items-center">
          <h3 className="w-full text-slate-800 dark:text-slate-100 text-xs font-bold uppercase tracking-wider mb-6 flex items-center justify-between">
            Category Split
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
          </h3>
          <div className="h-64 w-full relative">
            {summary.byTypeData.length > 0 ? (
              <>
                {/* Center Label for Donut */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-widest">Total</span>
                  <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{currency}{summary.totalGiven.toLocaleString()}</span>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={summary.byTypeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="none"
                      onClick={(data) => setSelectedCategory(data.name)}
                      className="cursor-pointer active:scale-95 transition-transform"
                    >
                      {summary.byTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => [`${currency}${value.toLocaleString()}`, 'Amount']}
                      contentStyle={{ backgroundColor: '#1e293b', color: '#f8fafc', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.3)' }}
                      itemStyle={{ color: '#f8fafc', fontWeight: 'bold' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                No data available
              </div>
            )}
          </div>
          {summary.byTypeData.length > 0 && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 w-full mt-4">
              {summary.byTypeData.map((entry, index) => (
                <button 
                  key={entry.name} 
                  onClick={() => setSelectedCategory(entry.name)}
                  className="flex items-center text-[11px] font-medium text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg border border-slate-100 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-900 transition-all text-left"
                >
                  <span className="w-2 h-2 rounded-full mr-2 shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                  <span className="truncate">{entry.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Custom Top Recipients List - Right Column */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-slate-800 dark:text-slate-100 text-xs font-bold uppercase tracking-wider">Top Recipients</h3>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Ranked by volume</span>
          </div>
          
          <div className="space-y-6">
            {summary.topRecipients.length > 0 ? (
              summary.topRecipients.map((rec, index) => {
                const percentage = (rec.value / maxRecipientValue) * 100;
                return (
                  <div 
                    key={rec.name} 
                    className="group relative cursor-pointer active:scale-[0.98] transition-all"
                    onClick={() => setSelectedRecipient(rec.name)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs shadow-sm transition-transform group-hover:scale-105 ${AVATAR_COLORS[index % AVATAR_COLORS.length]}`}>
                          {getInitials(rec.name)}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 group-hover:text-emerald-500 transition-colors">{rec.name}</h4>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">{currency}{rec.value.toLocaleString()} total</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1">
                          <span className="text-[10px] text-slate-400 font-normal">Rank</span> #{index + 1}
                        </div>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
                      <div 
                        className="absolute h-full left-0 top-0 bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(16,185,129,0.3)]"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-20 flex flex-col items-center justify-center text-center opacity-40">
                <User size={32} className="mb-2 text-slate-300" />
                <p className="text-xs text-slate-500 font-medium italic">Your circle is quiet right now</p>
              </div>
            )}
          </div>

          {summary.topRecipients.length > 0 && (
            <p className="text-center mt-8 text-[10px] text-slate-400 font-medium uppercase tracking-widest animate-pulse">
              Click a person to see entries
            </p>
          )}
        </div>
      </div>

      {/* Popups */}
      {selectedRecipient && (
        <TransactionsDetailModal 
          title={selectedRecipient}
          type="recipient"
          transactions={filteredTransactions.filter(t => t.recipient === selectedRecipient)}
          currency={currency}
          onClose={() => setSelectedRecipient(null)}
        />
      )}
      
      {selectedCategory && (
        <TransactionsDetailModal 
          title={selectedCategory}
          type="category"
          transactions={filteredTransactions.filter(t => t.type === selectedCategory)}
          currency={currency}
          onClose={() => setSelectedCategory(null)}
        />
      )}
    </div>
  );
};