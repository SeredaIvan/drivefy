/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        'brand-light-gray': '#F2F3F3',
        'brand-slate': '#374151',
        'brand-navy-dark': '#111827',
        'brand-navy': '#1F2937',
        'brand-white': '#FAFAFA',
        'brand-black': '#0F1115',
        'brand-accent': '#F97316',
        'brand-accent-two': '#F59E0B',
        'brand-warn': '#EF4444',
      },
    },
  },
  plugins: [],
};
