"use client";

import { useRouter } from "next/navigation";
import { Button } from "@mui/material";
import { useAuth } from "@/src/components/AuthProvider";
import {useState} from "react";

export default function LogoutButton() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const { signOut } = useAuth();

    async function handleLogout() {
        setLoading(true);
        await signOut();
        setLoading(false);
        router.push("/");
        router.refresh();
    }

    return (
        <Button variant="outlined" disabled={loading} onClick={handleLogout}>
            {loading ? 'Logging out...' : 'Log out'}
        </Button>
    );
}