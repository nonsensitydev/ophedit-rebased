import { type Config } from 'tailwindcss'

export default {
  content: ['./src/app/**/*.tsx', './src/components/**/*.tsx'],
  theme: {
    extend: {
      backdropBlur: {
        md: '10px',
      },
      lineHeight: {
        'extra-loose': '3',
      },
      fontFamily: {
        sans: ['Noto Sans Thai'],
        roboto: ['Roboto'],
        Thai: ['Noto Sans Thai'],
        inter: ['Inter'],
        BaiJamjuree: ['Bai Jamjuree'],
      },
      backgroundSize: {
        'size-200': '200% 200%',
      },
      backgroundPosition: {
        'pos-0': '0% 0%',
        'pos-100': '100% 100%',
      },
      colors: {
        grumpyGreen: {
          100: '#D8A27A',
          300: '#BC754A',
          500: '#A4481E',
          700: '#75311D',
        },
        oldyGoldy: '#CA8A46',
        cream: '#FFF0D3',
        redWine: '#7D312B',
        greenText: '#75311D',
        buttonMiddle: '#A4481E',
        buttonFirst: '#CA8A46',
        heroFirst: '#CA8A46',
        heroMiddle: '#A4481E',
        gray: '#D9D9D9',
        formText: '#472116',
        greenishCream: '#FFE5B7',
        landingGreen: '#CA8A46',
        espresso: '#472116',
        mahogany: '#75311D',
        terracotta: '#A4481E',
        bronze: '#CA8A46',
        parchment: '#FFF0D3',
        peachCard: '#F2B397',
      },
      backgroundImage: {
        'custom-gradient':
          'linear-gradient(101deg, #CA8A46 -1.64%, #A4481E 55.02%, #75311D 128.53%)',
        'custom-gradient-inverse':
          'linear-gradient(101deg, #75311D -1.64%, #A4481E 55.02%, #CA8A46 128.53%)',
      },
      transitionProperty: {
        width: 'width',
        spacing: 'margin, padding',
        transform: 'transform',
      },
      animation: {
        'fade-in': 'fade 0.5s ease-in-out',
      },
      keyframes: {
        fade: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
