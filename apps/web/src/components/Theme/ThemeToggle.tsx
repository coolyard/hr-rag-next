import { type FC, useCallback, useEffect, useRef, useState } from 'react';

import { type ThemeMode } from '@/lib/theme-context';
import { useTheme } from '@/hooks/useTheme';

const MODE_ICONS: Record<ThemeMode, string> = {
  light: '☼',
  dark: '☾',
  system: '◐',
};

const MODE_LABELS: Record<ThemeMode, string> = {
  light: '浅色',
  dark: '深色',
  system: '跟随系统',
};

const MODE_ORDER: ThemeMode[] = ['light', 'dark', 'system'];

export const ThemeToggle: FC = () => {
  const { mode, setMode } = useTheme();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);

  const handleToggle = useCallback(() => {
    setOpen((prev) => !prev);
  }, []);

  const handleSelect = useCallback(
    (m: ThemeMode) => {
      setMode(m);
      setOpen(false);
    },
    [setMode],
  );

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        className="w-8 h-8 flex items-center justify-center rounded text-base cursor-pointer border-none bg-transparent text-text-primary hover:bg-hover-bg"
        onClick={handleToggle}
        type="button"
        aria-label="切换主题"
      >
        {mounted ? MODE_ICONS[mode] : '◐'}
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 bg-card-bg border border-border-color rounded shadow-md z-50 min-w-[120px]">
          {MODE_ORDER.map((m) => (
            <button
              key={m}
              className={`flex items-center gap-2 w-full px-3 py-2 text-sm border-none bg-transparent cursor-pointer whitespace-nowrap ${
                m === mode
                  ? 'text-accent bg-accent/5'
                  : 'text-text-primary hover:bg-hover-bg'
              }`}
              onClick={() => {
                handleSelect(m);
              }}
              type="button"
            >
              <span>{MODE_ICONS[m]}</span>
              <span>{MODE_LABELS[m]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
