/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './views/*.html', './js/*.js'],
  theme: {
    extend: {
      colors: {
        // Ink blue instead of the Tailwind defaults; keep in sync with src/styles.css.
        blue: {
          50: '#eef3fa', 100: '#dbe6f4', 200: '#bccfe9', 300: '#93b0da', 400: '#5d86c2',
          600: '#1d4f9e', 700: '#173f80', 800: '#143566', 900: '#102a52'
        },
        slate: { 900: '#12233f' }
      },
      fontFamily: { display: ['Bitter', 'Georgia', 'serif'] }
    }
  }
};
