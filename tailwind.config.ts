import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  theme: {
    extend: {
      colors: {
        bg: '#060810',
        ink: { DEFAULT: '#EAF0F5', dim: '#6E7A94' },
        prime: { DEFAULT: '#00E5C7', 2: '#12B8FF' },
        iris: { DEFAULT: '#6C4BFF', soft: '#9B84FF' },
        amber: '#FFB347',
        deep: '#0A2A4A',
        line: '#182238',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      spacing: {
        // Échelle Fibonacci conservée du design system
        f4: '21px',
        f5: '34px',
        f6: '55px',
        f7: '89px',
      },
    },
  },
}
