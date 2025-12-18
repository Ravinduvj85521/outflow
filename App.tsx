import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Transaction } from './types';
import { Dashboard } from './components/Dashboard';
import { TransactionList } from './components/TransactionList';
import { AddTransactionModal } from './components/AddTransactionModal';
import { Settings } from './components/Settings';
import { LoadingScreen } from './components/LoadingScreen';
import { Login } from './components/Login';
import { LayoutDashboard, History, Plus, Settings as SettingsIcon, Wallet } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { db } from './services/db';
import { supabase, isSupabaseConfigured } from './services/supabaseClient';

type Tab = 'dashboard' | 'history' | 'settings';
type Theme = 'dark' | 'light';

function App() {
  const [session, setSession] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('outflow_theme') as Theme) || 'dark');
  
  // Data State
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [types, setTypes] = useState<string[]>([]);
  
  const [currency, setCurrency] = useState('Rs');
  const [isSyncing, setIsSyncing] = useState(false);
  const [configError, setConfigError] = useState<string | null>(null);

  // Modals
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Theme Sync
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('outflow_theme', theme);
  }, [theme]);

  // Auth Listener
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setConfigError("Supabase is not configured properly.");
      setIsLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (event === 'PASSWORD_RECOVERY') setIsRecoveryMode(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Data Fetcher
  useEffect(() => {
    if (session && !isRecoveryMode) {
      setIsLoading(true);
      const initApp = async () => {
        try {
          const [txData, typesData] = await Promise.all([db.getAll(), db.getTypes()]);
          setTransactions(txData);
          setTypes(typesData);
          const savedCurrency = localStorage.getItem('outflow_currency');
          if (savedCurrency) setCurrency(savedCurrency);
        } catch (error) {
          console.error("Data load failed", error);
        } finally {
          setIsLoading(false);
        }
      };
      initApp();
    }
  }, [session, isRecoveryMode]);

  const handleSaveTransaction = async (data: any) => {
    setIsSyncing(true);
    try {
      if (editingTransaction) {
        const updated = { ...editingTransaction, ...data };
        setTransactions(prev => prev.map(t => t.id === updated.id ? updated : t));
        await db.update(updated);
      } else {
        const newTx = { ...data, id: uuidv4(), createdAt: Date.now() };
        setTransactions(prev => [newTx, ...prev]);
        await db.add(newTx);
      }
    } finally {
      setIsSyncing(false);
      setEditingTransaction(null);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (window.confirm("Delete this transaction?")) {
      setTransactions(prev => prev.filter(t => t.id !== id));
      await db.delete(id);
    }
  };

  if (configError) return <div className="p-10 text-center">{configError}</div>;
  if (isLoading) return <LoadingScreen />;
  if (isRecoveryMode) return <Login initialView="update" />;
  if (!session) return <Login />;

  const existingRecipients = Array.from(new Set(transactions.map(t => t.recipient))).sort();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 max-w-screen-md mx-auto relative shadow-2xl transition-colors duration-300">
      
      {/* Header */}
      <header className="bg-slate-50 dark:bg-slate-950 px-6 pt-safe flex justify-between items-center sticky top-0 z-20 transition-colors">
        <div className="pt-6 pb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Wallet size={18} />
            </div>
            <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-500 dark:to-teal-400">
              Outflow
            </h1>
          </div>
          <div className="flex items-center gap-2 mt-0.5 ml-10">
            {isSyncing ? (
              <span className="text-[10px] text-emerald-500 animate-pulse font-semibold">Syncing...</span>
            ) : (
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">Money Given</p>
            )}
          </div>
        </div>
      </header>

      <main className="min-h-[calc(100vh-140px)]">
        {activeTab === 'dashboard' && <div className="p-4"><Dashboard transactions={transactions} currency={currency} /></div>}
        {activeTab === 'history' && (
          <TransactionList 
            transactions={transactions} 
            types={types} 
            currency={currency}
            onDelete={handleDeleteTransaction}
            onEdit={(t) => { setEditingTransaction(t); setIsTxModalOpen(true); }}
          />
        )}
        {activeTab === 'settings' && (
          <Settings 
            types={types} 
            onAddType={(t) => db.addType(t).then(setTypes)} 
            onDeleteType={(t) => db.deleteType(t).then(setTypes)}
            userEmail={session?.user?.email}
            onLogout={() => supabase.auth.signOut()}
            currency={currency}
            onSetCurrency={(c) => { setCurrency(c); localStorage.setItem('outflow_currency', c); }}
            theme={theme}
            onSetTheme={setTheme}
            recipients={existingRecipients}
            onRenameRecipient={async (o, n) => { await db.renameRecipient(o, n); setTransactions(prev => prev.map(t => t.recipient === o ? {...t, recipient: n} : t)); }}
            onDeleteRecipient={async (n) => { await db.deleteRecipientTransactions(n); setTransactions(prev => prev.filter(t => t.recipient !== n)); }}
          />
        )}
      </main>

      {activeTab !== 'settings' && (
        <button 
          onClick={() => { setEditingTransaction(null); setIsTxModalOpen(true); }}
          className="fixed bottom-24 right-6 z-30 text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/50 active:scale-90 transition-all"
        >
          <Plus size={28} />
        </button>
      )}

      <nav className="fixed bottom-0 left-0 right-0 max-w-screen-md mx-auto bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-900 flex justify-around items-center p-3 z-30 pb-safe transition-colors">
        <TabButton icon={<LayoutDashboard size={24} />} label="Home" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
        <TabButton icon={<History size={24} />} label="History" active={activeTab === 'history'} onClick={() => setActiveTab('history')} />
        <TabButton icon={<SettingsIcon size={24} />} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
      </nav>

      <AddTransactionModal 
        isOpen={isTxModalOpen} 
        onClose={() => { setIsTxModalOpen(false); setEditingTransaction(null); }} 
        onSave={handleSaveTransaction}
        availableTypes={types}
        availableRecipients={existingRecipients}
        initialData={editingTransaction}
        currency={currency}
      />
    </div>
  );
}

function TabButton({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 w-20 transition-colors ${active ? 'text-emerald-500' : 'text-slate-400 dark:text-slate-600'}`}>
      {icon}
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}

export default App;