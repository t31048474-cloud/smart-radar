/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        radar: {
          bg: '#0B1120',
          card: '#0F172A',
          cardLight: '#1E293B',
          border: '#334155',
          neon: '#22C55E',
          neonHover: '#16A34A',
          neonGlow: 'rgba(34, 197, 94, 0.35)',
          amber: '#F59E0B',
          rose: '#F43F5E',
          cyan: '#06B6D4',
          purple: '#A855F7',
          gray: '#94A3B8',
          text: '#F8FAFC',
          muted: '#64748B',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'orbit-spin': 'spin 30s linear infinite',
        'orbit-spin-reverse': 'spin 45s linear infinite reverse',
        'ping-slow': 'ping 2.5s cubic-bezier(0, 0, 0.2, 1) infinite',
        'laser-scan': 'scan 2s ease-in-out infinite',
      },
      keyframes: {
        scan: {
          '0%, 100%': { transform: 'translateY(0%)', opacity: '0.9' },
          '50%': { transform: 'translateY(220px)', opacity: '1' },
        }
      },
      boxShadow: {
        'neon': '0 0 20px -3px rgba(34, 197, 94, 0.45), 0 0 10px -2px rgba(34, 197, 94, 0.25)',
        'neon-sm': '0 0 10px -2px rgba(34, 197, 94, 0.4)',
        'neon-lg': '0 0 35px -5px rgba(34, 197, 94, 0.55)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'card-glow': '0 10px 30px -10px rgba(15, 23, 42, 0.8)',
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [],
}
