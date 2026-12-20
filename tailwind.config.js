module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  plugins: [
    require('tailwind-scrollbar-hide')
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Built around the original brand color #6A4385 (brand-600)
        brand: {
          50: '#f7f3fb',
          100: '#efe6f6',
          200: '#dfccee',
          300: '#c7a6e0',
          400: '#a87acb',
          500: '#8a58ad',
          600: '#6a4385',
          700: '#5a3872',
          800: '#4a2f5e',
          900: '#3d284d',
          950: '#26152f',
        },
        ink: {
          DEFAULT: '#18181b',
          soft: '#52525b',
          muted: '#71717a',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16,24,40,.04), 0 4px 16px -4px rgba(16,24,40,.08)',
        lift: '0 2px 4px rgba(16,24,40,.04), 0 16px 40px -12px rgba(106,67,133,.25)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      rotate: {
        '19': '19deg',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: 0, transform: 'translateY(12px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        wave: {
          '0%,100%': { transform: 'scaleY(.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .6s ease-out both',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        marquee: 'marquee 40s linear infinite',
        wave: 'wave 1.1s ease-in-out infinite',
      },
    }
  }
};
