import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
        './Kliens/js/**/*.jsx',
    ],

    theme: {
        extend: {
            colors: {
                brand: {
                    cloud: '#EAEFEF',
                    mist: '#BFC9D1',
                    deep: '#25343F',
                    accent: '#FF9B51',
                },
            },
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            keyframes: {
                'fade-in': {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                'fade-in-up': {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0px)' },
                },
                'float-soft': {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-4px)' },
                },
            },
            animation: {
                'fade-in': 'fade-in 250ms ease-out both',
                'fade-in-up': 'fade-in-up 450ms ease-out both',
                'float-soft': 'float-soft 3.2s ease-in-out infinite',
            },
        },
    },

    plugins: [forms],
};
