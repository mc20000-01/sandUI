/* Build-time Tailwind configuration. The browser no longer loads the Play CDN;
   assets/tailwind.generated.css is committed and served directly. */
module.exports = {
  content: ['./*.html', './assets/**/*.js', './assets/**/*.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      colors: {
        sand: {
          canvas: '#000000',
          surface: '#0c0c0e',
          hover: '#18181c',
          elevated: '#131316',
          pill: '#1c1c22',
          border: '#16161a',
          borderHover: '#33333d',
          text: '#ffffff',
          secondary: '#9a9aa3',
          muted: '#85858f',
          indigo: '#2e294e',
          mauve: '#8f7392',
          petal: '#efbcd5',
          orchid: '#d7aace',
          lilac: '#be97c6',
          lavender: '#a27cc4',
          purple: '#8661c1',
          grape: '#695a94',
          charcoal: '#4b5267',
          magenta: '#c22887',
          mint: '#bcefd5',
          sky: '#bcd5ef',
          butter: '#efdfbc'
        }
      }
    }
  }
};
