export default {
  content: [
    "./index.html",
    "./*.{js,ts,jsx,tsx}",       // يغطي الملفات في الجذر
    "./components/**/*.{js,ts,jsx,tsx}",
    "./services/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        tajawal: ['Tajawal', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
