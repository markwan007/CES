import React, { createContext, useContext, useState, useEffect } from 'react';

interface SavedContextType {
  savedIds: string[];
  toggleSaved: (id: string) => void;
  clearSaved: () => void;
  isSaved: (id: string) => boolean;
}

const SavedContext = createContext<SavedContextType | undefined>(undefined);

export const SavedProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    // Initialize from local storage
    try {
      const stored = localStorage.getItem('ces_lite_saved_ids');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error("Failed to load saved items", e);
      return [];
    }
  });

  useEffect(() => {
    // Sync to local storage whenever savedIds changes
    try {
      localStorage.setItem('ces_lite_saved_ids', JSON.stringify(savedIds));
    } catch (e) {
      console.error("Failed to save items", e);
    }
  }, [savedIds]);

  const toggleSaved = (id: string) => {
    setSavedIds(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id) 
        : [...prev, id]
    );
  };

  const clearSaved = () => {
    setSavedIds([]);
  };

  const isSaved = (id: string) => savedIds.includes(id);

  return (
    <SavedContext.Provider value={{ savedIds, toggleSaved, clearSaved, isSaved }}>
      {children}
    </SavedContext.Provider>
  );
};

export const useSaved = () => {
  const context = useContext(SavedContext);
  if (!context) {
    throw new Error('useSaved must be used within a SavedProvider');
  }
  return context;
};
