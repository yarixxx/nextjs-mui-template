import type {Metadata, Viewport} from "next";
import "./globals.css";
import {Geist} from "next/font/google";
import {AppRouterCacheProvider} from '@mui/material-nextjs/v15-appRouter';
import {ThemeProvider} from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import PwaInstallPrompt from "@/src/components/PwaInstallPrompt";
import PwaServiceWorker from "@/src/components/PwaServiceWorker";
import theme from '../../theme';

export const metadata: Metadata = {
    title: "Trail Catcher",
    description: "Explore. Track. Complete.",
    appleWebApp: {
        capable: true,
        title: "Trail Catcher",
        statusBarStyle: "default",
    },
    icons: {
        apple: "/icons/apple-touch-icon.png",
    },
};

export const viewport: Viewport = {
    themeColor: "#F57C00",
};

const geistSans = Geist({
    variable: "--font-app",
    subsets: ["latin"],
    weight: ["300", "400", "500", "700"], // Explicitly pull weight levels MUI elements expect
});

export default function RootLayout({children}: { children: React.ReactNode }) {
    return (
        <html lang="en" className={geistSans.variable}>
        <body>
        <AppRouterCacheProvider>
            <ThemeProvider theme={theme}>
                <CssBaseline/>
                <PwaServiceWorker/>
                <PwaInstallPrompt/>
                {children}
            </ThemeProvider>
        </AppRouterCacheProvider>
        </body>
        </html>
    );
}