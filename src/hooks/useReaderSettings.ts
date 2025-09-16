import { useState, useEffect } from 'react';

export type ReaderMode = 'horizontal' | 'vertical';

export const useReaderSettings = () => {
  const [readerMode, setReaderMode] = useState<ReaderMode>('horizontal');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load saved settings from localStorage
    try {
      const savedMode = localStorage.getItem('reader-mode') as ReaderMode;
      if (savedMode && (savedMode === 'horizontal' || savedMode === 'vertical')) {
        setReaderMode(savedMode);
      }
    } catch (error) {
      console.error('Error loading reader settings:', error);
    }
    setLoading(false);
  }, []);

  const updateReaderMode = (mode: ReaderMode) => {
    setReaderMode(mode);
    try {
      localStorage.setItem('reader-mode', mode);
    } catch (error) {
      console.error('Error saving reader settings:', error);
    }
  };

  return {
    readerMode,
    updateReaderMode,
    loading
  };
};