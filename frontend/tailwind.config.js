/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef1fa',
          100: '#dce2f5',
          200: '#b9c6eb',
          300: '#8fa3de',
          400: '#6179cc',
          500: '#3b4ea8',
          600: '#2b3a8c',
          700: '#1f2b6e',
          800: '#182256',
          900: '#131b44',
          950: '#0b102b',
        },
        parchment: {
          50: '#fdfcfa',
          100: '#f9f6f0',
          200: '#f3efe6',
          300: '#e7e0d3',
          400: '#d4cab8',
          500: '#a89f8d',
          600: '#746e63',
          700: '#544f46',
          800: '#36322c',
          900: '#1e1c18',
        },
        cyber: {
          400: '#3b82b6',
          500: '#1d6fa5',
          600: '#155785',
        },
        neon: {
          400: '#2ea073',
          500: '#147a52',
          600: '#0f5e3f',
        },
        techDark: {
          800: '#182256',
          850: '#131b44',
          900: '#0e1435',
          950: '#080c22',
        },
        // Civic Heritage & Authority governance palette
        governance: {
          50: '#f9f6f0',
          100: '#f3efe6',
          200: '#e2dcd0',
          300: '#cbc3b3',
          400: '#9c9484',
          500: '#6e6759',
          600: '#4c556a',
          700: '#333b52',
          800: '#1e253b',
          900: '#161b2e',
          950: '#0c101d',
        },
        saffron: {
          50: '#fef6ea',
          100: '#fde8c8',
          200: '#fbd08e',
          300: '#f7b254',
          400: '#ee8f27',
          500: '#e06d1a',
          600: '#c2570c',
          700: '#9a3f09',
          800: '#7c330d',
          900: '#652b0e',
        },
        emeraldGov: {
          50: '#ebf7f1',
          100: '#d1ede0',
          500: '#147a52',
          600: '#0f5e3f',
          700: '#0b4a31',
        }
      },
      fontFamily: {
        sans: ['var(--font-noto-sans)', 'var(--font-noto-devanagari)', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['var(--font-noto-sans)', 'var(--font-noto-devanagari)', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
