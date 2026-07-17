import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-primary': 'var(--bg-primary)',
        'bg-secondary': 'var(--bg-secondary)',
        'bg-tertiary': 'var(--bg-tertiary)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-tertiary': 'var(--text-tertiary)',
        'border-color': 'var(--border-color)',
        accent: 'var(--accent-color)',
        'accent-hover': 'var(--accent-hover)',
        error: 'var(--error-color)',
        success: 'var(--success-color)',
        warning: 'var(--warning-color)',
        'user-message-bg': 'var(--user-message-bg)',
        'user-message-text': 'var(--user-message-text)',
        'sidebar-bg': 'var(--sidebar-bg)',
        'card-bg': 'var(--card-bg)',
        'input-bg': 'var(--input-bg)',
        'input-border': 'var(--input-border)',
        'hover-bg': 'var(--hover-bg)',
        'skeleton-bg': 'var(--skeleton-bg)',
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
} satisfies Config;
