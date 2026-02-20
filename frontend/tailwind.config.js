/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        docker: {
          blue: '#0db7ed',
          dark: '#1e1e1e',
          darker: '#0f0f0f',
          card: '#252525',
          border: '#333333',
        }
      }
    },
  },
  plugins: [],
}
