/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: "#F5BE18",
          yellowHover: "#E5AF0E",
          yellowLight: "#FEF9C3",
          black: "#121212",
          dark: "#18181B",
          card: "#27272A",
          surface: "#F4F4F5",
          red: "#DC2626",
          green: "#16A34A",
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'brand': '0 4px 20px -2px rgba(245, 190, 24, 0.25)',
      }
    },
  },
  plugins: [],
}
