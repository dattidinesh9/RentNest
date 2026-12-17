/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#12233f',
        sky: '#4389e8',
        mist: '#f4f7fb',
        ink: '#17243a'
      },
      boxShadow: { card: '0 8px 26px rgba(24, 45, 80, 0.06)' },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] }
    }
  },
  plugins: []
};
