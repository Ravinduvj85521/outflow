import React, { useState } from 'react';
import { X, Plus, Star } from 'lucide-react';
import { WishlistItem } from '../types';

interface AddWishModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (item: Omit<WishlistItem, 'id' | 'createdAt' | 'isAcquired'>) => void;
  currency: string;
}

export const AddWishModal: React.FC<AddWishModalProps> = ({ isOpen, onClose, onAdd, currency }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [link, setLink] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      name,
      price: parseFloat(price) || 0,
      priority,
      link
    });
    
    // Reset and close
    setName('');
    setPrice('');
    setPriority('Medium');
    setLink('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4 sm:p-0">
      <div className="bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-800 overflow-hidden flex flex-col mb-4 sm:mb-0">
         <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900">
            <h2 className="font-semibold text-slate-100 flex items-center gap-2">
               <Star size={18} className="text-purple-500" />
               Add New Wish
            </h2>
            <button onClick={onClose} className="text-slate-400 hover:text-white bg-slate-800 p-1 rounded-full">
              <X size={20} />
            </button>
         </div>
         
         <div className="p-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Item Name</label>
                <input 
                  type="text" 
                  placeholder="What do you want?" 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder:text-slate-600"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <div className="flex gap-4">
                 <div className="flex-1">
                    <label className="block text-xs font-medium text-slate-500 mb-1">Price ({currency})</label>
                    <div className="relative">
                        <input 
                        type="number" 
                        placeholder="0.00" 
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder:text-slate-600"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        />
                    </div>
                 </div>
                 <div className="w-1/3">
                    <label className="block text-xs font-medium text-slate-500 mb-1">Priority</label>
                    <select 
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as any)}
                      className="w-full h-[46px] bg-slate-950 border border-slate-800 rounded-xl px-2 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 appearance-none text-center"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Med</option>
                      <option value="High">High</option>
                    </select>
                 </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Link (Optional)</label>
                <input 
                  type="url" 
                  placeholder="https://..." 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder:text-slate-600"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-purple-900/20 mt-2"
              >
                <Plus size={18} />
                Add to Wishlist
              </button>
            </form>
         </div>
      </div>
    </div>
  );
};