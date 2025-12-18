import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Save, User, ChevronDown, Check } from 'lucide-react';
import { Transaction } from '../types';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  availableTypes: string[];
  availableRecipients: string[];
  initialData?: Transaction | null;
  currency: string;
}

const AVATAR_COLORS = [
    'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
    'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
    'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400',
    'bg-cyan-100 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400',
];

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ 
  isOpen, 
  onClose, 
  onSave, 
  availableTypes, 
  availableRecipients,
  initialData, 
  currency 
}) => {
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<string>('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Reset or populate form when opened
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setAmount(initialData.amount.toString());
        setRecipient(initialData.recipient);
        setDescription(initialData.description);
        setType(initialData.type);
        setDate(initialData.date);
      } else {
        setAmount('');
        setRecipient('');
        setDescription('');
        setType(availableTypes[0] || 'Other');
        setDate(new Date().toISOString().split('T')[0]);
      }
    }
  }, [isOpen, initialData, availableTypes]);

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !recipient) return;
    onSave({
      amount: parseFloat(amount),
      recipient: recipient.trim(),
      description,
      type,
      date,
    });
    onClose();
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  const filteredRecipients = availableRecipients.filter(r => 
    r.toLowerCase().includes(recipient.toLowerCase())
  );

  if (!isOpen) return null;

  const isEditing = !!initialData;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4 sm:p-0">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh] transition-all duration-300">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900 transition-colors">
          <h2 className="font-bold text-slate-800 dark:text-slate-100 tracking-tight">
            {isEditing ? 'Edit Outflow' : 'New Outflow'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white bg-slate-100 dark:bg-slate-800 p-1.5 rounded-full transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-6 no-scrollbar transition-colors bg-white dark:bg-slate-900">
          <form id="add-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="text-center py-4">
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-2 uppercase tracking-widest">Amount ({currency})</label>
              <div className="flex items-center justify-center gap-2">
                <span className="text-2xl font-light text-slate-400">{currency}</span>
                <input 
                  type="number" 
                  step="0.01" 
                  required 
                  autoFocus
                  className="w-40 text-4xl font-black text-slate-900 dark:text-white border-b-2 border-slate-100 dark:border-slate-800 focus:border-emerald-500 outline-none py-1 bg-transparent text-center transition-all placeholder:text-slate-200 dark:placeholder:text-slate-800"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="relative" ref={dropdownRef}>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-2">
                   <User size={14} className="text-emerald-500" /> Recipient
                </label>
                <div className="relative group">
                  <input 
                    type="text" 
                    required 
                    autoComplete="off"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-4 pr-10 py-3 text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:outline-none transition-all"
                    placeholder="Who is receiving this?"
                    value={recipient}
                    onFocus={() => setIsDropdownOpen(true)}
                    onChange={(e) => {
                      setRecipient(e.target.value);
                      setIsDropdownOpen(true);
                    }}
                  />
                  <button 
                    type="button"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-500 transition-colors"
                  >
                    <ChevronDown size={18} className={`transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown List */}
                  {isDropdownOpen && (availableRecipients.length > 0) && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 max-h-48 overflow-y-auto no-scrollbar py-2 animate-in fade-in zoom-in-95 duration-200">
                      {filteredRecipients.length > 0 ? (
                        filteredRecipients.map((name, index) => (
                          <button
                            key={name}
                            type="button"
                            className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                            onClick={() => {
                              setRecipient(name);
                              setIsDropdownOpen(false);
                            }}
                          >
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[10px] shrink-0 ${AVATAR_COLORS[index % AVATAR_COLORS.length]}`}>
                              {getInitials(name)}
                            </div>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex-1 truncate">{name}</span>
                            {recipient === name && <Check size={14} className="text-emerald-500" />}
                          </button>
                        ))
                      ) : (
                        <div className="px-4 py-3 text-[11px] text-slate-400 italic flex items-center gap-2">
                          <Plus size={12} /> Press Enter to add "{recipient}" as a new recipient
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">Category</label>
                  <select 
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-3 text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:outline-none transition-all appearance-none cursor-pointer"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    {availableTypes.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">Date</label>
                  <input 
                    type="date" 
                    required 
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:outline-none dark:[color-scheme:dark] transition-all"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">Note (Optional)</label>
                <textarea 
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-sm text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:outline-none resize-none h-24 transition-all placeholder:text-slate-300 dark:placeholder:text-slate-700"
                  placeholder="What was this for?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
          </form>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors">
          <button 
            type="submit" 
            form="add-form"
            className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-900/10 hover:bg-emerald-500 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
          >
            {isEditing ? <Save size={20} /> : <Plus size={20} />} 
            <span className="tracking-tight">{isEditing ? 'Save Changes' : 'Confirm Outflow'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};