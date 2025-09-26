const plugin = require('tailwindcss/plugin')

module.exports = plugin(function({ addUtilities }) {
  addUtilities({
    '.animate-fade-in': {
      animation: 'fade-in 0.3s ease-out',
    },
    '.animate-slide-in': {
      animation: 'slide-in 0.3s ease-out',
    },
  })
})
