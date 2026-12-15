tailwind.config = {
  theme: {
    extend: {
      colors: {
        // Brand palette (new design direction)
        navy: {
          DEFAULT: '#092359',
          light: '#0F3C8F',
          dark: '#061942',
        },
        // Former teal accent -> royal blue
        tealbrand: {
          DEFAULT: '#0F3C8F',
          light: '#2D5FB8',
          dark: '#092359',
        },
        // Remap Tailwind's teal scale onto the blue brand scale,
        // so every existing teal-* class follows the new palette.
        teal: {
          50: '#EEF3FB',
          100: '#DCE6F7',
          200: '#B9CCEE',
          300: '#8FAEE2',
          400: '#5E88CF',
          500: '#2D5FB8',
          600: '#1A4AA3',
          700: '#0F3C8F',
          800: '#0C3178',
          900: '#092359',
        },
        gold: {
          DEFAULT: '#FFC10E',
          dark: '#E5AC00',
          soft: '#FFF4D1',
        },
        ink: '#0B1B3F',
        muted: '#566079',
        line: '#DCE2EE',
        canvas: '#F4F6FA',
      },
      fontFamily: {
        sans: ['Heebo', 'sans-serif'],
        display: ['Heebo', 'sans-serif'],
      },
    },
  },
};
