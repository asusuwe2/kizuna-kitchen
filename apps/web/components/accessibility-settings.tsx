'use client';

import { useEffect, useState } from 'react';
import { EyeIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function AccessibilitySettings() {
  const [highContrast, setHighContrast] = useState(false);
  const [ready, setReady] = useState(false);

  // Read the saved setting first, so the write effect cannot overwrite it.
  useEffect(() => {
    try {
      const raw = localStorage.getItem('kk-a11y');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.highContrast === 'boolean') setHighContrast(parsed.highContrast);
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.classList.toggle('high-contrast', highContrast);
    try {
      localStorage.setItem('kk-a11y', JSON.stringify({ highContrast }));
    } catch {}
  }, [ready, highContrast]);

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-pressed={highContrast}
      aria-label="Kontras tinggi"
      onClick={() => setHighContrast((v) => !v)}
      className="icon-float"
    >
      <EyeIcon />
    </Button>
  );
}
