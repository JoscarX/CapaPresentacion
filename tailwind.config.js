/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-blue': '#2563EB',
        'brand-dark': '#1E3A8A',
        'brand-cyan': '#06B6D4',
        'brand-light': '#F8FAFC',
        'bg-color': 'var(--bg-color)',
        'surface-color': 'var(--surface-color)',
        'surface-hover': 'var(--surface-hover)',
        'primary-color': 'var(--primary-color)',
        'primary-light': 'var(--primary-light)',
        'text-main': 'var(--text-main)',
        'text-muted': 'var(--text-muted)',
        'border-color': 'var(--border-color)',
        'success-color': 'var(--success-color)',
        'warning-color': 'var(--warning-color)',
        'danger-color': 'var(--danger-color)',
      },
      fontFamily: {
        'sans': ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
