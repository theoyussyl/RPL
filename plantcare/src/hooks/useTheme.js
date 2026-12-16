import { useEffect, useState } from 'react';
import { getTheme, saveTheme } from '../services/storage';

// Tema aktif: dipasang ke <html data-theme> dan disimpan di storage
export default function useTheme() {
  const [theme, setTheme] = useState(getTheme);
  useEffect(() => { document.documentElement.dataset.theme = theme; saveTheme(theme); }, [theme]);
  return [theme, setTheme];
}
