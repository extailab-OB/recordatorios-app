/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                brand: {
                    DEFAULT: '#8C003C',
                    light: '#b3004d', // Lighter variant
                    dark: '#600029',  // Darker variant
                    glow: 'rgba(140, 0, 60, 0.5)',
                },
                highlight: {
                    DEFAULT: '#BEEBFF',
                    dim: '#8cdbff',
                    glow: 'rgba(190, 235, 255, 0.5)',
                }
            }
        },
    },
    plugins: [],
}
