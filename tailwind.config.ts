import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#111827',
        muted: '#6B7280',
        panel: '#F8FAFC',
        line: '#E5E7EB',
        brand: '#2563EB',
        warn: '#D97706',
        good: '#059669'
      }
    },
  },
  plugins: [],
};

export default config;
