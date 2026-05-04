/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        admin: {
          bg: '#0a0a0a',
          sidebar: '#121212',
          primary: '#7c3aed', // Purple
          secondary: '#1d4ed8', // Blue
        },
        employee: {
          bg: '#f8fafc',
          primary: '#2563eb',
          secondary: '#64748b',
        }
      }
    },
  },
  plugins: [],
}
