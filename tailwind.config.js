/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                dark: "#050505",
                surface: "#111111",
                primary: "#eab308", // Gold accent for top rank
            }
        },
    },
    plugins: [],
}
