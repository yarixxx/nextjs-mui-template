'use client';
import {createTheme} from '@mui/material/styles';

const theme = createTheme({
    palette: {
        primary: {
            main: '#F57C00',
            contrastText: '#ffffff', // text/icon color on primary buttons
        },
        secondary: {
            main: '#00897B',
            contrastText: '#ffffff',
        },
    },
    typography: {
        fontFamily: 'var(--font-app), "Roboto", "Helvetica", "Arial", sans-serif',
    },
});

export default theme;