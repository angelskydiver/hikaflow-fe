/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class', // Enable class-based dark mode
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Define your custom Spotify-like colors
        whatsapp: {
          inputField: '#202C33',
          gray: '#111B21',
          black: '0A1014',
          primaryGreen: '#00A884',
          primaryGreenDarkShade: '#008c6e',
          secondaryGreen: '#222E35',
          disabledGray: '#7C8B95',
          // secondaryGreen: '#00B8D9',
        },
        spotify: {
          black: '#121212', // Spotify's dark background
          // black: '#111B21',
          gray: {
            100: '#b3b3b3', // Light gray for text
            200: '#535353', // Medium gray for inactive elements
            300: '#282828', // Dark gray for cards and sidebars
            400: '#181818', // Very dark gray for nested cards
            card: '#121212',
          },
          green: {
            100: '#4FC372', // Primary green accent
            200: '#6CD591', // Brighter green for hover states
          },
        },
      },
      fontSize: {
        h1: '36px',
        'p-normal': '18px',
      },
      borderRadius: {},
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
