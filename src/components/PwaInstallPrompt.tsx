"use client";

import {useEffect, useState} from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Snackbar from "@mui/material/Snackbar";

interface InstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function isInstallPromptEvent(event: Event): event is InstallPromptEvent {
    return "prompt" in event && "userChoice" in event;
}

export default function PwaInstallPrompt() {
    const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);

    useEffect(() => {
        const handleBeforeInstallPrompt = (event: Event) => {
            if (!isInstallPromptEvent(event)) {
                return;
            }

            event.preventDefault();
            setInstallEvent(event);
        };
        const handleAppInstalled = () => setInstallEvent(null);

        window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
        window.addEventListener("appinstalled", handleAppInstalled);

        return () => {
            window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
            window.removeEventListener("appinstalled", handleAppInstalled);
        };
    }, []);

    const installApp = async () => {
        if (!installEvent) {
            return;
        }

        try {
            await installEvent.prompt();
            await installEvent.userChoice;
        } catch (error) {
            console.error("PWA installation prompt failed", error);
        } finally {
            setInstallEvent(null);
        }
    };

    return (
        <Snackbar
            open={Boolean(installEvent)}
            anchorOrigin={{vertical: "bottom", horizontal: "center"}}
            onClose={() => setInstallEvent(null)}
        >
            <Alert
                severity="info"
                action={<Button color="inherit" size="small" onClick={installApp}>Install</Button>}
            >
                Install Trail Catcher for quick access.
            </Alert>
        </Snackbar>
    );
}
