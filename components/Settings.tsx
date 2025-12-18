import React, { useState } from 'react';
import { Plus, X, Tag, User, LogOut, Coins, Sun, Moon, Users, Pencil, Trash2, Check, UserCircle } from 'lucide-react';

interface SettingsProps {
  types: string[];
  onAddType: (t: string) => void;
  onDeleteType: (t: string) => void;
  userEmail?: string;
  onLogout: () => void;
  currency: string;
  onSetCurrency: (c: string) => void;
  theme: 'dark' | 'light';
  onSetTheme: (t: 'dark' | 'light') => void;
  recipients: string[];
  onRenameRecipient: (oldName: string, newName: string) => void;
  onDeleteRecipient: (name: string) => void;
}

const CURRENCIES = [
  { symbol: 'Rs', label: 'Rupee (Rs)' },
  { symbol: '$', label: 'Dollar ($)' },
  { symbol: '€', label: 'Euro (€)' },
  { symbol: '£', label: 'Pound (£)' },
  { symbol: '¥', label: 'Yen (¥)' },
  { symbol: '₹', label: 'Rupee (₹)' },
  { symbol: '₱', label: 'Peso (₱)' },
  { symbol: 'R', label: 'Rand (R)' },
];

const AVATAR_COLORS = [
    'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
    'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
    'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400',
    'bg-cyan-100 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400',
];

export const Settings: React.FC<SettingsProps> = ({ 
  types, 
  onAddType, 
  onDeleteType, 
  userEmail, 
  onLogout,
  currency,
  onSetCurrency,
  theme,
  onSetTheme,
  recipients,
  onRenameRecipient,
  onDeleteRecipient
}) => {
  const [newType, setNewType] = useState('');
  const [editingPerson, setEditingPerson] = useState<string | null>(null);
  const [personNewName, setPersonNewName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newType.trim()) {
      onAddType(newType.trim());
      setNewType('');
    }
  };

  const startRename = (name: string) => {
    setEditingPerson(name);
    setPersonNewName(name);
  };

  const confirmRename = (oldName: string) => {
    onRenameRecipient(oldName, personNewName);
    setEditingPerson(null);
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  const isPredefined = CURRENCIES.some(c => c.symbol === currency);

  return (
    <div className="pb-24 p-4 space-y-6">
      {/* Theme Section */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300">
        <h3 className="text-slate-900 dark:text-slate-100 font-semibold flex items-center gap-2 mb-4">
          <Sun size={18} className="text-orange-500" />
          Appearance
        </h3>
        <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
           <button 
             onClick={() => onSetTheme('light')}
             className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${theme === 'light' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
           >
             <Sun size={14} /> Light
           </button>
           <button 
             onClick={() => onSetTheme('dark')}
             className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${theme === 'dark' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
           >
             <Moon size={14} /> Dark
           </button>
        </div>
      </div>

      {/* Account Section */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300">
        <h3 className="text-slate-900 dark:text-slate-100 font-semibold flex items-center gap-2 mb-4">
          <User size={18} className="text-blue-500" />
          Account
        </h3>
        
        <div className="bg-slate-50 dark:bg-slate-950 rounded-xl p-4 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue-900/20">
              <span className="font-bold text-lg">{userEmail?.[0]?.toUpperCase() || 'U'}</span>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider">Signed in as</p>
              <p className="text-sm text-slate-700 dark:text-slate-200 font-medium truncate" title={userEmail}>
                {userEmail || 'Unknown User'}
              </p>
            </div>
          </div>
        </div>

        <button 
          onClick={onLogout}
          className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 text-slate-600 dark:text-slate-300 py-3 rounded-xl text-sm font-semibold transition-all border border-slate-200 dark:border-slate-700 hover:border-red-200 dark:hover:border-red-900/50 flex items-center justify-center gap-2"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>

      {/* Recipient Management - SUPER COMPACT */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-slate-900 dark:text-slate-100 font-semibold flex items-center gap-2">
            <Users size={18} className="text-purple-500" />
            Manage People
          </h3>
          <span className="text-[10px] bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded-full font-bold uppercase">
            {recipients.length}
          </span>
        </div>
        
        <div className="max-h-60 overflow-y-auto no-scrollbar rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 divide-y divide-slate-100 dark:divide-slate-800 transition-colors">
          {recipients.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
               <UserCircle className="mx-auto mb-1 opacity-20" size={32} />
               <p className="text-[10px] italic">Empty</p>
            </div>
          ) : (
            recipients.map((name, index) => (
              <div 
                key={name} 
                className={`group flex items-center justify-between p-2 px-3 transition-colors ${
                    editingPerson === name ? 'bg-blue-50 dark:bg-blue-900/20' : 'hover:bg-white dark:hover:bg-slate-900/40'
                }`}
              >
                {editingPerson === name ? (
                  <div className="flex-1 flex gap-1.5 py-0.5">
                    <input 
                      autoFocus
                      className="flex-1 bg-white dark:bg-slate-900 border border-blue-400 dark:border-blue-600 rounded px-2 py-1 text-[11px] text-slate-800 dark:text-slate-200 focus:outline-none"
                      value={personNewName}
                      onChange={(e) => setPersonNewName(e.target.value)}
                    />
                    <button onClick={() => confirmRename(name)} className="p-1 bg-blue-600 text-white rounded"><Check size={12} /></button>
                    <button onClick={() => setEditingPerson(null)} className="p-1 bg-slate-200 dark:bg-slate-800 text-slate-500 rounded"><X size={12} /></button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-6 h-6 rounded flex items-center justify-center font-bold text-[8px] shrink-0 ${AVATAR_COLORS[index % AVATAR_COLORS.length]}`}>
                        {getInitials(name)}
                      </div>
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 truncate">{name}</span>
                    </div>
                    <div className="flex gap-0.5 shrink-0 transition-opacity">
                      <button 
                        onClick={() => startRename(name)}
                        className="p-1.5 text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 rounded transition-colors"
                      >
                        <Pencil size={12} />
                      </button>
                      <button 
                        onClick={() => onDeleteRecipient(name)}
                        className="p-1.5 text-slate-400 hover:text-red-500 dark:hover:text-red-400 rounded transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Currency Section */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300">
        <h3 className="text-slate-900 dark:text-slate-100 font-semibold flex items-center gap-2 mb-4">
          <Coins size={18} className="text-amber-500" />
          Currency
        </h3>
        
        <div className="grid grid-cols-4 gap-2 mb-3">
          {CURRENCIES.map((c) => (
            <button
              key={c.symbol}
              onClick={() => onSetCurrency(c.symbol)}
              className={`p-2 rounded-xl text-sm font-medium border transition-all ${
                currency === c.symbol
                  ? 'bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-900/20'
                  : 'bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              {c.symbol}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 focus-within:border-amber-500/50 transition-all">
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium whitespace-nowrap">Custom:</span>
            <input 
                type="text" 
                maxLength={4}
                className="bg-transparent border-none text-slate-800 dark:text-slate-200 focus:outline-none w-full font-bold"
                value={!isPredefined ? currency : ''}
                onChange={(e) => onSetCurrency(e.target.value)}
            />
        </div>
      </div>

      {/* Categories Section */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all duration-300">
        <h3 className="text-slate-900 dark:text-slate-100 font-semibold flex items-center gap-2 mb-4">
          <Tag size={18} className="text-emerald-500" />
          Categories
        </h3>
        
        <div className="flex flex-wrap gap-2 mb-6">
          {types.map(t => (
            <div key={t} className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-full text-xs font-bold border border-slate-200 dark:border-slate-700 transition-colors">
              <span>{t}</span>
              <button onClick={() => onDeleteType(t)} className="text-slate-400 hover:text-red-500 transition-colors"><X size={14} /></button>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input 
            type="text" 
            placeholder="New Category..." 
            className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-sm rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:border-transparent placeholder:text-slate-400 transition-colors"
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
          />
          <button type="submit" className="bg-emerald-600 text-white p-2 rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-900/10" disabled={!newType.trim()}><Plus size={20} /></button>
        </form>
      </div>

      <div className="bg-slate-100 dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 opacity-60 text-center transition-all duration-300">
        <h3 className="text-slate-700 dark:text-slate-400 font-semibold text-xs mb-1 uppercase tracking-widest">Outflow Tracker</h3>
        <p className="text-[10px] text-slate-500">Version 1.8.0</p>
      </div>
    </div>
  );
};