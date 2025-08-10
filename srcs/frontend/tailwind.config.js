/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.ts"],
  theme: {
    extend: {
      fontFamily: {
        mono: ['Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 8px rgba(0, 255, 255, 0.5), 0 0 20px rgba(0, 255, 255, 0.3)',
        'glow-pink': '0 0 8px rgba(236, 72, 153, 0.5), 0 0 20px rgba(236, 72, 153, 0.3)',
        'glow-purple': '0 0 8px rgba(168, 85, 247, 0.5), 0 0 20px rgba(168, 85, 247, 0.3)',
        'glow-red': '0 0 8px rgba(239, 68, 68, 0.5), 0 0 20px rgba(239, 68, 68, 0.3)',
        'glow-orange': '0 0 15px rgba(249, 115, 22, 0.6), 0 0 8px rgba(239, 68, 68, 0.4)',

      },
      animation: {
        aurora: 'aurora 8s ease-in-out infinite',
      },
      keyframes: {
        aurora: {
          '0%, 100%': { transform: 'translateX(10%) translateY(5%) scale(1.1)' },
          '50%': { transform: 'translateX(-10%) translateY(-5%) scale(0.9)' },
        },
      }
    },
  },
  plugins: [],
};
