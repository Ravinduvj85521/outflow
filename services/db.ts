import { Transaction } from '../types';
import { supabase } from './supabaseClient';

const DEFAULT_TYPES = ['Gift', 'Payment', 'Charity', 'Expense'];

export const db = {
  // --- Transactions ---

  async getAll(): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false });

    if (error) {
      console.error('Error fetching transactions:', error);
      return [];
    }
    return data as Transaction[];
  },

  async add(transaction: Transaction): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .insert([transaction])
      .select()
      .single();

    if (error) {
      console.error('Error adding transaction:', error);
      throw error;
    }
    return data as Transaction;
  },

  async update(transaction: Transaction): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .update(transaction)
      .eq('id', transaction.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
    return data as Transaction;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  },

  // --- Recipient Management ---

  async renameRecipient(oldName: string, newName: string): Promise<void> {
    const { error } = await supabase
      .from('transactions')
      .update({ recipient: newName })
      .eq('recipient', oldName);

    if (error) {
      console.error('Error renaming recipient:', error);
      throw error;
    }
  },

  async deleteRecipientTransactions(name: string): Promise<void> {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('recipient', name);

    if (error) {
      console.error('Error deleting recipient transactions:', error);
      throw error;
    }
  },

  // --- Types (Settings) ---

  async getTypes(): Promise<string[]> {
    const { data, error } = await supabase
      .from('categories')
      .select('name');

    if (error) {
      console.error('Error fetching types:', error);
      return DEFAULT_TYPES;
    }

    const customTypes = data.map((d: any) => d.name);
    // Merge defaults with custom types, removing duplicates
    return Array.from(new Set([...DEFAULT_TYPES, ...customTypes]));
  },

  async addType(newType: string): Promise<string[]> {
    const { error } = await supabase
      .from('categories')
      .insert([{ name: newType }]);

    if (error) console.error('Error adding type:', error);
    
    return this.getTypes();
  },

  async deleteType(typeToDelete: string): Promise<string[]> {
    // We only delete from custom categories table
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('name', typeToDelete);

    if (error) console.error('Error deleting type:', error);

    return this.getTypes();
  }
};