import { createClient } from '@supabase/supabase-js';
import { Presentation, UserKeys } from '../types';

const LOCAL_STORAGE_KEYS_KEY = 'presentation-ai:keys';
const LOCAL_STORAGE_PRESENTATIONS_KEY = 'presentation-ai:presentations';

// Retrieve keys from LocalStorage (safely in SSR context)
export function getUserKeys(): UserKeys {
  if (typeof window === 'undefined') {
    return {
      openRouterKey: '',
      openRouterModel: 'google/gemini-2.5-flash',
      unsplashKey: '',
      pexelsKey: '',
      supabaseUrl: '',
      supabaseAnonKey: '',
      useSupabase: false,
    };
  }

  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEYS_KEY);
    if (data) {
      const keys = JSON.parse(data);
      return {
        openRouterKey: keys.openRouterKey || '',
        openRouterModel: keys.openRouterModel || 'google/gemini-2.5-flash',
        unsplashKey: keys.unsplashKey || '',
        pexelsKey: keys.pexelsKey || '',
        supabaseUrl: keys.supabaseUrl || '',
        supabaseAnonKey: keys.supabaseAnonKey || '',
        useSupabase: !!keys.useSupabase,
      };
    }
  } catch (e) {
    console.error('Error loading API keys:', e);
  }

  // Fallback to env vars if available
  return {
    openRouterKey: '',
    openRouterModel: 'google/gemini-2.5-flash',
    unsplashKey: '',
    pexelsKey: '',
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    useSupabase: !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  };
}

export function saveUserKeys(keys: UserKeys): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_STORAGE_KEYS_KEY, JSON.stringify(keys));
  }
}

// Get Supabase Client if configured
function getSupabaseClient() {
  const keys = getUserKeys();
  const url = keys.supabaseUrl || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = keys.supabaseAnonKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const enabled = keys.useSupabase || (!!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (enabled && url && key) {
    try {
      return createClient(url, key);
    } catch (e) {
      console.error('Failed to initialize Supabase client:', e);
    }
  }
  return null;
}

// Database Service operations
export async function listPresentations(): Promise<Presentation[]> {
  const supabase = getSupabaseClient();
  
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('presentations')
        .select('*')
        .order('updatedAt', { ascending: false });

      if (!error && data) {
        return data as Presentation[];
      }
      console.warn('Supabase read failed, falling back to LocalStorage:', error);
    } catch (e) {
      console.warn('Supabase query exception, falling back to LocalStorage:', e);
    }
  }

  // LocalStorage fallback
  return getLocalPresentations();
}

export async function getPresentation(id: string): Promise<Presentation | null> {
  const supabase = getSupabaseClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('presentations')
        .select('*')
        .eq('id', id)
        .single();

      if (!error && data) {
        return data as Presentation;
      }
    } catch (e) {
      console.warn('Supabase get exception, checking LocalStorage:', e);
    }
  }

  const localList = getLocalPresentations();
  return localList.find((p) => p.id === id) || null;
}

export async function savePresentation(presentation: Presentation): Promise<Presentation> {
  const supabase = getSupabaseClient();
  const updatedPresentation = {
    ...presentation,
    updatedAt: new Date().toISOString(),
  };

  // Always save to local storage as double-backup
  saveLocalPresentation(updatedPresentation);

  if (supabase) {
    try {
      const { error } = await supabase
        .from('presentations')
        .upsert(updatedPresentation);

      if (error) {
        console.warn('Supabase upsert failed, presentation saved locally only:', error);
      }
    } catch (e) {
      console.warn('Supabase save exception, presentation saved locally only:', e);
    }
  }

  return updatedPresentation;
}

export async function deletePresentation(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  
  // Delete from local storage
  deleteLocalPresentation(id);

  if (supabase) {
    try {
      const { error } = await supabase
        .from('presentations')
        .delete()
        .eq('id', id);

      if (error) {
        console.warn('Supabase delete failed:', error);
        return false;
      }
    } catch (e) {
      console.warn('Supabase delete exception:', e);
      return false;
    }
  }

  return true;
}

// Local Storage Helper Methods
function getLocalPresentations(): Presentation[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_PRESENTATIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Error reading from localStorage:', e);
    return [];
  }
}

function saveLocalPresentation(presentation: Presentation): void {
  if (typeof window === 'undefined') return;
  try {
    const presentations = getLocalPresentations();
    const index = presentations.findIndex((p) => p.id === presentation.id);
    
    if (index >= 0) {
      presentations[index] = presentation;
    } else {
      presentations.unshift(presentation);
    }
    
    localStorage.setItem(LOCAL_STORAGE_PRESENTATIONS_KEY, JSON.stringify(presentations));
  } catch (e) {
    console.error('Error saving to localStorage:', e);
  }
}

function deleteLocalPresentation(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const presentations = getLocalPresentations();
    const filtered = presentations.filter((p) => p.id !== id);
    localStorage.setItem(LOCAL_STORAGE_PRESENTATIONS_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Error deleting from localStorage:', e);
  }
}
